"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CitationCard, type CitationPeek } from "@/components/book/CitationCard";
import type { GlanceAsk } from "@/components/book/GlanceCard";
import { bookHref } from "@/components/search/arrival";
import { useStableCallback } from "@/components/ui/store";
import { normalizeText, trimAfter, trimBefore } from "@/lib/shared/context";
import type { MarkdownBlock, ParsedMarkdownResource, ResourceCitation } from "@/lib/shared/markdown-resource";
import { samePassage } from "@/lib/shared/quotes";
import { countWords, minutesLeft } from "@/lib/shared/reading-time";
import { tailExcerpt } from "@/lib/shared/resume";
import type { Anchor, Highlight, Position, ReadingFont, SelectionContext } from "@/lib/shared/types";
import { selectedRange, viewportRect } from "./dom";
import { openFailure } from "./errors";
import { defaults } from "./profile";
import { cssFamily } from "./fonts";
import { glanceAt, sentenceAround } from "./glance";
import { attachGlanceHover, hasDocumentSelection } from "./glance-hover";
import {
  EMPTY_HIGHLIGHTS,
  InlineEnvContext,
  MarkdownBlockItem,
  charOffsetIn,
  elementRect,
  findCachedGlance,
  rangeInBlock,
  useReaderPlugins,
  type ReaderInlineEnv,
} from "./markdown-prose";
import { unionBox } from "./rects";
import type { Glimpse, ReaderPlace, ReaderProps, TocEntry } from "./types";

export { DraftProse } from "./markdown-prose";

interface ClientResourcePayload {
  parsed: ParsedMarkdownResource;
  citations: ResourceCitation[];
  glanceTerms: string[];
  glances: Record<string, string>;
}

export interface MarkdownReaderProps extends ReaderProps {
  font?: ReadingFont;
  onGlance?: (ask: GlanceAsk | null) => void;
  glanceMode?: boolean;
}

/** Scroll position updates between block changes are throttled; resting position is always sent. */
const POSITION_THROTTLE_MS = 200;
const POSITION_STEP = 0.005;

/** Binary search over mounted `[data-md-block]` elements by offsetTop for the block at `readingY` (scrollTop + margin). */
function blockIndexAt(nodes: readonly { idx: number; el: HTMLElement }[], readingY: number): number {
  if (!nodes.length) return 0;
  let low = 0;
  let high = nodes.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    const node = nodes[mid]!;
    if (node.el.offsetTop + node.el.offsetHeight < readingY) low = mid + 1;
    else high = mid;
  }
  return nodes[low]!.idx;
}

