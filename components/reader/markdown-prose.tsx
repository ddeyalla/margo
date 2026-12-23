"use client";

import type { Element as HastElement } from "hast";
import {
  Children,
  Fragment,
  createContext,
  isValidElement,
  memo,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type JSX,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import clsx from "clsx";
import ReactMarkdown, { type Components, type ExtraProps, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { Diagram } from "@/components/chat/Diagram";
import { enhancers, needsEnhancers, type Enhancers } from "@/components/chat/markdownEnhancers";
import {
  findGlanceSpans,
  linkifyCitations,
  splitMarkdownBlocks,
  type MarkdownBlock,
  type ResourceCitation,
} from "@/lib/shared/markdown-resource";
import { citedNumber } from "@/lib/shared/quotes";
import type { Highlight } from "@/lib/shared/types";
import { mergeLineBoxes, type Box } from "./rects";
import type { SelectionRect } from "./types";

export const remarkPlugins: Options["remarkPlugins"] = [remarkGfm, [remarkMath, { singleDollarTextMath: false }]];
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
export function findCachedGlance(glances: Record<string, string>, term: string): string | null {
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

export const elementRect = (el: Element): SelectionRect => {
  const box = el.getBoundingClientRect();
  return { top: box.top, left: box.left, width: box.width, height: box.height };
};

/** Character offset of `(node, offset)` inside `root.textContent`. */
export function charOffsetIn(root: Node, targetNode: Node, targetOffset: number): number {
  const doc = root.ownerDocument ?? document;
  const range = doc.createRange();
  range.selectNodeContents(root);
  range.setEnd(targetNode, targetOffset);
  return range.toString().length;
}

/** Builds a DOM Range covering character offsets `[start, end]` inside `root`'s text nodes. */
export function rangeInBlock(root: HTMLElement, start: number, end: number): Range | null {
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

export interface ReaderInlineEnv {
  glanceTerms: readonly string[];
  citationsByNumber: ReadonlyMap<number, ResourceCitation>;
  onCitationHover(citation: ResourceCitation, el: HTMLElement, ctrlKey: boolean, altKey: boolean): void;
  onCitationLeave(citationNumber: number): void;
  onCitationClick(citation: ResourceCitation): void;
}

export const InlineEnvContext = createContext<ReaderInlineEnv>({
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
        onMouseEnter={(e: ReactMouseEvent<HTMLButtonElement>) => onCitationHover(citation, e.currentTarget, e.ctrlKey, e.altKey)}
        onMouseMove={(e: ReactMouseEvent<HTMLButtonElement>) => onCitationHover(citation, e.currentTarget, e.ctrlKey, e.altKey)}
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
export function useReaderPlugins(body: string) {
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
export const EMPTY_HIGHLIGHTS: readonly { highlight: Highlight; made: boolean }[] = [];

export const MarkdownBlockItem = memo(function MarkdownBlockItem({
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
