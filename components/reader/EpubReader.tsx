"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { normalizeText, trimAfter, trimBefore } from "@/lib/shared/context";
import { countWords, minutesLeft } from "@/lib/shared/reading-time";
import { samePassage } from "@/lib/shared/quotes";
import { tailExcerpt } from "@/lib/shared/resume";
import type { Highlight, ReadingFont, ReadingTheme, SelectionContext } from "@/lib/shared/types";
import { blockText, insidePre, selectedRange, textAround, viewportRect } from "./dom";
import { openFailure } from "./errors";
import { addFixations, removeFixations, skipFixations } from "./fixations";
import { defaults, type Layout } from "./profile";
import { cssFamily } from "./fonts";
import type { FoliateTTS } from "./narrator";
import { glanceAt } from "./glance";
import { READ_ALONG, ReadAlong } from "./readAlong";
import { mergeLineBoxes, type Box } from "./rects";
import { blockAtReadingLine, blockOf, installSpotlight, markBlock, removeSpotlight } from "./spotlight";
import { epubToc, wholeChapterSections, type FoliateTocItem } from "./toc";
import type { PageNumber, ReaderProps, SelectionRect, TocEntry } from "./types";

/* foliate-js ships no types. These cover the parts this adapter uses. */
interface FoliateRenderer extends HTMLElement {
  start: number;
  end: number;
  /** The visible length along the scrolling axis. */
  size: number;
  viewSize: number;
  /** In Pages mode, the screen of the section in view, and the section's screen count. */
  page: number;
  pages: number;
  /** In Pages mode, one running header per column on screen. */
  heads: Element[] | null;
  next(): Promise<void>;
  prev(): Promise<void>;
  nextSection(): Promise<void>;
  /** Turns to the page or scrolls to the place that shows `anchor`. */
  scrollToAnchor(anchor: Range, select?: boolean): Promise<void>;
  render(): void;
  setStyles(css: string): void;
  getContents(): { doc: Document; index: number }[];
}

interface FoliateView extends HTMLElement {
  book: { metadata?: { title?: unknown; author?: unknown }; sections: { linear?: string }[]; toc?: FoliateTocItem[] };
  renderer: FoliateRenderer;
  /** Where the reader is, as of the last relocate: the visible range among other things. */
  lastLocation: { range?: Range } | null;
  /** Applied to every CFI foliate makes or resolves. A vendored patch adds it. */
  cfiFilter: ((node: Node) => number) | null;
  open(src: string): Promise<void>;
  init(options: { lastLocation: string | null; showTextStart: boolean }): Promise<void>;
  close(): void;
  /** Resolves to where it went, or undefined when the target doesn't resolve; foliate logs the failure itself. */
  goTo(target: string): Promise<{ index: number; anchor?: (doc: Document) => Range | Node } | undefined>;
  goToFraction(fraction: number): Promise<void>;
  resolveNavigation(target: string): { index: number } | undefined;
  getCFI(index: number, range: Range): string;
  addAnnotation(annotation: { value: string }): Promise<unknown>;
  deleteAnnotation(annotation: { value: string }): Promise<unknown>;
  getProgressOf(index: number, range: Range): { tocItem?: FoliateTocItem | null };
  /** The open section's TTS, made by `initTTS` and made again only for a new section. */
  tts: FoliateTTS | null;
  initTTS(granularity: "word" | "sentence", highlight: (range: Range) => void): Promise<void>;
}

/** Read-along, once the reader has it open. Paused, the last word read stays lit. */
export interface ReadAloud {
  playing: boolean;
  rate: number;
  /** The chosen reading voice (lib/shared/voices.ts), or null for the default. */
  voice: string | null;
}


interface OverlayerModule {
  Overlayer: { highlight(rects: Iterable<Box>, options?: { color?: string }): SVGGElement };
}

/** foliate's call to draw one annotation in a section's overlay. */
interface DrawDetail {
  draw(draw: (rects: Iterable<Box>) => SVGElement): void;
  annotation: { value: string };
}

/** A CSS time token from the root, in milliseconds. The CSS build may rewrite 1200ms as 1.2s. */
const tokenMs = (name: string) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const amount = parseFloat(value) || 0;
  return value.endsWith("ms") ? amount : value.endsWith("s") ? amount * 1000 : amount;
};

interface RelocateDetail {
  cfi: string;
  fraction?: number;
  tocItem?: FoliateTocItem | null;
  /** The entry of the book's print page list the passage falls on. */
  pageItem?: { label?: string | null } | null;
  location?: { current: number; total: number };
  section?: { current: number };
}

