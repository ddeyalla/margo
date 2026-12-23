"use client";

import { useEffect, useEffectEvent, useImperativeHandle, useRef } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy } from "pdfjs-dist";
import { normalizeText, trimAfter, trimBefore } from "@/lib/shared/context";
import { tailExcerpt } from "@/lib/shared/resume";
import { samePassage } from "@/lib/shared/quotes";
import type { Anchor, Highlight, Position, SelectionContext } from "@/lib/shared/types";
import { blockText, selectedRange, viewportRect } from "./dom";
import { openFailure } from "./errors";
import {
  PDFJS_ASSETS,
  chapterAt,
  flowText,
  loadPdfJs,
  offsetInLayer,
  pageText,
  rangeInLayer,
  readOutline,
  type OutlineEntry,
} from "./pdf";
import { cssFamily } from "./fonts";
import { defaults, type Layout } from "./profile";
import { pageMargin, pageWidth, paragraphs, recognize } from "./pdf-layout";
import { createPdfRenderQueue, paintPage, toneOf, type PdfSlot } from "./pdf-queue";
import { buildReflowContent } from "./pdf-reflow";
import { unionBox } from "./rects";
import type { ReaderProps } from "./types";

/** Space left above a chapter's heading when jumping to it. */
const ENTRY_MARGIN = 24;
/** Pages within ~0.75 screens of the viewport stay rendered; farther pages are released to bound GPU & RAM. */
const RENDER_MARGIN = "75% 0px";
/** Maximum PDF pages rendered concurrently, prioritized by proximity to the viewport. */
const MAX_CONCURRENT_RENDERS = 2;
/** Yield between TextLayer mounts after scrolling settles so multiple pages never cause a >50ms burst. */
const TEXT_LAYER_STAGGER_MS = 32;
/** Cap per-page canvas area (~18 MB RGBA) so zoomed or oversized art-book pages never blow GPU staging budgets. */
const MAX_CANVAS_PIXELS = 4_500_000;
/** Delay before building the selectable DOM TextLayer while the user is actively scrolling fast. */
const TEXT_LAYER_IDLE_MS = 140;

type PdfPosition = Extract<Position, { kind: "pdf" }>;

interface Engine {
  slots: PdfSlot[];
  texts: Map<number, string>;
  outline: OutlineEntry[];
  /** Whether pages are laid out one per screen, as the engine has them now. */
  isPaged(): boolean;
  /** Switches between one continuous column and one page per screen, keeping the page in view. */
  setPaged(paged: boolean, layout: Layout, font: string | null): void;
  /** A page's text, read from the document when the page hasn't drawn yet, or null if it can't be. */
  textOf(page: number): Promise<string | null>;
}

const emptyEngine = (): Engine => ({
  slots: [],
  texts: new Map(),
  outline: [],
  isPaged: () => false,
  setPaged: () => undefined,
  textOf: async () => null,
});

/** Scroll position updates between page or chapter changes are sent at most this often; the resting position always is. */
const POSITION_THROTTLE_MS = 250;
/** How long finding a quoted passage waits for its page to give up its text. */
const TEXT_WAIT_MS = 3000;
/** A move within the page smaller than this share of it waits for the resting position. */
const POSITION_STEP = 0.01;

/** Polls `read` until it gives a value or `ms` pass. */
const waitFor = async <T,>(read: () => T | undefined, ms: number): Promise<T | undefined> => {
  for (const end = Date.now() + ms; ; ) {
    const value = read();
    if (value !== undefined || Date.now() >= end) return value;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
};

/** The slot whose sheet holds a vertical offset in the scroller, by binary search over sheet tops. */
const slotAt = (slots: PdfSlot[], y: number): PdfSlot => {
  let low = 0;
  let high = slots.length - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (slots[mid].sheet.offsetTop <= y) low = mid;
    else high = mid - 1;
  }
  return slots[low];
};

/** PDF info titles are often a source filename; those are worse than our cleaned file title. */
const usableTitle = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const title = value.trim();
  return title.length > 2 && !/\.(docx?|indd|pdf|qxd|tex)$|^untitled$/i.test(title) ? title : null;
};

