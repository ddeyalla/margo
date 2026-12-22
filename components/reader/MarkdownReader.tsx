"use client";

import type { Element as HastElement } from "hast";
import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  memo,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ExternalLink } from "lucide-react";
import ReactMarkdown, { type Components, type ExtraProps, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { CitationCard, type CitationPeek } from "@/components/book/CitationCard";
import type { GlanceAsk } from "@/components/book/GlanceCard";
import { Diagram } from "@/components/chat/Diagram";
import { enhancers, needsEnhancers, type Enhancers } from "@/components/chat/markdownEnhancers";
import { bookHref } from "@/components/search/arrival";
import { useStableCallback } from "@/components/ui/store";
import { normalizeText, trimAfter, trimBefore } from "@/lib/shared/context";
import {
  findGlanceSpans,
  linkifyCitations,
  splitMarkdownBlocks,
  type MarkdownBlock,
  type ParsedMarkdownResource,
  type ResourceCitation,
} from "@/lib/shared/markdown-resource";
import { citedNumber, samePassage } from "@/lib/shared/quotes";
import { countWords, minutesLeft } from "@/lib/shared/reading-time";
import { tailExcerpt } from "@/lib/shared/resume";
import type { Anchor, Highlight, Position, ReadingFont, SelectionContext } from "@/lib/shared/types";
import { selectedRange, viewportRect } from "./dom";
import { openFailure } from "./errors";
import { defaults } from "./profile";
import { cssFamily } from "./fonts";
import { glanceAt, sentenceAround } from "./glance";
import { mergeLineBoxes, unionBox, type Box } from "./rects";
import type { Glimpse, ReaderPlace, ReaderProps, SelectionRect, TocEntry } from "./types";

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

const remarkPlugins: Options["remarkPlugins"] = [remarkGfm, [remarkMath, { singleDollarTextMath: false }]];
const plainRehype: Options["rehypePlugins"] = [];

const preClass =
  "my-4 overflow-x-auto rounded-md bg-ink/70 px-3.5 py-3 font-mono text-code text-fog [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-fog";

const fenceSource = (node: HastElement | undefined, language: string): string | null => {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") return null;
  const classes = code.properties.className;
  if (!Array.isArray(classes) || !classes.some((name) => typeof name === "string" && name.toLowerCase() === `language-${language}`)) {
    return null;
  }
  return code.children
    .map((child) => (child.type === "text" ? child.value : ""))
    .join("")
    .replace(/\n$/, "");
};

const NON_GLANCE_TAGS = new Set(["code", "pre", "a", "button", "script", "style", "svg", "math"]);

/** Wraps pre-generated Glance terms inside prose children with a subtle dotted underline. */
function decorateGlanceNodes(children: ReactNode, terms: readonly string[]): ReactNode {
  if (!terms.length) return children;
  return Children.map(children, (child, index) => {
    if (typeof child === "string") {
      const spans = findGlanceSpans(child, terms);
      if (!spans.length) return child;
      const pieces: ReactNode[] = [];
      let cursor = 0;
      for (const span of spans) {
        if (span.start > cursor) pieces.push(child.slice(cursor, span.start));
        pieces.push(
          <span
            key={`g-${index}-${span.start}`}
            data-glance-term={span.term}
            className="underline decoration-dotted decoration-line-strong underline-offset-4"
          >
            {child.slice(span.start, span.end)}
          </span>,
        );
        cursor = span.end;
      }
      if (cursor < child.length) pieces.push(child.slice(cursor));
      return <Fragment key={`gf-${index}`}>{pieces}</Fragment>;
    }
    if (isValidElement(child)) {
      const element = child as ReactElement<{ children?: ReactNode; "data-glance-term"?: string; "data-citation-number"?: number }>;
      if (
        (typeof element.type === "string" && NON_GLANCE_TAGS.has(element.type)) ||
        element.props["data-glance-term"] !== undefined ||
        element.props["data-citation-number"] !== undefined
      ) {
        return child;
      }
      if (element.props.children !== undefined) {
        return {
          ...element,
          props: {
            ...element.props,
            children: decorateGlanceNodes(element.props.children, terms),
          },
        };
      }
    }
    return child;
  });
}

/** Resolves a pre-generated glance string from `data/glances/<bookId>.json` when unambiguous. */
function findCachedGlance(glances: Record<string, string>, term: string): string | null {
  const key = term.trim().toLowerCase();
  if (!key) return null;
  if (typeof glances[key] === "string" && glances[key].trim()) return glances[key];
  const prefix = `${key}\t`;
  const matches: string[] = [];
  for (const [entryKey, value] of Object.entries(glances)) {
    if (entryKey.startsWith(prefix) && value.trim()) matches.push(value);
  }
  return matches.length === 1 ? matches[0]! : null;
}

const elementRect = (el: Element): SelectionRect => {
  const box = el.getBoundingClientRect();
  return { top: box.top, left: box.left, width: box.width, height: box.height };
};

/** Character offset of `(node, offset)` inside `root.textContent`. */
function charOffsetIn(root: Node, targetNode: Node, targetOffset: number): number {
  const doc = root.ownerDocument ?? document;
  const range = doc.createRange();
  range.selectNodeContents(root);
  range.setEnd(targetNode, targetOffset);
  return range.toString().length;
}

/** Builds a DOM Range covering character offsets `[start, end]` inside `root`'s text nodes. */
function rangeInBlock(root: HTMLElement, start: number, end: number): Range | null {
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let at = 0;
  let startPos: { node: Text; offset: number } | null = null;
  let endPos: { node: Text; offset: number } | null = null;
  let lastText: Text | null = null;

  for (let current = walker.nextNode() as Text | null; current; current = walker.nextNode() as Text | null) {
    const len = current.data.length;
    lastText = current;
    if (!startPos && start <= at + len) {
      startPos = { node: current, offset: Math.max(0, start - at) };
    }
    if (startPos && end <= at + len) {
      endPos = { node: current, offset: Math.max(0, end - at) };
      break;
    }
    at += len;
  }

  if (!startPos && lastText) startPos = { node: lastText, offset: lastText.data.length };
  if (!endPos && lastText) endPos = { node: lastText, offset: lastText.data.length };
  if (!startPos || !endPos) return null;

  const range = doc.createRange();
  range.setStart(startPos.node, startPos.offset);
  range.setEnd(endPos.node, endPos.offset);
  return range;
}

interface ReaderInlineEnv {
  glanceTerms: readonly string[];
  citationsByNumber: ReadonlyMap<number, ResourceCitation>;
  onCitationHover(citation: ResourceCitation, el: HTMLElement, ctrlKey: boolean, altKey: boolean): void;
  onCitationLeave(citationNumber: number): void;
  onCitationClick(citation: ResourceCitation): void;
}

const InlineEnvContext = createContext<ReaderInlineEnv>({
  glanceTerms: [],
  citationsByNumber: new Map(),
  onCitationHover: () => undefined,
  onCitationLeave: () => undefined,
  onCitationClick: () => undefined,
});

const proseComponent = <T extends keyof JSX.IntrinsicElements>(tag: T, className: string) =>
  function ProseTag({ node, children, ...props }: JSX.IntrinsicElements[T] & ExtraProps) {
    void node;
    const { glanceTerms } = useContext(InlineEnvContext);
    const Tag = tag as ElementType;
    return (
      <Tag {...props} className={className}>
        {decorateGlanceNodes(children, glanceTerms)}
      </Tag>
    );
  };

const plainComponent = <T extends keyof JSX.IntrinsicElements>(tag: T, className: string) =>
  function PlainTag({ node, ...props }: JSX.IntrinsicElements[T] & ExtraProps) {
    void node;
    const Tag = tag as ElementType;
    return <Tag {...props} className={className} />;
  };

function BlockPre({ node, ...props }: JSX.IntrinsicElements["pre"] & ExtraProps) {
  const mermaid = fenceSource(node, "mermaid");
  if (mermaid !== null) return <Diagram source={mermaid} codeClass={preClass} />;
  return <pre {...props} className={preClass} />;
}

function BlockLink({ node, href, children, ...props }: JSX.IntrinsicElements["a"] & ExtraProps) {
  void node;
  const { citationsByNumber, onCitationHover, onCitationLeave, onCitationClick } = useContext(InlineEnvContext);
  const num = citedNumber(href);
  const citation = num !== null ? citationsByNumber.get(num) : undefined;
  if (num !== null && citation) {
    return (
      <button
        type="button"
        data-citation-number={num}
        aria-label={`Citation ${num}: ${citation.title}`}
        onMouseEnter={(e: ReactMouseEvent<HTMLButtonElement>) =>
          onCitationHover(citation, e.currentTarget, e.ctrlKey, e.altKey)
        }
        onMouseMove={(e: ReactMouseEvent<HTMLButtonElement>) =>
          onCitationHover(citation, e.currentTarget, e.ctrlKey, e.altKey)
        }
        onMouseLeave={() => onCitationLeave(num)}
        onClick={(e: ReactMouseEvent<HTMLButtonElement>) => {
          e.preventDefault();
          e.stopPropagation();
          onCitationClick(citation);
        }}
        className="mx-0.5 inline-flex translate-y-[-1px] cursor-pointer items-center rounded-xs bg-tint-strong px-1.5 py-0.5 font-mono text-[11px] leading-none font-medium text-fog transition-colors hover:bg-panel-hover hover:text-paper focus-visible:outline-2 focus-visible:outline-accent"
      >
        [{children}]
      </button>
    );
  }
  return (
    <a
      {...props}
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="text-paper underline decoration-page-dim underline-offset-3 transition-colors hover:decoration-paper"
    >
      {children}
    </a>
  );
}

/* Module-level component map so React never unmounts prose or citation badges across re-renders. */
const BLOCK_COMPONENTS: Components = {
  p: proseComponent("p", "my-3.5 first:mt-0 last:mb-0 leading-[1.75]"),
  h1: plainComponent("h1", "mb-3 mt-8 font-sans text-display font-bold text-paper first:mt-0"),
  h2: plainComponent("h2", "mb-2.5 mt-7 font-sans text-headline font-semibold text-paper first:mt-0"),
  h3: plainComponent("h3", "mb-2 mt-6 font-sans text-title font-semibold text-paper first:mt-0"),
  h4: plainComponent("h4", "mb-1.5 mt-5 font-sans text-callout font-semibold text-paper first:mt-0"),
  ul: plainComponent("ul", "my-3.5 list-disc space-y-1.5 pl-6 marker:text-page-dim"),
  ol: plainComponent("ol", "my-3.5 list-decimal space-y-1.5 pl-6 marker:text-page-dim"),
  li: proseComponent("li", "pl-0.5 leading-[1.7]"),
  blockquote: proseComponent("blockquote", "my-4 border-l-2 border-line-strong pl-4 italic text-prose/90"),
  strong: plainComponent("strong", "font-semibold text-paper"),
  hr: plainComponent("hr", "my-6 border-line"),
  code: plainComponent("code", "rounded-xs bg-tint px-1.5 py-0.5 font-mono text-code text-paper"),
  table: plainComponent("table", "my-4 block w-full overflow-x-auto border-collapse font-sans text-body"),
  th: plainComponent("th", "border-b border-line-strong px-3 py-2 text-left font-semibold text-paper"),
  td: proseComponent("td", "border-b border-line px-3 py-2 align-top"),
  pre: BlockPre,
  a: BlockLink,
};

/** Upgrade math and syntax highlighting lazily when the text uses them. */
function useReaderPlugins(body: string) {
  const [loaded, setLoaded] = useState<Enhancers | null>(() => enhancers.current());
  const needed = needsEnhancers(body);
  useEffect(() => {
    if (!needed || loaded) return;
    let active = true;
    void enhancers.load().then((next) => {
      if (active && next) setLoaded(next);
    });
    return () => {
      active = false;
    };
  }, [needed, loaded]);
  return needed && loaded ? loaded.rehypePlugins : plainRehype;
}

// Keep draft references readable without opening links or loading remote content.
const DRAFT_COMPONENTS: Components = {
  ...BLOCK_COMPONENTS,
  a: ({ children }) => <>{children}</>,
  img: ({ alt }) => <>{alt}</>,
  pre: plainComponent("pre", preClass),
};

/** Draft block positions are for the handoff to the published reader only. */
export const DraftProse = memo(function DraftProse({ body, firstBlock }: { body: string; firstBlock: number }) {
  const { blocks } = useMemo(() => splitMarkdownBlocks(body), [body]);
  const plugins = useReaderPlugins(body);
  return blocks.map((block) => (
    <div key={block.index} data-draft-block={firstBlock + block.index} className="my-3.5">
      <ReactMarkdown skipHtml remarkPlugins={remarkPlugins} rehypePlugins={plugins} components={DRAFT_COMPONENTS}>
        {block.raw}
      </ReactMarkdown>
    </div>
  ));
});

interface BlockHighlightBox {
  id: string;
  made: boolean;
  boxes: Box[];
}

const EMPTY_BOXES: readonly BlockHighlightBox[] = [];
const EMPTY_HIGHLIGHTS: readonly { highlight: Highlight; made: boolean }[] = [];

const MarkdownBlockItem = memo(function MarkdownBlockItem({
  block,
  knownCitations,
  rehypePlugins,
  highlights,
  layoutTick,
}: {
  block: MarkdownBlock;
  knownCitations: ReadonlySet<number>;
  rehypePlugins: Options["rehypePlugins"];
  highlights: readonly { highlight: Highlight; made: boolean }[];
  layoutTick: number;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<readonly BlockHighlightBox[]>(EMPTY_BOXES);

  const source = useMemo(() => linkifyCitations(block.raw, knownCitations), [block.raw, knownCitations]);

  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el || !highlights.length) return;
    const base = el.getBoundingClientRect();
    const next: BlockHighlightBox[] = [];
    for (const { highlight, made } of highlights) {
      if (highlight.anchor.kind !== "md") continue;
      const range = rangeInBlock(el, highlight.anchor.start, highlight.anchor.end);
      const boxes = range
        ? mergeLineBoxes(
            Array.from(range.getClientRects()).map((r) => ({
              left: r.left - base.left,
              top: r.top - base.top,
              width: r.width,
              height: r.height,
            })),
          )
        : [];
      next.push({ id: highlight.id, made, boxes });
    }
    setMeasured(next);
  }, [highlights, layoutTick, source, rehypePlugins]);

  const painted = highlights.length > 0 ? measured : EMPTY_BOXES;

  return (
    <div data-md-block={block.index} data-md-heading={block.heading ?? undefined} className="relative">
      {painted.length > 0 ? (
        <div aria-hidden data-block-highlights className="pointer-events-none absolute inset-0">
          {painted.map((item) =>
            item.boxes.length > 0 ? (
              item.boxes.map((box, idx) => (
                <span
                  key={`${item.id}-${idx}`}
                  data-highlight-id={item.id}
                  style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
                  className={clsx(
                    "absolute rounded-[3px] bg-highlight transition-opacity",
                    item.made && "ring-1 ring-highlight-strong/50",
                  )}
                />
              ))
            ) : (
              <span key={item.id} data-highlight-id={item.id} className="hidden" />
            ),
          )}
        </div>
      ) : null}
      <div ref={contentRef} data-md-content>
        <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={BLOCK_COMPONENTS}>
          {source}
        </ReactMarkdown>
      </div>
    </div>
  );
});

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

  const [loadedResource, setLoadedResource] = useState<{ bookId: string; data: ClientResourcePayload } | null>(null);
  const payload = loadedResource?.bookId === bookId ? loadedResource.data : null;

  const rehypePlugins = useReaderPlugins(payload?.parsed.body ?? "");
  const [highlights, setHighlights] = useState<Map<string, { highlight: Highlight; made: boolean }>>(() => new Map());
  const [layoutTick, setLayoutTick] = useState(0);
  const [activePeek, setActivePeek] = useState<{ bookId: string; peek: CitationPeek } | null>(null);
  const citationPeek = activePeek?.bookId === bookId ? activePeek.peek : null;

  const hoveredBadgeRef = useRef<{ citation: ResourceCitation; el: HTMLElement } | null>(null);
  const overCardRef = useRef(false);
  const closeCardTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restoredForBookRef = useRef<string | null>(null);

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

  useEffect(() => {
    if (!payload) return;
    emitReady({
      title: payload.parsed.meta.title,
      author: payload.parsed.meta.author,
      toc,
    });
  }, [payload, toc, emitReady]);

  /* Re-measure highlight boxes when the pane resizes or font changes. */
  useEffect(() => {
    const article = articleRef.current;
    if (!article || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setLayoutTick((n) => n + 1));
    observer.observe(article);
    return () => observer.disconnect();
  }, [payload, font, layout]);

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
      for (const entry of toc) {
        if (entry.target.kind === "md" && entry.target.block <= blockIndex) activeToc = entry;
      }
      let nextChapterBlock = blocks.length;
      if (activeToc && activeToc.target.kind === "md") {
        const idx = toc.indexOf(activeToc);
        const nextEntry = idx >= 0 ? toc[idx + 1] : undefined;
        if (nextEntry && nextEntry.target.kind === "md") nextChapterBlock = nextEntry.target.block;
      }
      const startBlock = activeToc && activeToc.target.kind === "md" ? activeToc.target.block : 0;
      const chapterBlocks = blocks.slice(startBlock, nextChapterBlock);
      const totalWords = chapterBlocks.reduce((sum, b) => sum + countWords(b.text), 0);
      const remainingWords = blocks
        .slice(Math.max(startBlock, blockIndex), nextChapterBlock)
        .reduce((sum, b) => sum + countWords(b.text), 0);
      const fractionLeft = totalWords > 0 ? remainingWords / totalWords : 0;

      return {
        chapter: activeToc,
        page: null,
        pagesLeftInChapter: null,
        minutesLeftInChapter: totalWords > 0 ? minutesLeft(totalWords, fractionLeft) : null,
      };
    },
    [payload, toc],
  );

  const reportScrollPosition = useCallback(() => {
    const scroller = scrollerRef.current;
    const blocks = payload?.parsed.blocks;
    if (!scroller || !blocks?.length) return;

    const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    const fraction = maxScroll > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / maxScroll)) : 0;
    const scrollerTop = scroller.getBoundingClientRect().top;
    const readingLine = scrollerTop + Math.min(96, scroller.clientHeight * 0.2);

    let chosenIndex = 0;
    const nodes = scroller.querySelectorAll<HTMLElement>("[data-md-block]");
    for (const node of nodes) {
      const idx = Number(node.getAttribute("data-md-block"));
      if (!Number.isInteger(idx)) continue;
      const box = node.getBoundingClientRect();
      if (box.bottom >= readingLine) {
        chosenIndex = idx;
        break;
      }
      chosenIndex = idx;
    }

    const chosen = blocks[chosenIndex] ?? blocks[0]!;
    const position: Position = {
      kind: "md",
      block: chosen.index,
      offset: 0,
      fraction,
    };
    emitPosition(position, computePlace(chosen.index));
  }, [payload, computePlace, emitPosition]);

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
      emitPosition(
        { kind: "md", block: block.index, offset: 0, fraction },
        computePlace(block.index),
      );
      return true;
    },
    [payload, computePlace, emitPosition],
  );

  /* Restore initial position once blocks render, then emit the initial place so `?at=` arrival jumps run cleanly. */
  useLayoutEffect(() => {
    if (!payload || restoredForBookRef.current === bookId) return;
    restoredForBookRef.current = bookId;
    if (initialPosition?.kind === "md") {
      if (!scrollToBlock(initialPosition.block)) {
        const scroller = scrollerRef.current;
        if (scroller && initialPosition.fraction > 0) {
          scroller.scrollTop = initialPosition.fraction * Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        }
        reportScrollPosition();
      }
    } else {
      reportScrollPosition();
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
      range.startContainer.nodeType === Node.ELEMENT_NODE
        ? (range.startContainer as Element)
        : range.startContainer.parentElement
    )?.closest<HTMLElement>("[data-md-block]");
    const endBlockEl = (
      range.endContainer.nodeType === Node.ELEMENT_NODE
        ? (range.endContainer as Element)
        : range.endContainer.parentElement
    )?.closest<HTMLElement>("[data-md-block]");

    const blockEl = startBlockEl ?? endBlockEl;
    if (!blockEl) return null;
    const contentEl = blockEl.querySelector<HTMLElement>("[data-md-content]") ?? blockEl;
    const blockIndex = Number(blockEl.getAttribute("data-md-block"));
    const block = blocks[blockIndex];
    if (!block) return null;

    const text = normalizeText(range.toString());
    if (!text) return null;

    const start = contentEl.contains(range.startContainer)
      ? charOffsetIn(contentEl, range.startContainer, range.startOffset)
      : 0;
    const end =
      startBlockEl === endBlockEl && contentEl.contains(range.endContainer)
        ? Math.max(start, charOffsetIn(contentEl, range.endContainer, range.endOffset))
        : Math.max(start, (contentEl.textContent ?? "").length);

    const beforeBlocks = blocks
      .slice(Math.max(0, blockIndex - 4), blockIndex)
      .map((b) => b.text)
      .join("\n\n");
    const contentText = contentEl.textContent ?? "";
    const before = trimBefore(`${beforeBlocks}\n\n${contentText.slice(0, start)}`);

    const endIdx = endBlockEl ? Number(endBlockEl.getAttribute("data-md-block")) : blockIndex;
    const afterBlocks = blocks
      .slice(endIdx + 1, Math.min(blocks.length, endIdx + 5))
      .map((b) => b.text)
      .join("\n\n");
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
      if (!overCardRef.current && !hoveredBadgeRef.current) {
        setActivePeek(null);
      }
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
      if (hoveredBadgeRef.current?.citation.number === citationNumber) {
        hoveredBadgeRef.current = null;
      }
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
      if (citation.url) {
        openCitationSource(citation);
        return;
      }
      if (citation.resourceId) {
        openCitationSnapshot(citation);
      }
    },
    [openCitationSource, openCitationSnapshot],
  );

  /* Pressing `Control` while already hovering a citation badge opens CitationCard immediately; `Escape` closes it. */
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
      if (event.key === "Control" && !overCardRef.current && !hoveredBadgeRef.current) {
        setActivePeek(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [bookId, emitGlance]);

  /* Hover Glance (`Option` / `Alt` + hover, instant on `[data-glance-term]`, ⌘⇧G glanceMode, and right-click). */
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || !payload) return;
    let disposed = false;
    let dwell: ReturnType<typeof setTimeout> | undefined;
    let glanced: string | null = null;
    let pointer: { x: number; y: number; target: EventTarget | null } | null = null;

    const triggerDottedElement = (el: HTMLElement): boolean => {
      const term = el.getAttribute("data-glance-term")?.trim();
      if (!term) return false;
      const blockEl = el.closest<HTMLElement>("[data-md-block]");
      const sentence = sentenceAround(blockEl?.textContent ?? el.textContent ?? term, el.textContent ?? term);
      const rect = elementRect(el);
      const cachedText = findCachedGlance(payload.glances, term);
      if (term !== glanced) {
        emitGlance({ term, sentence, rect, cachedText });
        glanced = term;
      }
      return true;
    };

    const glanceHere = (x: number, y: number, eventTarget: EventTarget | null): boolean => {
      const element = eventTarget instanceof Element ? eventTarget : document.elementFromPoint(x, y);
      if (element?.closest("[data-citation-number], [data-citation-card]")) return false;
      const dotted = element?.closest<HTMLElement>("[data-glance-term]");
      if (dotted) return triggerDottedElement(dotted);

      const hit = glanceAt(document, x, y);
      if (!hit || !scroller.contains(hit.range.commonAncestorContainer)) return false;
      const rect = viewportRect(hit.range);
      if (!rect) return false;
      const cachedText = findCachedGlance(payload.glances, hit.term);
      if (hit.term !== glanced) {
        emitGlance({ term: hit.term, sentence: hit.sentence, rect, cachedText });
        glanced = hit.term;
      }
      return true;
    };

    const onMouseMove = (e: MouseEvent) => {
      clearTimeout(dwell);
      pointer = { x: e.clientX, y: e.clientY, target: e.target };
      if (e.ctrlKey) return;
      const dotted = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-glance-term]") : null;
      if (e.altKey) {
        if (dotted) {
          triggerDottedElement(dotted);
        } else {
          const { clientX, clientY, target } = e;
          dwell = setTimeout(() => !disposed && glanceHere(clientX, clientY, target), 120);
        }
      } else if (glanceMode) {
        const { clientX, clientY, target } = e;
        dwell = setTimeout(() => !disposed && glanceHere(clientX, clientY, target), dotted ? 180 : 400);
      }
    };

    const onMouseLeave = () => {
      clearTimeout(dwell);
      pointer = null;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Alt" && !e.ctrlKey && !e.repeat && pointer) {
        glanceHere(pointer.x, pointer.y, pointer.target);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== "Alt" || glanceMode) return;
      clearTimeout(dwell);
      glanced = null;
      emitGlance(null);
    };

    const onContextMenu = (e: MouseEvent) => {
      if (selectedRange(document)) return;
      if (glanceHere(e.clientX, e.clientY, e.target)) e.preventDefault();
    };

    const onPointerDown = () => {
      if (!glanced) return;
      glanced = null;
      emitGlance(null);
    };

    scroller.addEventListener("mousemove", onMouseMove);
    scroller.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    scroller.addEventListener("contextmenu", onContextMenu);
    scroller.addEventListener("pointerdown", onPointerDown);
    return () => {
      disposed = true;
      clearTimeout(dwell);
      scroller.removeEventListener("mousemove", onMouseMove);
      scroller.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      scroller.removeEventListener("contextmenu", onContextMenu);
      scroller.removeEventListener("pointerdown", onPointerDown);
    };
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
        reportScrollPosition();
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
        const upto = blocks
          .slice(0, Math.min(blocks.length, position.block + 1))
          .map((b) => b.text)
          .filter(Boolean)
          .join("\n\n");
        if (!upto) return null;
        return {
          text: tailExcerpt(upto, 240),
          before: trimBefore(upto, 1200),
        };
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
    fontSize: layout.size, lineHeight: layout.leading, maxWidth: layout.width,
    "--paragraph-gap": layout.gap + "em",
  } as CSSProperties;
  const meta = payload?.parsed.meta;
  const provenance = [meta?.author, meta?.publishedAt].filter(value => value && value !== "unknown").join(" · ");

  return (
    <div
      ref={scrollerRef}
      data-markdown-reader
      onScroll={() => {
        setActivePeek(null);
        reportScrollPosition();
      }}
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
              // Hide old compiler instructions without renumbering saved anchors.
              payload.parsed.meta.author?.startsWith("Margo Course") && block.kind === "blockquote" &&
              block.raw.startsWith("> Learner depth: ") ? null : (
              <MarkdownBlockItem
                key={block.index}
                block={block}
                knownCitations={knownCitations}
                rehypePlugins={rehypePlugins}
                highlights={highlightsByBlock.get(block.index) ?? EMPTY_HIGHLIGHTS}
                layoutTick={layoutTick}
              />
            ))}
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