/** The print page when the book has a page list, else foliate's location. */
const pageNumber = ({ pageItem, location }: RelocateDetail): PageNumber | null => {
  const label = pageItem?.label?.trim();
  if (label) return { kind: "print", label };
  return location ? { kind: "location", current: location.current, total: location.total } : null;
};

/** Words in each loaded section, counted once. */
const wordCounts = new WeakMap<Document, number>();
const wordsIn = (doc: Document): number => {
  let words = wordCounts.get(doc);
  if (words === undefined) {
    words = countWords(doc.body?.textContent ?? "");
    wordCounts.set(doc, words);
  }
  return words;
};

/**
 * What is left of a section that is one whole chapter. foliate pads each paginated section with a blank
 * screen at either end, and a screen holds a page per column; the section's last screen may fill only its
 * first column. Pages are counted in Pages mode only. For minutes, the screen or the stretch on view counts
 * as still to read, so the last screen says one minute rather than none; they need the section's document.
 */
const leftInSection = (
  renderer: FoliateRenderer,
  doc: Document | null,
  paged: boolean,
): { pages: number | null; minutes: number | null } => {
  const screens = renderer.pages - 2;
  const pages = paged && screens > 0 ? Math.max(0, screens - renderer.page) * (renderer.heads?.length || 1) : null;
  if (!doc || !renderer.viewSize) return { pages, minutes: null };
  const fractionLeft = paged ? (screens > 0 ? (screens - renderer.page + 1) / screens : NaN) : 1 - renderer.start / renderer.viewSize;
  return { pages, minutes: minutesLeft(wordsIn(doc), fractionLeft) };
};