const isCancelled = (error: unknown) =>
  error instanceof Error && (error.name === "RenderingCancelledException" || error.name === "AbortException");

export function PdfReader({
  ref,
  bookId,
  initialPosition,
  mode,
  layout = defaults,
  pdfFont = null,
  onReady,
  onSelectionChange,
  onPositionChange,
  onError,
  onHighlightClick,
  onInteract,
}: ReaderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine>(emptyEngine());
  /* Outlives page renders and document loads: pages read it each time they draw. */
  const highlightsRef = useRef(new Map<string, Highlight>());
  const madeRef = useRef(new Set<string>());

  /** The selection, if it lies inside this reader's pages. */
  const ownRange = (): Range | null => {
    const range = selectedRange(document);
    return range && scrollRef.current?.contains(range.commonAncestorContainer) ? range : null;
  };

  const readSelection = (): SelectionContext | null => {
    const range = ownRange();
    const rect = range && viewportRect(range);
    const layerOf = (node: Node) => (node instanceof Element ? node : node.parentElement)?.closest<HTMLElement>(".textLayer, .pdf-prose");
    const startLayer = range && layerOf(range.startContainer);
    if (!range || !rect || !startLayer) return null;
    const { texts, outline } = engineRef.current;
    const endLayer = layerOf(range.endContainer) ?? startLayer;
    const startPage = Number(startLayer.dataset.page);
    const startOffset = offsetInLayer(startLayer, range.startContainer, range.startOffset);
    const endOffset = offsetInLayer(endLayer, range.endContainer, range.endOffset);
    const crosses = endLayer !== startLayer;
    const onStartPage = (texts.get(startPage) ?? "").length - startOffset;
    const keepEnd = crosses && endOffset > onStartPage;
    const layer = keepEnd ? endLayer : startLayer;
    const page = Number(layer.dataset.page);
    const text = texts.get(page) ?? "";
    const start = keepEnd ? 0 : startOffset;
    const end = keepEnd || !crosses ? endOffset : text.length;
    const kept = range.cloneRange();
    if (keepEnd) kept.setStart(endLayer, 0);
    else if (crosses) kept.setEnd(startLayer, startLayer.childNodes.length);
    const pageBox = layer.getBoundingClientRect();
    const top = keepEnd ? 0 : (rect.top - pageBox.top) / Math.max(1, pageBox.height);
    return {
      text: normalizeText(flowText(layer.matches(".pdf-prose") ? text.slice(start, end) : blockText(kept.cloneContents()))),
      before: trimBefore(flowText((texts.get(page - 1) ?? "") + "\n" + text.slice(0, start))),
      after: trimAfter(flowText(text.slice(end) + "\n" + (texts.get(page + 1) ?? ""))),
      anchor: { kind: "pdf", page, start, end },
      chapterTitle: chapterAt(outline, page, top)?.label ?? null,
      rect,
    };
  };

  /* Showing or removing many highlights at once paints each page once on the next frame. */
  const dirtyPagesRef = useRef(new Set<number>());
  const paintFrameRef = useRef(0);
  const repaint = (page: number) => {
    dirtyPagesRef.current.add(page);
    if (paintFrameRef.current) return;
    paintFrameRef.current = requestAnimationFrame(() => {
      paintFrameRef.current = 0;
      const { slots } = engineRef.current;
      for (const dirty of dirtyPagesRef.current) paintPage(slots[dirty - 1], highlightsRef.current, madeRef.current);
      dirtyPagesRef.current.clear();
    });
  };
  useEffect(() => {
    const frame = paintFrameRef;
    const dirty = dirtyPagesRef.current;
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      dirty.clear();
    };
  }, []);

  const moves = useRef(0);
  const goToAnchor = async (anchor: Anchor) => {
    const ticket = ++moves.current;
    const scroller = scrollRef.current;
    const slot = anchor.kind === "pdf" ? engineRef.current.slots[anchor.page - 1] : null;
    if (!scroller || !slot || anchor.kind !== "pdf") return false;
    if (engineRef.current.isPaged() && slot.sheet.offsetHeight <= scroller.clientHeight) {
      scroller.scrollTo({ top: slot.sheet.offsetTop, behavior: "smooth" });
      return true;
    }
    const length = (await engineRef.current.textOf(anchor.page))?.length;
    if (ticket !== moves.current) return true;
    const layer = slot.el.querySelector(".pdf-prose, .textLayer");
    const hit = layer && rangeInLayer(layer, anchor.start, anchor.end)?.getBoundingClientRect();
    const within = hit ? hit.top - slot.el.getBoundingClientRect().top : length ? (anchor.start / length) * slot.el.offsetHeight : 0;
    scroller.scrollTo({ top: Math.max(0, slot.el.offsetTop + within - scroller.clientHeight / 3), behavior: "smooth" });
    return true;
  };

  useImperativeHandle(ref, () => ({
    getSelection: readSelection,
    clearSelection() {
      if (ownRange()) document.getSelection()?.removeAllRanges();
      onSelectionChange(null);
    },
    goTo: goToAnchor,
    async findPassage(anchor, text) {
      if (anchor.kind !== "pdf" || !engineRef.current.slots[anchor.page - 1]) return false;
      await goToAnchor(anchor);
      const found = await waitFor(() => engineRef.current.texts.get(anchor.page), TEXT_WAIT_MS);
      return found === undefined || samePassage(found.slice(anchor.start, anchor.end), text);
    },
    async goToEntry(entry) {
      moves.current += 1;
      const scroller = scrollRef.current;
      const slot = entry.target.kind === "pdf" ? engineRef.current.slots[entry.target.page - 1] : null;
      if (!scroller || !slot || entry.target.kind !== "pdf") return;
      scroller.scrollTop = engineRef.current.isPaged()
        ? slot.sheet.offsetTop
        : Math.max(0, slot.el.offsetTop + entry.target.top * slot.el.offsetHeight - ENTRY_MARGIN);
    },
    turnPage(direction) {
      moves.current += 1;
      const scroller = scrollRef.current;
      const { slots } = engineRef.current;
      if (!scroller || !slots.length) return;
      const current = slotAt(slots, scroller.scrollTop + 2);
      const next = slots[current.page - 1 + direction];
      const top = current.sheet.offsetTop;
      const bottom = top + current.sheet.offsetHeight - scroller.clientHeight;
      if (direction > 0 && scroller.scrollTop < bottom - 2) {
        scroller.scrollTop = Math.min(bottom, scroller.scrollTop + scroller.clientHeight * 0.9);
        return;
      }
      if (direction < 0 && scroller.scrollTop > top + 2) {
        scroller.scrollTop = Math.max(top, scroller.scrollTop - scroller.clientHeight * 0.9);
        return;
      }
      if (next) scroller.scrollTo({ top: next.sheet.offsetTop, behavior: "instant" });
    },
    seek(fraction) {
      moves.current += 1;
      const scroller = scrollRef.current;
      const { slots } = engineRef.current;
      if (!scroller || !slots.length) return;
      const top = fraction * (scroller.scrollHeight - scroller.clientHeight);
      scroller.scrollTop = engineRef.current.isPaged() ? slotAt(slots, top + scroller.clientHeight / 2).sheet.offsetTop : top;
    },
    showHighlight(highlight, made) {
      highlightsRef.current.set(highlight.id, highlight);
      if (made) madeRef.current.add(highlight.id);
      if (highlight.anchor.kind === "pdf") repaint(highlight.anchor.page);
    },
    peek(position) {
      if (position.kind !== "pdf") return null;
      const { texts } = engineRef.current;
      const text = texts.get(position.page);
      if (!text) return null;
      const read = text.slice(0, Math.round(position.offset * text.length));
      const before = flowText((texts.get(position.page - 1) ?? "") + "\n" + read);
      const excerpt = tailExcerpt(normalizeText(flowText(read)));
      return excerpt ? { text: excerpt, before: trimBefore(before, 6000) } : null;
    },
    removeHighlight(id) {
      const highlight = highlightsRef.current.get(id);
      highlightsRef.current.delete(id);
      if (highlight?.anchor.kind === "pdf") repaint(highlight.anchor.page);
    },
  }));

  const emitSelectionRect = useEffectEvent(() => {
    const range = ownRange();
    onSelectionChange(range ? viewportRect(range) : null);
  });
  const emitReady = useEffectEvent(onReady);
  const emitPosition = useEffectEvent(onPositionChange);
  const emitError = useEffectEvent(onError);
  const emitHighlightClick = useEffectEvent(onHighlightClick);
  const startPosition = useEffectEvent(() => (initialPosition?.kind === "pdf" ? initialPosition : null));
  const appearanceNow = useEffectEvent(() => ({ layout, pdfFont }));
  const pagedNow = useEffectEvent(() => mode === "pages");

  useEffect(() => {
    engineRef.current.setPaged(mode === "pages", layout, pdfFont);
  }, [mode, layout, pdfFont]);

  const emitInteract = useEffectEvent(() => onInteract?.());
  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const interact = () => emitInteract();
    scroller.addEventListener("wheel", interact, { passive: true });
    scroller.addEventListener("touchmove", interact, { passive: true });
    return () => {
      scroller.removeEventListener("wheel", interact);
      scroller.removeEventListener("touchmove", interact);
    };
  }, []);

  useEffect(() => {
    const scroller = scrollRef.current;
    const column = columnRef.current;
    if (!scroller || !column) return;
    const engine = emptyEngine();
    engineRef.current = engine;
    const { slots, texts } = engine;
    let disposed = false;
    let loading: PDFDocumentLoadingTask | null = null;
    let doc: PDFDocumentProxy | null = null;
    let observer: IntersectionObserver | null = null;
    let resizer: ResizeObserver | null = null;
    let paged = pagedNow();
    let { layout: prefs, pdfFont: family } = appearanceNow();
    const scans = new Map<number, string>();
    let width = 0;
    let height = 0;
    let baseRatio = Math.SQRT2;
    let frame = 0;
    let resizeTimer = 0;
    let scrollIdleTimer = 0;
    let scrolling = false;
    let activePageNum = 1;
    let pointerDown = false;
    let textQueue = Promise.resolve();

    const fitWidth = () => Math.min(1280, Math.max(160, scroller.clientWidth - 48));

    const sizeSlot = (slot: PdfSlot) => {
      const ratio = slot.ratio ?? baseRatio;
      const target = prefs.reader ? width : pageWidth(prefs, width, height, ratio / (1 - 2 * (prefs.crop ? (slot.margin ?? 0) : 0)));
      const margin = !prefs.reader && prefs.crop ? (slot.margin ?? 0) : 0;
      slot.width = Math.round(target / (1 - margin * 2));
      slot.sheet.style.width = target + "px";
      slot.sheet.style.minHeight = paged ? height + "px" : "";
      slot.el.style.width = slot.width + "px";
      slot.el.style.height = (slot.measured ?? Math.round(slot.width * ratio)) + "px";
    };

    const styleArticle = (slot: PdfSlot, article: HTMLElement) => {
      slot.el.style.width = Math.min(prefs.width, width) + "px";
      article.style.fontSize = prefs.size + "px";
      article.style.lineHeight = String(prefs.leading);
      article.style.fontFamily = family ? cssFamily(family) : "";
      article.style.setProperty("--paragraph-gap", prefs.gap + "em");
    };

    const release = (slot: PdfSlot) => {
      queue.cancel(slot);
      if (slot.textTimer) {
        clearTimeout(slot.textTimer);
        slot.textTimer = 0;
      }
      if (slot.el.hasAttribute("data-reflow")) {
        slot.previewOpen = slot.el.querySelector("details")?.open;
        const measured = slot.el.offsetHeight;
        if (measured > 0) {
          slot.measured = measured;
          slot.el.style.height = measured + "px";
        }
        delete slot.el.dataset.reflow;
      }
      slot.ocr?.abort();
      slot.generation += 1;
      slot.task?.cancel();
      slot.textLayer?.cancel();
      slot.task = null;
      slot.textLayer = null;
      slot.textReady = false;
      slot.proxy?.cleanup();
      slot.proxy = null;
      for (const canvas of slot.el.querySelectorAll("canvas")) {
        canvas.width = 0;
        canvas.height = 0;
      }
      slot.el.replaceChildren();
      delete slot.el.dataset.rendered;
      delete slot.el.dataset.tone;
    };

    const currentPosition = (): PdfPosition => {
      const top = scroller.scrollTop;
      const slot = slotAt(slots, top + 1);
      activePageNum = slot.page;
      const offset = Math.min(1, Math.max(0, (top - slot.sheet.offsetTop) / Math.max(1, slot.sheet.offsetHeight)));
      const max = scroller.scrollHeight - scroller.clientHeight;
      return { kind: "pdf", page: slot.page, offset, fraction: max > 0 ? Math.min(1, top / max) : 0 };
    };

    const restore = (position: { page: number; offset: number }) => {
      const slot = slots[Math.min(slots.length, Math.max(1, position.page)) - 1];
      if (slot) {
        scroller.scrollTop =
          slot.sheet.offsetTop +
          Math.min(position.offset * slot.sheet.offsetHeight, paged ? Math.max(0, slot.sheet.offsetHeight - scroller.clientHeight) : Infinity);
      }
    };

    const render = async (slot: PdfSlot) => {
      if (!doc || slot.el.dataset.rendered) return;
      const generation = ++slot.generation;
      slot.el.dataset.rendered = "true";
      try {
        const pdfjs = await loadPdfJs();
        const page = await doc.getPage(slot.page);
        if (generation !== slot.generation) return;
        slot.proxy = page;
        const unscaled = page.getViewport({ scale: 1 });
        const nextRatio = unscaled.height / unscaled.width;
        if (slot.ratio === null || Math.abs(slot.ratio - nextRatio) > 0.002) {
          slot.ratio = nextRatio;
          sizeSlot(slot);
        }

        // Classify first. A readable page needs only text until its source preview opens.
        const content = await page.getTextContent().catch(() => null);
        if (generation !== slot.generation) return;
        const source = content ? pageText(content) : "";
        const scan = !source.trim();
        const recognized = scan && prefs.reader ? scans.get(slot.page) : undefined;
        texts.set(slot.page, recognized ?? source);
        let blocks = prefs.reader && content && !page.rotate ? paragraphs(content) : null;
        if (recognized) blocks = [{ text: recognized, kind: "body" }];

        const marks = document.createElement("div");
        marks.className = "pdf-marks";
        const canvas = document.createElement("canvas");
        const draw = async (displayWidth: number) => {
          const viewport = page.getViewport({ scale: displayWidth / unscaled.width });
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const desired = scan && prefs.reader ? Math.max(dpr, 1500 / viewport.width) : dpr;
          const pixelRatio = Math.min(
            desired,
            Math.sqrt(MAX_CANVAS_PIXELS / Math.max(1, viewport.width * viewport.height)),
            4096 / Math.max(1, viewport.width, viewport.height),
          );
          canvas.width = Math.floor(viewport.width * pixelRatio);
          canvas.height = Math.floor(viewport.height * pixelRatio);
          slot.task = page.render({ canvas, viewport, transform: pixelRatio === 1 ? undefined : [pixelRatio, 0, 0, pixelRatio, 0, 0] });
          await slot.task.promise;
          if (generation === slot.generation) slot.el.dataset.tone = toneOf(canvas);
        };

        if (!blocks) {
          slot.el.replaceChildren(canvas, marks);
          await draw(slot.width);
          if (generation !== slot.generation) return;
        }
        if (!prefs.reader && prefs.crop && slot.margin === undefined) {
          const nextMargin = pageMargin(canvas);
          slot.margin = nextMargin;
          if (nextMargin > 0.02) {
            const adjust = !scrolling && slot.page <= activePageNum;
            const position = adjust ? currentPosition() : null;
            sizeSlot(slot);
            if (position) restore(position);
          }
        }
        if (prefs.reader && scan && !recognized) {
          slot.ocr = new AbortController();
          const label = document.createElement("span");
          label.className = "pdf-status";
          label.textContent = "Recognizing text on this Mac…";
          slot.el.append(label);
          const text = await recognize(canvas, slot.ocr.signal);
          if (generation !== slot.generation) return;
          if (text) {
            scans.set(slot.page, text);
            texts.set(slot.page, text);
            blocks = [{ text, kind: "body" }];
            label.remove();
          } else {
            label.textContent = "No text recognized · Original page";
          }
        }

        if (blocks) {
          const adjust = !scrolling && slot.page <= activePageNum && scroller.scrollTop > 0;
          const before = adjust ? currentPosition() : null;
          const { article, details } = buildReflowContent({
            slot,
            blocks,
            scan,
            aspectRatio: unscaled.width / unscaled.height,
            generation,
            canvas,
            drawPreview: () => draw(Math.min(prefs.width, width)),
            onToggle: () => paintPage(slot, highlightsRef.current, madeRef.current),
          });
          slot.el.dataset.reflow = "";
          styleArticle(slot, article);
          slot.el.style.height = "auto";
          slot.el.replaceChildren(marks, details, article);
          if (before) restore(before);
          slot.textReady = true;
          paintPage(slot, highlightsRef.current, madeRef.current);
          return;
        }

        if ((prefs.reader && !scan) || (!prefs.reader && scan)) {
          const label = document.createElement("span");
          label.className = "pdf-status";
          label.textContent = scan ? "Scanned page · Choose Aa → Reader to recognize text" : "Original layout · page " + slot.page;
          slot.el.append(label);
        }
        if (!content) return;

        const mountTextLayer = async () => {
          if (generation !== slot.generation) return;
          const layer = document.createElement("div");
          layer.className = "textLayer";
          layer.dataset.page = String(slot.page);
          slot.el.append(layer);
          const finalViewport = page.getViewport({ scale: slot.width / unscaled.width });
          slot.el.style.setProperty("--total-scale-factor", String(finalViewport.scale));
          slot.textLayer = new pdfjs.TextLayer({ textContentSource: content, container: layer, viewport: finalViewport });
          await slot.textLayer.render();
          if (generation !== slot.generation) return;
          const endOfContent = document.createElement("div");
          endOfContent.className = "endOfContent";
          layer.append(endOfContent);
          slot.textReady = true;
          paintPage(slot, highlightsRef.current, madeRef.current);
        };

        // Building hundreds of TextLayer spans causes heavy style recalc + layout on the main thread.
        // Defer & stagger TextLayer mounts until scroll settles so rapid scrolling builds zero throwaway spans.
        const scheduleText = () => {
          if (generation !== slot.generation) return;
          if (scrolling) {
            slot.textTimer = window.setTimeout(scheduleText, TEXT_LAYER_IDLE_MS);
            return;
          }
          textQueue = textQueue.then(async () => {
            if (generation !== slot.generation || scrolling) {
              if (generation === slot.generation) slot.textTimer = window.setTimeout(scheduleText, TEXT_LAYER_IDLE_MS);
              return;
            }
            await mountTextLayer().catch((error) => {
              if (!isCancelled(error) && generation === slot.generation) delete slot.el.dataset.rendered;
            });
            await new Promise((r) => setTimeout(r, TEXT_LAYER_STAGGER_MS));
          });
        };
        if (scrolling) {
          slot.textTimer = window.setTimeout(scheduleText, TEXT_LAYER_IDLE_MS);
        } else {
          await mountTextLayer();
        }
      } catch (error) {
        if (generation === slot.generation && !isCancelled(error)) {
          delete slot.el.dataset.rendered;
          const retry = document.createElement("button");
          retry.className = "pdf-status";
          retry.style.pointerEvents = "auto";
          retry.textContent = "Page " + slot.page + " could not fully load · Retry";
          retry.onclick = () => {
            release(slot);
            queue.enqueue(slot);
          };
          slot.el.append(retry);
        }
      }
    };

    const queue = createPdfRenderQueue(() => (scrolling ? 1 : MAX_CONCURRENT_RENDERS), () => activePageNum, render);

    const observeAll = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const slot = slots[Number((entry.target as HTMLElement).dataset.page) - 1];
            if (entry.isIntersecting) queue.enqueue(slot);
            else release(slot);
          }
        },
        { root: scroller, rootMargin: RENDER_MARGIN },
      );
      for (const slot of slots) observer.observe(slot.el);
    };

    const relayout = (nextPaged = paged, nextPrefs = prefs, nextFamily = family) => {
      const nextWidth = fitWidth();
      const nextHeight = scroller.clientHeight;
      const unchanged = nextPrefs === prefs && nextFamily === family && nextPaged === paged && nextWidth === width && nextHeight === height;
      const restyle = prefs.reader && nextPrefs.reader && width === nextWidth && height === nextHeight && paged === nextPaged;
      prefs = nextPrefs;
      family = nextFamily;
      if (!slots.length || unchanged) {
        paged = nextPaged;
        return;
      }
      const position = currentPosition();
      const page = slots[position.page - 1];
      const edge = scroller.getBoundingClientRect().top;
      const paragraph =
        restyle && position.offset > 0
          ? Array.from(page.el.querySelectorAll<HTMLElement>(".pdf-prose > *")).find((row) => row.getBoundingClientRect().bottom > edge)
          : null;
      const previousTop = paragraph?.getBoundingClientRect().top;
      paged = nextPaged;
      width = nextWidth;
      height = nextHeight;
      scroller.toggleAttribute("data-paged", paged);
      if (!restyle) queue.clear();
      for (const slot of slots) {
        if (restyle) {
          const article = slot.el.querySelector<HTMLElement>(".pdf-prose");
          if (article) {
            styleArticle(slot, article);
            paintPage(slot, highlightsRef.current, madeRef.current);
          }
          continue;
        }
        release(slot);
        slot.measured = undefined;
        sizeSlot(slot);
      }
      if (paragraph && previousTop !== undefined) scroller.scrollTop += paragraph.getBoundingClientRect().top - previousTop;
      else restore(position);
      if (!restyle) observeAll();
    };

    engine.isPaged = () => paged;
    engine.setPaged = relayout;
    engine.textOf = async (page) => {
      const known = texts.get(page);
      if (known !== undefined || !doc) return known ?? null;
      let proxy: Awaited<ReturnType<typeof doc.getPage>> | null = null;
      try {
        proxy = await doc.getPage(page);
        const text = pageText(await proxy.getTextContent());
        texts.set(page, text);
        return text;
      } catch {
        return null;
      } finally {
        proxy?.cleanup();
      }
    };

    let sent: { position: PdfPosition; chapter: OutlineEntry | null; at: number } | null = null;
    let restTimer = 0;
    const sendPosition = (resting: boolean) => {
      if (!slots.length) return;
      const now = performance.now();
      if (!resting && sent && now - sent.at < POSITION_THROTTLE_MS) return;
      const position = currentPosition();
      const chapter = chapterAt(engine.outline, position.page, paged && !prefs.reader ? 0.5 : position.offset);
      const last = sent?.position;
      const changed =
        !last ||
        last.page !== position.page ||
        sent?.chapter !== chapter ||
        Math.abs(position.offset - last.offset) > POSITION_STEP ||
        (resting && (last.offset !== position.offset || last.fraction !== position.fraction));
      if (!changed) return;
      sent = { position, chapter, at: now };
      emitPosition(position, {
        chapter,
        page: { kind: "pdf", page: position.page, total: slots.length },
        pagesLeftInChapter: null,
        minutesLeftInChapter: null,
      });
    };

    const onScroll = () => {
      scrolling = true;
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer = window.setTimeout(() => {
        scrolling = false;
        queue.pump();
      }, TEXT_LAYER_IDLE_MS);
      clearTimeout(restTimer);
      restTimer = window.setTimeout(() => sendPosition(true), POSITION_THROTTLE_MS);
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!slots.length) return;
        if (ownRange()) emitSelectionRect();
        sendPosition(false);
      });
    };

    const onPointerDown = (event: PointerEvent) => {
      pointerDown = true;
      (event.target as Element).closest(".textLayer")?.classList.add("selecting");
    };
    const onPointerUp = () => {
      if (!pointerDown) return;
      pointerDown = false;
      for (const layer of scroller.querySelectorAll(".textLayer.selecting")) layer.classList.remove("selecting");
      setTimeout(emitSelectionRect, 0);
    };
    const onSelectionChange = () => {
      if (!pointerDown && !ownRange()) emitSelectionRect();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.shiftKey || event.key === "Shift") emitSelectionRect();
    };
    const onClick = (event: MouseEvent) => {
      if (ownRange()) return;
      const page = (event.target as Element).closest(".pdf-page");
      const marks = page ? Array.from(page.querySelectorAll<HTMLElement>(".pdf-mark")) : [];
      const hit = marks.find((mark) => {
        const box = mark.getBoundingClientRect();
        return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      });
      const id = hit?.dataset.id;
      const box = id ? unionBox(marks.filter((mark) => mark.dataset.id === id).map((mark) => mark.getBoundingClientRect())) : null;
      if (id && box) emitHighlightClick(id, box);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    scroller.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    document.addEventListener("selectionchange", onSelectionChange);
    scroller.addEventListener("keyup", onKeyUp);
    scroller.addEventListener("click", onClick);

    (async () => {
      const pdfjs = await loadPdfJs();
      if (disposed) return;
      loading = pdfjs.getDocument({
        url: `/api/books/${bookId}/file`,
        cMapUrl: `${PDFJS_ASSETS}/cmaps/`,
        iccUrl: `${PDFJS_ASSETS}/iccs/`,
        standardFontDataUrl: `${PDFJS_ASSETS}/standard_fonts/`,
        wasmUrl: `${PDFJS_ASSETS}/wasm/`,
      });
      doc = await loading.promise;
      if (disposed) return;
      const first = (await doc.getPage(1)).getViewport({ scale: 1 });
      baseRatio = first.height / first.width;
      width = fitWidth();
      height = scroller.clientHeight;
      scroller.toggleAttribute("data-paged", paged);
      for (let page = 1; page <= doc.numPages; page += 1) {
        const sheet = document.createElement("div");
        sheet.className = "pdf-sheet";
        const el = document.createElement("div");
        el.className = "pdf-page";
        el.dataset.page = String(page);
        sheet.append(el);
        const slot: PdfSlot = { page, sheet, el, ratio: null, width, generation: 0, proxy: null, task: null, textLayer: null, textReady: false };
        sizeSlot(slot);
        slots.push(slot);
      }
      column.replaceChildren(...slots.map((slot) => slot.sheet));
      const start = startPosition();
      if (start) restore(start);
      observeAll();
      resizer = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => relayout(), 120);
      });
      resizer.observe(scroller);

      const info = (await doc.getMetadata().catch(() => null))?.info as Record<string, unknown> | undefined;
      const author = usableTitle(info?.Author)?.split(/\s*;\s*/).filter(Boolean).join(", ") || null;
      engine.outline = await readOutline(doc).catch(() => []);
      if (disposed) return;
      emitReady({ title: usableTitle(info?.Title), author, toc: engine.outline });
      sendPosition(true);
    })().catch((error: unknown) => {
      if (!disposed) emitError(openFailure("pdf", error));
    });

    return () => {
      disposed = true;
      queue.dispose();
      cancelAnimationFrame(frame);
      clearTimeout(restTimer);
      clearTimeout(resizeTimer);
      clearTimeout(scrollIdleTimer);
      observer?.disconnect();
      resizer?.disconnect();
      for (const slot of slots) release(slot);
      scroller.removeEventListener("scroll", onScroll);
      scroller.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("selectionchange", onSelectionChange);
      scroller.removeEventListener("keyup", onKeyUp);
      scroller.removeEventListener("click", onClick);
      column.replaceChildren();
      void loading?.destroy();
    };
  }, [bookId]);

  return (
    <div className="relative size-full">
      <div ref={scrollRef} className="pdf-scroller relative size-full overflow-auto bg-page">
        <div ref={columnRef} className="pdf-column flex min-w-full w-max flex-col items-center gap-4 px-6 py-10" />
      </div>
    </div>
  );
}