export function MarkdownReader({
  ref,
  bookId,
  initialPosition,
  mode,
  font = null,
  layout = defaults,
  glanceMode = false,
  onReady,
  onSelectionChange,
  onPositionChange,
  onError,
  onHighlightClick,
  onInteract,
  onGlance,
}: MarkdownReaderProps) {
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const blockNodesRef = useRef<{ idx: number; el: HTMLElement }[]>([]);

  const [loadedResource, setLoadedResource] = useState<{ bookId: string; data: ClientResourcePayload } | null>(null);
  const payload = loadedResource?.bookId === bookId ? loadedResource.data : null;

  const rehypePlugins = useReaderPlugins(payload?.parsed.body ?? "");
  const [highlights, setHighlights] = useState<Map<string, { highlight: Highlight; made: boolean }>>(() => new Map());
  const [layoutTick, setLayoutTick] = useState(0);
  const [activePeek, setActivePeek] = useState<{ bookId: string; peek: CitationPeek } | null>(null);
  const citationPeek = activePeek?.bookId === bookId ? activePeek.peek : null;
  const activePeekRef = useRef(activePeek);
  useLayoutEffect(() => {
    activePeekRef.current = activePeek;
  }, [activePeek]);

  const hoveredBadgeRef = useRef<{ citation: ResourceCitation; el: HTMLElement } | null>(null);
  const overCardRef = useRef(false);
  const closeCardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restoredForBookRef = useRef<string | null>(null);
  const scrollFrameRef = useRef(0);
  const restTimerRef = useRef(0);
  const lastSentRef = useRef<{ block: number; fraction: number; at: number } | null>(null);

  const emitReady = useStableCallback(onReady);
  const emitSelection = useStableCallback(onSelectionChange);
  const emitPosition = useStableCallback(onPositionChange);
  const emitError = useStableCallback(onError);
  const emitHighlightClick = useStableCallback(onHighlightClick);
  const emitInteract = useStableCallback(() => onInteract?.());
  const emitGlance = useStableCallback((ask: GlanceAsk | null) => onGlance?.(ask));
  const navigateTo = useStableCallback((href: string) => router.push(href));

  /* Fetch the Markdown Resource payload on mount or bookId change. */
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/books/${bookId}/resource`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          const message =
            ((await response.json().catch(() => null)) as { error?: string } | null)?.error ??
            `HTTP ${response.status}`;
          throw new Error(message);
        }
        const data = (await response.json()) as ClientResourcePayload;
        if (controller.signal.aborted) return;
        setLoadedResource({ bookId, data });
      } catch (error) {
        if (!controller.signal.aborted) emitError(openFailure("md", error));
      }
    })();
    return () => controller.abort();
  }, [bookId, emitError]);

  const toc = useMemo<TocEntry[]>(() => {
    if (!payload) return [];
    return payload.parsed.blocks
      .filter((block): block is MarkdownBlock & { tocDepth: number } => block.tocDepth !== undefined)
      .map((block) => ({
        label: block.text,
        depth: block.tocDepth,
        target: { kind: "md", block: block.index },
      }));
  }, [payload]);

  /* Cumulative word counts per block so remaining-chapter reading time is O(1) during scroll. */
  const wordPrefix = useMemo(() => {
    const blocks = payload?.parsed.blocks ?? [];
    const prefix = new Int32Array(blocks.length + 1);
    for (let i = 0; i < blocks.length; i += 1) {
      prefix[i + 1] = prefix[i]! + countWords(blocks[i]!.text);
    }
    return prefix;
  }, [payload]);

  useEffect(() => {
    if (!payload) return;
    emitReady({
      title: payload.parsed.meta.title,
      author: payload.parsed.meta.author,
      toc,
    });
  }, [payload, toc, emitReady]);

  /* Cache ordered `[data-md-block]` DOM elements whenever the document mounts or changes. */
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !payload) {
      blockNodesRef.current = [];
      return;
    }
    const list: { idx: number; el: HTMLElement }[] = [];
    for (const el of scroller.querySelectorAll<HTMLElement>("[data-md-block]")) {
      const idx = Number(el.getAttribute("data-md-block"));
      if (Number.isInteger(idx)) list.push({ idx, el });
    }
    blockNodesRef.current = list;
  }, [payload]);

  /* Re-measure highlight boxes only when highlights exist and the article width changes. */
  const hasHighlights = highlights.size > 0;
  useEffect(() => {
    const article = articleRef.current;
    if (!hasHighlights || !article || typeof ResizeObserver === "undefined") return;
    let lastWidth = article.clientWidth;
    let timer = 0;
    const observer = new ResizeObserver(() => {
      const nextWidth = article.clientWidth;
      if (nextWidth === lastWidth) return;
      lastWidth = nextWidth;
      clearTimeout(timer);
      timer = window.setTimeout(() => setLayoutTick((n) => n + 1), 80);
    });
    observer.observe(article);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [hasHighlights, payload, font, layout]);

  const citationsByNumber = useMemo(() => {
    const map = new Map<number, ResourceCitation>();
    for (const c of payload?.citations ?? []) map.set(c.number, c);
    return map;
  }, [payload]);

  const knownCitations = useMemo(() => new Set(citationsByNumber.keys()), [citationsByNumber]);

  const highlightsByBlock = useMemo(() => {
    const map = new Map<number, { highlight: Highlight; made: boolean }[]>();
    for (const entry of highlights.values()) {
      if (entry.highlight.anchor.kind !== "md") continue;
      const list = map.get(entry.highlight.anchor.block) ?? [];
      list.push(entry);
      map.set(entry.highlight.anchor.block, list);
    }
    return map;
  }, [highlights]);

  const computePlace = useCallback(
    (blockIndex: number): ReaderPlace => {
      const blocks = payload?.parsed.blocks ?? [];
      let activeToc: TocEntry | null = null;
      let activeIdx = -1;
      for (let i = 0; i < toc.length; i += 1) {
        const entry = toc[i]!;
        if (entry.target.kind === "md" && entry.target.block <= blockIndex) {
          activeToc = entry;
          activeIdx = i;
        }
      }
      const nextEntry = activeIdx >= 0 ? toc[activeIdx + 1] : undefined;
      const nextChapterBlock = nextEntry && nextEntry.target.kind === "md" ? nextEntry.target.block : blocks.length;
      const startBlock = activeToc && activeToc.target.kind === "md" ? activeToc.target.block : 0;
      const totalWords = (wordPrefix[nextChapterBlock] ?? 0) - (wordPrefix[startBlock] ?? 0);
      const fromBlock = Math.min(nextChapterBlock, Math.max(startBlock, blockIndex));
      const remainingWords = (wordPrefix[nextChapterBlock] ?? 0) - (wordPrefix[fromBlock] ?? 0);
      const fractionLeft = totalWords > 0 ? remainingWords / totalWords : 0;

      return {
        chapter: activeToc,
        page: null,
        pagesLeftInChapter: null,
        minutesLeftInChapter: totalWords > 0 ? minutesLeft(totalWords, fractionLeft) : null,
      };
    },
    [payload, toc, wordPrefix],
  );

  const reportScrollPosition = useCallback(
    (resting = true) => {
      const scroller = scrollerRef.current;
      const blocks = payload?.parsed.blocks;
      if (!scroller || !blocks?.length) return;

      const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const fraction = maxScroll > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / maxScroll)) : 0;
      const readingY = scroller.scrollTop + Math.min(96, scroller.clientHeight * 0.2);
      const chosenIndex = blockIndexAt(blockNodesRef.current, readingY);
      const chosen = blocks[chosenIndex] ?? blocks[0]!;

      const now = performance.now();
      const last = lastSentRef.current;
      const due = !last || now - last.at >= POSITION_THROTTLE_MS;
      const changed = !last || last.block !== chosen.index || Math.abs(fraction - last.fraction) >= POSITION_STEP;
      if (!(changed && due) && !(resting && (!last || last.block !== chosen.index || last.fraction !== fraction))) return;

      lastSentRef.current = { block: chosen.index, fraction, at: now };
      emitPosition(
        { kind: "md", block: chosen.index, offset: 0, fraction },
        computePlace(chosen.index),
      );
    },
    [payload, computePlace, emitPosition],
  );

  const handleScroll = useCallback(() => {
    if (activePeekRef.current !== null) setActivePeek(null);
    if (scrollFrameRef.current) return;
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = 0;
      reportScrollPosition(false);
      clearTimeout(restTimerRef.current);
      restTimerRef.current = window.setTimeout(() => reportScrollPosition(true), POSITION_THROTTLE_MS);
    });
  }, [reportScrollPosition]);

  useEffect(
    () => () => {
      cancelAnimationFrame(scrollFrameRef.current);
      clearTimeout(restTimerRef.current);
    },
    [],
  );

  const scrollToBlock = useCallback(
    (blockIndex: number): boolean => {
      const scroller = scrollerRef.current;
      const blocks = payload?.parsed.blocks;
      if (!scroller || !blocks?.length) return false;
      const target = scroller.querySelector<HTMLElement>(`[data-md-block="${blockIndex}"]`);
      if (!target) return false;
      target.scrollIntoView({ block: "start" });
      const block = blocks[blockIndex] ?? blocks[0]!;
      const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const fraction = maxScroll > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / maxScroll)) : 0;
      lastSentRef.current = { block: block.index, fraction, at: performance.now() };
      emitPosition({ kind: "md", block: block.index, offset: 0, fraction }, computePlace(block.index));
      return true;
    },
    [payload, computePlace, emitPosition],
  );

  /* Restore initial position once blocks render, then emit the initial place so `?at=` arrival jumps run cleanly. */
  useLayoutEffect(() => {
    if (!payload || restoredForBookRef.current === bookId) return;
    restoredForBookRef.current = bookId;
    lastSentRef.current = null;
    if (initialPosition?.kind === "md") {
      if (!scrollToBlock(initialPosition.block)) {
        const scroller = scrollerRef.current;
        if (scroller && initialPosition.fraction > 0) {
          scroller.scrollTop = initialPosition.fraction * Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        }
        reportScrollPosition(true);
      }
    } else {
      reportScrollPosition(true);
    }
  }, [bookId, payload, initialPosition, scrollToBlock, reportScrollPosition]);

  /* Selection tracking inside the Markdown article. */
  const readCurrentSelection = useCallback((): SelectionContext | null => {
    const article = articleRef.current;
    const blocks = payload?.parsed.blocks;
    if (!article || !blocks?.length) return null;
    const range = selectedRange(document);
    if (!range || !article.contains(range.commonAncestorContainer)) return null;

    const startBlockEl = (
      range.startContainer.nodeType === Node.ELEMENT_NODE ? (range.startContainer as Element) : range.startContainer.parentElement
    )?.closest<HTMLElement>("[data-md-block]");
    const endBlockEl = (
      range.endContainer.nodeType === Node.ELEMENT_NODE ? (range.endContainer as Element) : range.endContainer.parentElement
    )?.closest<HTMLElement>("[data-md-block]");

    const blockEl = startBlockEl ?? endBlockEl;
    if (!blockEl) return null;
    const contentEl = blockEl.querySelector<HTMLElement>("[data-md-content]") ?? blockEl;
    const blockIndex = Number(blockEl.getAttribute("data-md-block"));
    const block = blocks[blockIndex];
    if (!block) return null;

    const text = normalizeText(range.toString());
    if (!text) return null;

    const start = contentEl.contains(range.startContainer) ? charOffsetIn(contentEl, range.startContainer, range.startOffset) : 0;
    const end =
      startBlockEl === endBlockEl && contentEl.contains(range.endContainer)
        ? Math.max(start, charOffsetIn(contentEl, range.endContainer, range.endOffset))
        : Math.max(start, (contentEl.textContent ?? "").length);

    const beforeBlocks = blocks.slice(Math.max(0, blockIndex - 4), blockIndex).map((b) => b.text).join("\n\n");
    const contentText = contentEl.textContent ?? "";
    const before = trimBefore(`${beforeBlocks}\n\n${contentText.slice(0, start)}`);

    const endIdx = endBlockEl ? Number(endBlockEl.getAttribute("data-md-block")) : blockIndex;
    const afterBlocks = blocks.slice(endIdx + 1, Math.min(blocks.length, endIdx + 5)).map((b) => b.text).join("\n\n");
    const after = trimAfter(`${contentText.slice(end)}\n\n${afterBlocks}`);

    const rect = viewportRect(range) ?? elementRect(contentEl);
    return {
      text,
      before,
      after,
      anchor: { kind: "md", heading: block.heading, block: block.index, start, end },
      chapterTitle: block.heading,
      rect,
    };
  }, [payload]);

  useEffect(() => {
    const syncSelection = () => {
      const sel = readCurrentSelection();
      emitSelection(sel ? sel.rect : null);
    };
    document.addEventListener("selectionchange", syncSelection);
    return () => document.removeEventListener("selectionchange", syncSelection);
  }, [readCurrentSelection, emitSelection]);

  /* Citation hover (`Control` + hover) & click-to-open handlers. */
  const cancelCardClose = useCallback(() => {
    if (closeCardTimerRef.current) {
      clearTimeout(closeCardTimerRef.current);
      closeCardTimerRef.current = null;
    }
  }, []);

  const scheduleCardClose = useCallback(() => {
    cancelCardClose();
    closeCardTimerRef.current = setTimeout(() => {
      if (!overCardRef.current && !hoveredBadgeRef.current) setActivePeek(null);
    }, 140);
  }, [cancelCardClose]);

  const handleCitationHover = useCallback(
    (citation: ResourceCitation, el: HTMLElement, ctrlKey: boolean, altKey: boolean) => {
      hoveredBadgeRef.current = { citation, el };
      cancelCardClose();
      if (ctrlKey && !altKey) {
        emitGlance(null);
        setActivePeek({ bookId, peek: { citation, rect: elementRect(el) } });
      }
    },
    [bookId, cancelCardClose, emitGlance],
  );

  const handleCitationLeave = useCallback(
    (citationNumber: number) => {
      if (hoveredBadgeRef.current?.citation.number === citationNumber) hoveredBadgeRef.current = null;
      scheduleCardClose();
    },
    [scheduleCardClose],
  );

  const openCitationSource = useCallback((citation: ResourceCitation) => {
    if (!citation.url) return;
    setActivePeek(null);
    window.open(citation.url, "_blank", "noopener,noreferrer");
  }, []);

  const openCitationSnapshot = useCallback(
    (citation: ResourceCitation) => {
      if (!citation.resourceId) return;
      setActivePeek(null);
      if (citation.resourceId === bookId && citation.anchor) {
        if (citation.anchor.kind === "md") scrollToBlock(citation.anchor.block);
        return;
      }
      navigateTo(citation.anchor ? bookHref(citation.resourceId, citation.anchor) : `/book/${citation.resourceId}`);
    },
    [bookId, navigateTo, scrollToBlock],
  );

  const handleCitationClick = useCallback(
    (citation: ResourceCitation) => {
      setActivePeek(null);
      if (citation.url) openCitationSource(citation);
      else if (citation.resourceId) openCitationSnapshot(citation);
    },
    [openCitationSource, openCitationSnapshot],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Control" && !event.altKey && hoveredBadgeRef.current) {
        const { citation, el } = hoveredBadgeRef.current;
        emitGlance(null);
        setActivePeek({ bookId, peek: { citation, rect: elementRect(el) } });
      } else if (event.key === "Escape") {
        setActivePeek(null);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Control" && !overCardRef.current && !hoveredBadgeRef.current) setActivePeek(null);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [bookId, emitGlance]);

  /* Shared hover glance listener (`Option`+hover, instant on `[data-glance-term]`, ⌘⇧G glanceMode, right-click). */
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !payload) return;
    return attachGlanceHover({
      surface: scroller,
      keyTarget: window,
      glanceMode: () => glanceMode,
      hasSelection: () => hasDocumentSelection(document),
      ignoreEvent: (e) => e.ctrlKey,
      onDottedMove: (target) => Boolean(target instanceof Element && target.closest("[data-glance-term]")),
      clearGlance: () => emitGlance(null),
      glanceAtPoint: (x, y, eventTarget, lastTerm) => {
        const element = eventTarget instanceof Element ? eventTarget : document.elementFromPoint(x, y);
        if (element?.closest("[data-citation-number], [data-citation-card]")) return null;
        const dotted = element?.closest<HTMLElement>("[data-glance-term]");
        if (dotted) {
          const term = dotted.getAttribute("data-glance-term")?.trim();
          if (!term) return null;
          if (term !== lastTerm) {
            const blockEl = dotted.closest<HTMLElement>("[data-md-block]");
            const sentence = sentenceAround(blockEl?.textContent ?? dotted.textContent ?? term, dotted.textContent ?? term);
            emitGlance({ term, sentence, rect: elementRect(dotted), cachedText: findCachedGlance(payload.glances, term) });
          }
          return term;
        }
        const hit = glanceAt(document, x, y);
        if (!hit || !scroller.contains(hit.range.commonAncestorContainer)) return null;
        const rect = viewportRect(hit.range);
        if (!rect) return null;
        if (hit.term !== lastTerm) {
          emitGlance({ term: hit.term, sentence: hit.sentence, rect, cachedText: findCachedGlance(payload.glances, hit.term) });
        }
        return hit.term;
      },
    });
  }, [payload, glanceMode, emitGlance]);

  /* Click on a drawn highlight opens `HighlightMenu` when no text is selected. */
  const handleArticleClick = useCallback(
    (event: ReactMouseEvent<HTMLElement>) => {
      if (selectedRange(document)) return;
      const target = event.target as Element | null;
      if (!target || target.closest("a, button, [data-citation-number]")) return;
      const blockEl = target.closest<HTMLElement>("[data-md-block]");
      if (!blockEl) return;
      const blockIndex = Number(blockEl.getAttribute("data-md-block"));
      const blockHighlights = highlightsByBlock.get(blockIndex);
      if (!blockHighlights?.length) return;
      const contentEl = blockEl.querySelector<HTMLElement>("[data-md-content]") ?? blockEl;

      const x = event.clientX;
      const y = event.clientY;
      for (const { highlight } of blockHighlights) {
        if (highlight.anchor.kind !== "md") continue;
        const range = rangeInBlock(contentEl, highlight.anchor.start, highlight.anchor.end);
        if (!range) continue;
        const rects = Array.from(range.getClientRects());
        const hit = rects.some((r) => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 2 && y <= r.bottom + 2);
        if (hit) {
          const box = unionBox(rects.map((r) => ({ left: r.left, top: r.top, width: r.width, height: r.height })));
          if (box) {
            emitHighlightClick(highlight.id, box);
            return;
          }
        }
      }
    },
    [highlightsByBlock, emitHighlightClick],
  );

  useImperativeHandle(
    ref,
    () => ({
      getSelection: readCurrentSelection,
      clearSelection() {
        document.getSelection()?.removeAllRanges();
        emitSelection(null);
      },
      async goTo(anchor: Anchor): Promise<boolean> {
        if (anchor.kind !== "md" || !payload) return false;
        return scrollToBlock(anchor.block);
      },
      async findPassage(anchor: Anchor, text: string): Promise<boolean> {
        const blocks = payload?.parsed.blocks;
        if (!blocks?.length) return false;
        if (anchor.kind === "md") {
          const direct = blocks[anchor.block];
          if (direct && (!text.trim() || samePassage(direct.text, text) || direct.text.toLowerCase().includes(text.trim().toLowerCase()))) {
            return scrollToBlock(direct.index);
          }
        }
        const clean = text.trim();
        if (!clean) return false;
        const match = blocks.find((b) => samePassage(b.text, clean) || b.text.toLowerCase().includes(clean.toLowerCase()));
        return match ? scrollToBlock(match.index) : false;
      },
      async goToEntry(entry: TocEntry): Promise<void> {
        if (entry.target.kind === "md") scrollToBlock(entry.target.block);
      },
      turnPage(direction: 1 | -1) {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        emitInteract();
        const step = Math.max(200, Math.round(scroller.clientHeight * (mode === "pages" ? 0.92 : 0.82)));
        scroller.scrollBy({ top: direction * step, behavior: "smooth" });
      },
      seek(fraction: number) {
        const scroller = scrollerRef.current;
        if (!scroller) return;
        const clamped = Math.min(1, Math.max(0, fraction));
        const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        scroller.scrollTop = clamped * maxScroll;
        reportScrollPosition(true);
      },
      showHighlight(highlight: Highlight, made = false) {
        if (highlight.anchor.kind !== "md") return;
        setHighlights((prev) => {
          const next = new Map(prev);
          next.set(highlight.id, { highlight, made });
          return next;
        });
      },
      removeHighlight(id: string) {
        setHighlights((prev) => {
          if (!prev.has(id)) return prev;
          const next = new Map(prev);
          next.delete(id);
          return next;
        });
      },
      peek(position: Position): Glimpse | null {
        const blocks = payload?.parsed.blocks;
        if (position.kind !== "md" || !blocks?.length) return null;
        const upto = blocks.slice(0, Math.min(blocks.length, position.block + 1)).map((b) => b.text).filter(Boolean).join("\n\n");
        if (!upto) return null;
        return { text: tailExcerpt(upto, 240), before: trimBefore(upto, 1200) };
      },
    }),
    [payload, mode, readCurrentSelection, scrollToBlock, reportScrollPosition, emitSelection, emitInteract],
  );

  const inlineEnv = useMemo<ReaderInlineEnv>(
    () => ({
      glanceTerms: payload?.glanceTerms ?? [],
      citationsByNumber,
      onCitationHover: handleCitationHover,
      onCitationLeave: handleCitationLeave,
      onCitationClick: handleCitationClick,
    }),
    [payload, citationsByNumber, handleCitationHover, handleCitationLeave, handleCitationClick],
  );

  const fontStyle = {
    fontFamily: font ? cssFamily(font) : undefined,
    fontSize: layout.size,
    lineHeight: layout.leading,
    maxWidth: layout.width,
    "--paragraph-gap": layout.gap + "em",
  } as CSSProperties;
  const meta = payload?.parsed.meta;
  const provenance = [meta?.author, meta?.publishedAt].filter((value) => value && value !== "unknown").join(" · ");

  return (
    <div
      ref={scrollerRef}
      data-markdown-reader
      onScroll={handleScroll}
      onWheel={emitInteract}
      onTouchMove={emitInteract}
      className="h-full w-full overflow-y-auto px-6 py-10 sm:px-12"
    >
      {payload ? (
        <InlineEnvContext value={inlineEnv}>
          <article
            ref={articleRef}
            style={fontStyle}
            onClick={handleArticleClick}
            className="mx-auto max-w-[68ch] font-reading text-reading text-prose"
          >
            {provenance || meta?.canonicalUrl ? (
              <header className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3 font-sans text-caption text-page-dim">
                {provenance ? <span>{provenance}</span> : <span />}
                {meta?.canonicalUrl ? (
                  <a
                    href={meta.canonicalUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 text-page-dim transition-colors hover:text-paper"
                  >
                    <ExternalLink aria-hidden className="size-3" />
                    Original source
                  </a>
                ) : null}
              </header>
            ) : null}

            {payload.parsed.blocks.map((block) =>
              payload.parsed.meta.author?.startsWith("Margo Course") &&
              block.kind === "blockquote" &&
              block.raw.startsWith("> Learner depth: ") ? null : (
                <MarkdownBlockItem
                  key={block.index}
                  block={block}
                  knownCitations={knownCitations}
                  rehypePlugins={rehypePlugins}
                  highlights={highlightsByBlock.get(block.index) ?? EMPTY_HIGHLIGHTS}
                  layoutTick={highlightsByBlock.has(block.index) ? layoutTick : 0}
                />
              ),
            )}
          </article>
        </InlineEnvContext>
      ) : null}

      {citationPeek ? (
        <CitationCard
          peek={citationPeek}
          onOpenSource={openCitationSource}
          onOpenSnapshot={openCitationSnapshot}
          onMouseEnter={() => {
            overCardRef.current = true;
            cancelCardClose();
          }}
          onMouseLeave={() => {
            overCardRef.current = false;
            scheduleCardClose();
          }}
        />
      ) : null}
    </div>
  );
}