/** Served from public/ and imported at runtime, never bundled. */
const FOLIATE_VIEW = "/vendor/foliate-js/view.js";
const FOLIATE_OVERLAYER = "/vendor/foliate-js/overlayer.js";
/** Wheel distance past a section's edge that turns to the next or previous section. */
const OVERSCROLL_TO_TURN = 260;
/** Wheel events further apart than this start a new overscroll gesture. */
const GESTURE_GAP_MS = 400;
/** Keys that move through the book. */
const NAV_KEYS = new Set(["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
/** Pages mode's top and foot margin while the read-along controls are open: their height and offset, and a little air. */
const PAGE_MARGIN_UNDER_CONTROLS = "64px";
/** Panes at least this wide show two columns side by side in Pages mode. */
const TWO_COLUMNS_FROM = 1040;

/** Lets Pages mode use two columns on a wide pane and one on a narrow one; true if that changed. */
const fitColumns = (renderer: FoliateRenderer, paneWidth: number) => {
  const count = paneWidth >= TWO_COLUMNS_FROM ? "2" : "1";
  if (renderer.getAttribute("max-column-count") === count) return false;
  renderer.setAttribute("max-column-count", count);
  return true;
};

/** EPUB metadata values are strings, language maps, or contributor objects. */
const metaText = (value: unknown): string | null => {
  if (typeof value === "string") return value.trim() || null;
  if (Array.isArray(value)) return value.map(metaText).filter(Boolean).join(", ") || null;
  if (value && typeof value === "object") {
    if ("name" in value) return metaText(value.name);
    return metaText(Object.values(value)[0]);
  }
  return null;
};

/** The page's @font-face rules with absolute URLs, so foliate's blob iframes can load Literata.
    URLs are resolved against their own stylesheet, since a blob document has no usable base.
    Read again only when the page's stylesheets change in number, as when one loads late. */
let fontFaces: { sheets: number; css: string } | null = null;
const pageFontFaces = (): string => {
  const sheets = document.styleSheets.length;
  if (fontFaces?.sheets !== sheets) fontFaces = { sheets, css: readFontFaces() };
  return fontFaces.css;
};

const readFontFaces = (): string => {
  const rules: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let cssRules: CSSRuleList;
    try {
      cssRules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(cssRules)) {
      if (rule instanceof CSSFontFaceRule) {
        const base = sheet.href ?? location.href;
        rules.push(rule.cssText.replace(/url\((['"]?)([^'")]+)\1\)/g, (_, _quote, url: string) => `url("${new URL(url, base).href}")`));
      }
    }
  }
  return rules.join("\n");
};

/**
 * The book's styles for the reading theme in force around `host`, set in `font`. The book's
 * frame can't see the page's CSS variables, so the theme's colours are read
 * here. Scroll mode pads the section's column top and bottom; in Pages mode
 * foliate keeps its own page margins. A font that isn't installed falls through to Literata.
 */
const readingCss = (host: HTMLElement, paged: boolean, font: ReadingFont, layout: Layout) => {
  const style = getComputedStyle(host);
  const token = (name: string) => style.getPropertyValue(name).trim();
  const literata = `${token("--font-literata") || "Literata"}, Georgia, serif`;
  return `
${pageFontFaces()}
html { color-scheme: ${style.colorScheme}; }
html, body { background: transparent !important; }
body {
  color: ${token("--color-prose")} !important;
  font-family: ${font === null ? literata : `${cssFamily(font)}, ${literata}`} !important;
  font-size: ${layout.size}px !important;
  line-height: ${layout.leading} !important;
  padding: ${paged ? "0" : "56px 0 160px"} !important;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
body * { color: inherit !important; background-color: transparent !important; border-color: ${token("--prose-rule")} !important; }
body *:not(pre, pre *, code, kbd, samp) { font-family: inherit !important; }
p, li, blockquote, dd, dt { line-height: ${layout.leading} !important; }
p { margin-block: ${layout.gap}em !important; font-size: ${layout.size}px !important; hyphens: auto; }
h1, h2, h3, h4, h5, h6 { color: ${token("--prose-heading")} !important; line-height: 1.3 !important; letter-spacing: -0.01em; }
a { text-decoration-color: color-mix(in srgb, currentColor 35%, transparent) !important; text-underline-offset: 3px; }
pre, code, kbd, samp { font-family: "JetBrains Mono", ui-monospace, Menlo, monospace !important; font-size: 0.82em !important; }
rl-fx { font-weight: ${token("--prose-fixation-weight")} !important; color: ${token("--prose-heading")} !important; }
:is(h1, h2, h3, h4, h5, h6, b, strong, th) rl-fx { font-weight: bolder !important; }
pre { background-color: ${token("--prose-wash")} !important; padding: 0.9em 1.1em !important; border-radius: 8px; white-space: pre-wrap !important; line-height: 1.55 !important; }
img { background-color: ${token("--prose-image")} !important; border-radius: 4px; }
hr { border: 0 !important; height: 1px; background-color: ${token("--prose-rule")} !important; }
::selection { background: ${token("--color-select-soft")}; }
::highlight(${READ_ALONG}) { background-color: ${token("--color-read-along")}; }
`;
};

export function EpubReader({
  ref,
  bookId,
  initialPosition,
  mode,
  theme,
  boldStarts,
  font,
  layout = defaults,
  spotlight,
  readAloud,
  onReadAloudStop,
  onGlance,
  glanceMode = false,
  onInteract,
  onReady,
  onSelectionChange,
  onPositionChange,
  onError,
  onHighlightClick,
}: ReaderProps & {
  /** Restyles the book in place, so switching keeps the passage in view. The colours come from the surrounding reading theme. */
  theme: Exclude<ReadingTheme, "auto">;
  /** Sets the start of each word in bold. Switching keeps the passage in view. */
  boldStarts: boolean;
  /** The family the book is set in, or null for Literata. Restyles in place, like the theme. */
  font: ReadingFont;
  /** Dims all but the paragraph at the reading line. Colours only, so the place holds. */
  spotlight: boolean;
  /** Reads the book aloud, lighting each word; null while read-along is closed. */
  readAloud: ReadAloud | null;
  /** Read-along stopped by itself: the book ended, the voice failed, or the reader moved to another chapter. */
  onReadAloudStop(): void;
  /** The hover glance (a spike): Option held over a word asks for its meaning; null when it should close. */
  onGlance?(glance: { term: string; sentence: string; rect: SelectionRect } | null): void;
  /** Glance mode: resting the pointer on a word glances at it, no key needed. */
  glanceMode?: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<FoliateView | null>(null);
  /* Set once the book is open, when foliate can resolve a CFI to a section. */
  const openRef = useRef(false);
  /* Every highlight, drawn again into each section's overlay as foliate creates it. */
  const highlightsRef = useRef(new Map<string, Highlight>());
  /* Highlights the reader has just made, by CFI, with when their glow started: NaN until foliate first draws one. */
  const glowsRef = useRef(new Map<string, number>());
  const sectionRef = useRef<{ doc: Document; index: number } | null>(null);
  /* The book's table of contents, keyed by the foliate item each entry came from. */
  const tocRef = useRef(new Map<FoliateTocItem, TocEntry>());
  /* Sections that are one whole chapter, where the pages left in the section are the pages left in the chapter. */
  const wholeChaptersRef = useRef(new Set<number>());
  /* Pages mode: foliate lays sections out in columns and turns page by page, crossing sections itself. */
  const pagedRef = useRef(false);
  /* Turns to the next or previous section, ignoring presses while a turn is under way. */
  const turnRef = useRef<((direction: 1 | -1) => void) | null>(null);
  const [atSectionEnd, setAtSectionEnd] = useState(false);
  /* The book whose first section is on screen, so read-along and its page margin wait for it. */
  const [readyBook, setReadyBook] = useState<string | null>(null);
  const ready = readyBook === bookId;
  /* Read-along: the voice, the word it has reached, and whether it is reading now. Made once the page mounts. */
  const readAlongRef = useRef<ReadAlong | null>(null);

  const chapterOf = (item: FoliateTocItem | null | undefined) => (item && tocRef.current.get(item)) ?? null;

  /* Draws every highlight again in the open section, with ranges resolved in its current DOM. */
  const drawHighlights = () => {
    for (const { anchor } of highlightsRef.current.values()) {
      if (anchor.kind === "epub") viewRef.current?.addAnnotation({ value: anchor.cfi }).catch(() => undefined);
    }
  };

  const readSelection = (): SelectionContext | null => {
    const view = viewRef.current;
    const section = sectionRef.current;
    if (!view || !section) return null;
    const range = selectedRange(section.doc);
    const rect = range && viewportRect(range, section.doc.defaultView?.frameElement);
    if (!range || !rect) return null;
    const { before, after } = textAround(range, section.doc.body);
    return {
      text: normalizeText(blockText(range.cloneContents(), insidePre(range.commonAncestorContainer))),
      before: trimBefore(before),
      after: trimAfter(after),
      anchor: { kind: "epub", cfi: view.getCFI(section.index, range) },
      chapterTitle: chapterOf(view.getProgressOf(section.index, range).tocItem)?.label ?? null,
      rect,
    };
  };

  useImperativeHandle(ref, () => ({
    getSelection: readSelection,
    clearSelection() {
      sectionRef.current?.doc.getSelection()?.removeAllRanges();
      onSelectionChange(null);
    },
    async goTo(anchor) {
      readAlongRef.current?.interrupt();
      const view = viewRef.current;
      if (anchor.kind !== "epub" || !view) return false;
      await view.goTo(anchor.cfi);
      return true;
    },
    async findPassage(anchor, text) {
      readAlongRef.current?.interrupt();
      const view = viewRef.current;
      if (anchor.kind !== "epub" || !view) return false;
      const landed = await view.goTo(anchor.cfi);
      const doc = landed && view.renderer.getContents().find((content) => content.index === landed.index)?.doc;
      if (!landed?.anchor || !doc) return false;
      try {
        /* The range comes from the section's frame, whose Range is not this window's, so instanceof can't tell. */
        const found = landed.anchor(doc);
        return samePassage("nodeType" in found ? (found.textContent ?? "") : found.toString(), text);
      } catch {
        return false;
      }
    },
    async goToEntry(entry) {
      readAlongRef.current?.interrupt();
      if (entry.target.kind === "epub") await viewRef.current?.goTo(entry.target.href);
    },
    turnPage(direction) {
      const renderer = openRef.current ? viewRef.current?.renderer : null;
      void (direction === 1 ? renderer?.next() : renderer?.prev());
    },
    seek(fraction) {
      readAlongRef.current?.interrupt();
      if (openRef.current) void viewRef.current?.goToFraction(fraction);
    },
    showHighlight(highlight, made) {
      highlightsRef.current.set(highlight.id, highlight);
      if (made && highlight.anchor.kind === "epub") glowsRef.current.set(highlight.anchor.cfi, NaN);
      if (openRef.current && highlight.anchor.kind === "epub") {
        viewRef.current?.addAnnotation({ value: highlight.anchor.cfi }).catch(() => undefined);
      }
    },
    peek() {
      const view = viewRef.current;
      const section = sectionRef.current;
      const range = openRef.current ? view?.lastLocation?.range : null;
      if (!section || !range || range.startContainer.ownerDocument !== section.doc) return null;
      try {
        const { before } = textAround(range, section.doc.body);
        const text = tailExcerpt(normalizeText(before));
        return text ? { text, before: trimBefore(before, 6000) } : null;
      } catch {
        return null;
      }
    },
    removeHighlight(id) {
      const removed = highlightsRef.current.get(id)?.anchor;
      highlightsRef.current.delete(id);
      if (!openRef.current || removed?.kind !== "epub") return;
      const shared = [...highlightsRef.current.values()].some((h) => h.anchor.kind === "epub" && h.anchor.cfi === removed.cfi);
      if (!shared) viewRef.current?.deleteAnnotation({ value: removed.cfi }).catch(() => undefined);
    },
  }));

  const emitSelectionRect = useEffectEvent(() => {
    const section = sectionRef.current;
    const range = section && selectedRange(section.doc);
    onSelectionChange(range ? viewportRect(range, section.doc.defaultView?.frameElement) : null);
  });
  const emitReady = useEffectEvent(onReady);
  const emitPosition = useEffectEvent(onPositionChange);
  const emitError = useEffectEvent(onError);
  const emitHighlightClick = useEffectEvent(onHighlightClick);
  const initialCfi = useEffectEvent(() => (initialPosition?.kind === "epub" ? initialPosition.cfi : null));
  const modeNow = useEffectEvent(() => mode);
  const boldStartsNow = useEffectEvent(() => boldStarts);
  const spotlightNow = useEffectEvent(() => spotlight);
  const emitInteract = useEffectEvent(() => onInteract?.());
  /* A paragraph the reader clicked or selected stays bright until the page moves. */
  const pinnedRef = useRef(false);

  const spotColors = () => {
    const style = getComputedStyle(hostRef.current ?? document.body);
    return { prose: style.getPropertyValue("--color-prose").trim(), heading: style.getPropertyValue("--prose-heading").trim() };
  };

  /* The bright paragraph is the one at the reading line, in each section on screen. */
  const refreshSpot = useEffectEvent(() => {
    const renderer = openRef.current ? viewRef.current?.renderer : null;
    const host = hostRef.current;
    /* While a voice reads, the light stays on the paragraph being read. */
    if (!renderer || !host || !spotlightNow() || pinnedRef.current || readAlongRef.current?.reading) return;
    for (const { doc } of renderer.getContents()) markBlock(doc, blockAtReadingLine(doc, host, pagedRef.current));
  });

  /* Read-along for this page, made once its view can exist. */
  const emitReadAloudStop = useEffectEvent(onReadAloudStop);
  const glanceModeNow = useEffectEvent(() => glanceMode);
  const emitGlance = useEffectEvent((glance: Parameters<NonNullable<typeof onGlance>>[0]) => onGlance?.(glance));
  useEffect(() => {
    const readAlong = new ReadAlong({
      view: () => (openRef.current ? viewRef.current : null),
      section: () => sectionRef.current,
      host: () => hostRef.current,
      paged: () => pagedRef.current,
      spotlight: () => spotlightNow(),
      blockAtReadingLine: (doc) => (hostRef.current ? blockAtReadingLine(doc, hostRef.current, pagedRef.current) : null),
      stopped: () => emitReadAloudStop(),
    });
    readAlongRef.current = readAlong;
    return () => {
      readAlong.dispose();
      readAlongRef.current = null;
    };
  }, []);

  /* Opening plays from the paragraph in view; a new speed or voice goes on from the word it had reached. */
  const playing = readAloud?.playing ?? false;
  const open = readAloud !== null;
  const rate = readAloud?.rate ?? 1;
  const voice = readAloud?.voice ?? null;
  /* In Pages mode the controls float over the page's foot, so the page keeps its last line clear of them. foliate
     lays the page out again and returns to the passage. */
  useEffect(() => {
    const renderer = ready && openRef.current ? viewRef.current?.renderer : null;
    if (!renderer) return;
    if (open && mode === "pages") renderer.setAttribute("margin", PAGE_MARGIN_UNDER_CONTROLS);
    else renderer.removeAttribute("margin");
  }, [ready, open, mode]);

  /* A play asked for while the book is still opening runs once its first section is on screen. */
  useEffect(() => {
    const readAlong = readAlongRef.current;
    if (!open) readAlong?.close();
    else if (!playing) readAlong?.pause();
    else if (ready) void readAlong?.play(rate, voice);
  }, [ready, open, playing, rate, voice]);

  /* Turning it on or off, or new colours, restyles every section on screen. */
  useEffect(() => {
    const renderer = openRef.current ? viewRef.current?.renderer : null;
    if (!renderer) return;
    pinnedRef.current = false;
    for (const { doc } of renderer.getContents()) {
      if (spotlight) installSpotlight(doc, spotColors());
      else removeSpotlight(doc);
    }
    const reading = readAlongRef.current?.block();
    if (spotlight && reading?.ownerDocument) markBlock(reading.ownerDocument, reading);
    refreshSpot();
  }, [spotlight, theme]);

  const applyStyles = useEffectEvent(() => {
    const renderer = viewRef.current?.renderer;
    const host = hostRef.current;
    if (renderer && host) {
      renderer.setAttribute("max-inline-size", layout.width + "px");
      renderer.setStyles(readingCss(host, pagedRef.current, font, layout));
    }
  });

  /* Foliate re-lays out the open section and returns to the passage that was in view. */
  const applyMode = useEffectEvent((paged: boolean) => {
    const renderer = viewRef.current?.renderer;
    const host = hostRef.current;
    if (!renderer || !host) return;
    pagedRef.current = paged;
    if (paged) setAtSectionEnd(false);
    applyStyles();
    fitColumns(renderer, host.clientWidth);
    renderer.setAttribute("flow", paged ? "paginated" : "scrolled");
  });

  useEffect(() => {
    if (openRef.current) applyMode(mode === "pages");
  }, [mode]);

  /* New colours or a new font: foliate lays the section out again and returns to the passage that was in view. */
  useEffect(() => {
    if (openRef.current) applyStyles();
  }, [theme, font, layout]);

  /* Marking keeps foliate's place, a live range, on the same words, so laying out again returns to it the way
     a change of colours or font does. Highlights are drawn again from their CFIs, since a range can shift
     within a word. */
  useEffect(() => {
    const view = openRef.current ? viewRef.current : null;
    if (!view) return;
    /* Marking rewrites the text read-along walks, so its words are found again from the page. */
    readAlongRef.current?.forget();
    for (const { doc } of view.renderer.getContents()) {
      if (boldStarts) addFixations(doc);
      else removeFixations(doc);
    }
    drawHighlights();
    view.renderer.render();
  }, [boldStarts]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let view: FoliateView | null = null;
    let pointerDown = false;
    let overscroll = 0;
    let lastWheel = 0;
    let turning = false;
    let frame = 0;
    let settle = 0;
    const columns = new ResizeObserver(() => {
      /* React takes the reader off the page before this effect's cleanup runs, and the pane reports that as a
         resize to nothing. The book's frame has no document by then, so there is nothing to lay out. */
      if (!host.isConnected) return;
      const renderer = openRef.current ? view?.renderer : null;
      if (renderer && fitColumns(renderer, host.clientWidth) && pagedRef.current) renderer.render();
      /* The sections lay out again after a resize, which moves the text under the reading line. */
      clearTimeout(settle);
      settle = window.setTimeout(refreshSpot, 300);
    });

    const isLastSection = () => {
      const section = sectionRef.current;
      return !view || !section || !view.book.sections.slice(section.index + 1).some((s) => s.linear !== "no");
    };

    const updateEdge = () => {
      const renderer = view?.renderer;
      setAtSectionEnd(!pagedRef.current && !!renderer && renderer.end >= renderer.viewSize - 2 && !isLastSection());
    };

    const turn = (direction: 1 | -1) => {
      const renderer = view?.renderer;
      if (!renderer || turning) return;
      turning = true;
      overscroll = 0;
      (direction === 1 ? renderer.next() : renderer.prev()).finally(() => {
        turning = false;
      });
    };
    turnRef.current = turn;

    /* Scroll mode shows one section at a time; keep scrolling past an edge to turn. */
    const onWheel = (event: WheelEvent) => {
      pinnedRef.current = false;
      emitInteract();
      const renderer = view?.renderer;
      if (!renderer || turning || pagedRef.current) return;
      const now = performance.now();
      if (now - lastWheel > GESTURE_GAP_MS) overscroll = 0;
      lastWheel = now;
      const pastEnd = event.deltaY > 0 && renderer.end >= renderer.viewSize - 2;
      const pastStart = event.deltaY < 0 && renderer.start <= 0;
      if (!pastEnd && !pastStart) {
        overscroll = 0;
        return;
      }
      overscroll += event.deltaY;
      if (Math.abs(overscroll) >= OVERSCROLL_TO_TURN) turn(overscroll > 0 ? 1 : -1);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      pinnedRef.current = false;
      frame = requestAnimationFrame(() => {
        emitSelectionRect();
        updateEdge();
        refreshSpot();
      });
    };

    const onLoad = (event: Event) => {
      const { doc, index } = (event as CustomEvent<{ doc: Document; index: number }>).detail;
      /* Before foliate lays the section out or resolves any CFI in it. */
      if (boldStartsNow()) addFixations(doc);
      if (spotlightNow()) installSpotlight(doc, spotColors());
      sectionRef.current = { doc, index };
      readAlongRef.current?.sectionLoaded();
      emitSelectionRect();
      doc.addEventListener("pointerdown", () => {
        pointerDown = true;
        /* A press in the book's frame counts as a press on the page, so open menus close. */
        host.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
      });
      doc.addEventListener("pointerup", (e) => {
        pointerDown = false;
        setTimeout(emitSelectionRect, 0);
        /* In the spotlight, a click or a selection puts the light on that paragraph. */
        if (spotlightNow()) {
          const range = selectedRange(doc);
          const block = range ? blockOf(range.startContainer) : blockOf(e.target as Node | null);
          if (block) {
            pinnedRef.current = true;
            markBlock(doc, block);
          }
        }
      });
      doc.addEventListener("keyup", (e) => {
        if (e.shiftKey || e.key === "Shift") emitSelectionRect();
      });
      doc.addEventListener("selectionchange", () => {
        if (!pointerDown && !selectedRange(doc)) emitSelectionRect();
      });
      doc.addEventListener("keydown", (e) => {
        if (NAV_KEYS.has(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
          pinnedRef.current = false;
          emitInteract();
        }
        /* Keys pressed while the book's frame has focus reach the page's shortcuts too. Esc included: the page
           clears the selection itself, so it can tell whether that Esc had a selection to clear. */
        const { key, code, metaKey, ctrlKey, shiftKey, altKey, repeat } = e;
        const forwarded = new KeyboardEvent("keydown", { key, code, metaKey, ctrlKey, shiftKey, altKey, repeat, bubbles: true, cancelable: true });
        if (!host.dispatchEvent(forwarded)) e.preventDefault();
      });
      doc.addEventListener("wheel", onWheel, { passive: true });
      doc.addEventListener("touchmove", () => emitInteract(), { passive: true });
      /* The hover glance. Three ways in: Option held over a word (the request starts the moment Option goes down);
         glance mode (⌘⇧G), where resting on a word is enough; and a right click or two-finger click on a word. */
      let dwell: ReturnType<typeof setTimeout> | undefined;
      let glanced: string | null = null;
      let pointer: { x: number; y: number } | null = null;
      const glanceHere = (x: number, y: number) => {
        const target = glanceAt(doc, x, y);
        const rect = target && viewportRect(target.range, doc.defaultView?.frameElement);
        if (!target || !rect) return false;
        if (target.term !== glanced) emitGlance({ term: target.term, sentence: target.sentence, rect });
        glanced = target.term;
        return true;
      };
      doc.addEventListener("mousemove", (e) => {
        clearTimeout(dwell);
        pointer = { x: e.clientX, y: e.clientY };
        const { clientX, clientY } = e;
        if (e.altKey) dwell = setTimeout(() => !disposed && glanceHere(clientX, clientY), 120);
        else if (glanceModeNow()) dwell = setTimeout(() => !disposed && glanceHere(clientX, clientY), 400);
      });
      doc.addEventListener("mouseleave", () => {
        clearTimeout(dwell);
        pointer = null;
      });
      doc.addEventListener("keydown", (e) => {
        if (e.key === "Alt" && !e.repeat && pointer) glanceHere(pointer.x, pointer.y);
      });
      doc.addEventListener("keyup", (e) => {
        if (e.key !== "Alt" || glanceModeNow()) return;
        clearTimeout(dwell);
        glanced = null;
        emitGlance(null);
      });
      doc.addEventListener("contextmenu", (e) => {
        /* A selection keeps its own menu; a click on a word is a glance. */
        if (selectedRange(doc)) return;
        if (glanceHere(e.clientX, e.clientY)) e.preventDefault();
      });
      doc.addEventListener("pointerdown", () => {
        if (!glanced) return;
        glanced = null;
        emitGlance(null);
      });
      refreshSpot();
    };

    const onRelocate = (event: Event) => {
      const detail = (event as CustomEvent<RelocateDetail>).detail;
      const { cfi, fraction, tocItem, section } = detail;
      const renderer = view?.renderer;
      const current = sectionRef.current;
      const whole = renderer && section && wholeChaptersRef.current.has(section.current);
      const left = whole ? leftInSection(renderer, current?.index === section.current ? current.doc : null, pagedRef.current) : null;
      emitPosition(
        { kind: "epub", cfi, fraction: fraction ?? 0 },
        {
          chapter: (tocItem && tocRef.current.get(tocItem)) ?? null,
          page: pageNumber(detail),
          pagesLeftInChapter: left?.pages ?? null,
          minutesLeftInChapter: left?.minutes ?? null,
        },
      );
      updateEdge();
      refreshSpot();
    };

    (async () => {
      const [, { Overlayer }] = await Promise.all([
        import(/* webpackIgnore: true */ FOLIATE_VIEW),
        import(/* webpackIgnore: true */ FOLIATE_OVERLAYER) as Promise<OverlayerModule>,
      ]);
      if (disposed) return;
      /* One warm tint per line, the token's own alpha, with softened corners. */
      const tint = (rects: Iterable<Box>) => {
        const group = Overlayer.highlight(mergeLineBoxes(rects));
        group.style.fill = "var(--color-highlight)";
        group.style.opacity = "1";
        for (const rect of Array.from(group.children)) rect.setAttribute("rx", "2");
        return group;
      };
      /* A new highlight gets a second coat that fades to the normal tint, the same glow the panel uses. The
         overlay lives in foliate's shadow DOM, out of reach of the stylesheet's classes, so it plays through
         the Web Animations API with the stylesheet's timing. foliate redraws a highlight whenever the page
         lays out again, which happens right after one is made, so each redraw picks the glow up where it had
         got to, and once it is over the highlight draws plain. */
      const tintFor = (cfi: string) => (rects: Iterable<Box>) => {
        const group = tint(rects);
        const started = glowsRef.current.get(cfi);
        if (started === undefined) return group;
        const now = performance.now();
        const delay = tokenMs("--glow-delay");
        const duration = tokenMs("--glow-duration");
        const elapsed = Number.isNaN(started) ? 0 : now - started;
        if (Number.isNaN(started)) glowsRef.current.set(cfi, now);
        if (elapsed >= delay + duration) {
          glowsRef.current.delete(cfi);
          return group;
        }
        const coat = tint(rects);
        group.append(coat);
        const easing = getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "ease-out";
        const glow = coat.animate([{ opacity: 1 }, { opacity: 0 }], { duration, delay, easing, fill: "both" });
        glow.currentTime = elapsed;
        glow.onfinish = () => coat.remove();
        return group;
      };
      const onShowAnnotation = (event: Event) => {
        const { value, range } = (event as CustomEvent<{ value: string; range: Range }>).detail;
        const doc = range.startContainer.ownerDocument;
        /* A drag that starts on a highlight also ends in a click; selecting wins. */
        if (!doc || selectedRange(doc)) return;
        const hit = [...highlightsRef.current.values()].find((h) => h.anchor.kind === "epub" && h.anchor.cfi === value);
        const rect = viewportRect(range, doc.defaultView?.frameElement);
        if (hit && rect) emitHighlightClick(hit.id, rect);
      };
      view = document.createElement("foliate-view") as FoliateView;
      view.className = "block size-full";
      view.cfiFilter = skipFixations;
      view.addEventListener("load", onLoad);
      view.addEventListener("relocate", onRelocate);
      view.addEventListener("wheel", onWheel, { passive: true });
      view.addEventListener("draw-annotation", (event) => {
        const detail = (event as CustomEvent<DrawDetail>).detail;
        detail.draw(glowsRef.current.has(detail.annotation.value) ? tintFor(detail.annotation.value) : tint);
      });
      view.addEventListener("create-overlay", drawHighlights);
      view.addEventListener("show-annotation", onShowAnnotation);
      host.append(view);
      viewRef.current = view;
      await view.open(`/api/books/${bookId}/file`);
      if (disposed) return;
      openRef.current = true;
      const { renderer } = view;
      applyMode(modeNow() === "pages");
      renderer.addEventListener("scroll", onScroll);
      columns.observe(host);
      const { metadata, toc, sections } = view.book;
      tocRef.current = epubToc(toc);
      const entries = [...tocRef.current.values()].flatMap(({ depth, target }) => {
        const section = target.kind === "epub" ? view?.resolveNavigation(target.href)?.index : undefined;
        return section !== undefined && section >= 0 ? [{ depth, section }] : [];
      });
      wholeChaptersRef.current = wholeChapterSections(entries, sections.map((s) => s.linear !== "no"));
      emitReady({ title: metaText(metadata?.title), author: metaText(metadata?.author), toc: [...tocRef.current.values()] });
      await view.init({ lastLocation: initialCfi(), showTextStart: true });
      if (!disposed) setReadyBook(bookId);
    })().catch((error: unknown) => {
      if (!disposed) emitError(openFailure("epub", error));
    });

    return () => {
      disposed = true;
      readAlongRef.current?.close();
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      columns.disconnect();
      view?.close();
      view?.remove();
      viewRef.current = null;
      turnRef.current = null;
      openRef.current = false;
      sectionRef.current = null;
    };
  }, [bookId]);

  return (
    <div className="relative size-full bg-page">
      {/* Hidden, not removed, until the first page is laid out: foliate sets its columns and styles in steps, and the text would jump between them. */}
      <div ref={hostRef} className={ready ? "size-full" : "invisible size-full"} />
      {atSectionEnd && !readAloud ? (
        <button
          type="button"
          onClick={() => {
            onInteract?.();
            turnRef.current?.(1);
          }}
          className="press animate-rise absolute bottom-6 left-1/2 flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-full bg-panel-raised px-3.5 text-label font-medium text-fog shadow-float transition-colors duration-[var(--duration-fast)] hover:bg-panel-hover hover:text-paper"
        >
          Next chapter
          <ArrowDown className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
