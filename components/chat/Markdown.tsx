import type { Element } from "hast";
import { createContext, memo, useContext, useEffect, useState, type ElementType, type JSX, type ReactNode } from "react";
import ReactMarkdown, { type Components, type ExtraProps, type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { citedNumber } from "@/lib/shared/quotes";
import { BOARD_FENCE } from "@/lib/shared/boards";
import { AnswerBoard, BoardChanges, BoardChangesWriting } from "./BoardChanges";
import { markdownBoxClass } from "./boxClass";
import { Diagram } from "./Diagram";
import { CitationLink } from "./Quotes";
import { settledStarts } from "./settled";
import { enhancers, needsEnhancers, type Enhancers } from "./markdownEnhancers";

type Tag = keyof JSX.IntrinsicElements;

/* Whether these blocks are the part of a streaming answer still being written. Marked in the DOM rather than by
   a different set of components, so a block keeps its node when it settles and doesn't fade in a second time. */
const Live = createContext<boolean | "seen">(false);

/* A block that was on screen before the renderer loaded carries `data-seen`. `.settle-fade > [data-seen]` in globals.css gives
   the top-level block no transition, so the `@starting-style` fade does not run for it. Nested elements get no inline style:
   it would also stop the hover transition of a link. */

/* The text of an answer that was stopped before it finished, or null. Its last fence may never have been closed. */
const Stopped = createContext<string | null>(null);

/** Whether the node reaches the end of a stopped answer whose last line is not a closing fence. */
const unclosed = (node: Element | undefined, stopped: string | null) => {
  if (stopped === null) return false;
  const text = stopped.trimEnd();
  const end = node?.position?.end.offset;
  return end !== undefined && end >= text.length && !/\n[ \t]*(`{3,}|~{3,})[ \t]*$/.test(text);
};

/** A Markdown element rendered as `tag` with fixed classes. The syntax-tree `node` prop never reaches the DOM. */
const styled = <T extends Tag>(tag: T, className: string, extra?: JSX.IntrinsicElements[T]) =>
  function Styled({ node, ...props }: JSX.IntrinsicElements[T] & ExtraProps) {
    void node;
    const live = useContext(Live);
    const Element = tag as ElementType;
    return <Element {...extra} {...props} data-live={live === true ? "" : undefined} data-seen={live === "seen" ? "" : undefined} className={className} />;
  };

const preClass =
  "my-2 overflow-x-auto rounded-md bg-ink/70 px-3 py-2.5 font-mono text-code text-fog [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-fog";
const StyledPre = styled("pre", preClass);

/** The source of a fenced block in `language`, which the highlighter leaves as one plain text node; null for any other block. */
const fenceSource = (node: Element | undefined, language: string): string | null => {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") return null;
  const classes = code.properties.className;
  if (!Array.isArray(classes) || !classes.some((name) => typeof name === "string" && name.toLowerCase() === `language-${language}`)) return null;
  return code.children.map((child) => (child.type === "text" ? child.value : "")).join("").replace(/\n$/, "");
};

/* A code block, or a diagram once its fence has closed: while the part being written is still arriving it stays
   code. The tutor's board changes are never shown as their JSON: they are a card, writing while they arrive. */
function Pre(props: JSX.IntrinsicElements["pre"] & ExtraProps) {
  const mode = useContext(Live);
  const live = mode === true;
  const stopped = useContext(Stopped);
  const changes = useContext(AnswerBoard);
  /* A card or a diagram has its own root. A block seen before the renderer came gets a wrapper marked `data-seen`, which the stylesheet leaves with no fade. */
  const card = (node: ReactNode) => (mode === "seen" ? <div data-seen="">{node}</div> : node);
  if (fenceSource(props.node, BOARD_FENCE) !== null) {
    if (live) return <BoardChangesWriting />;
    /* Only the last fence is the answer's changes; an earlier one, superseded, shows as nothing rather than a second card. */
    const at = props.node?.position?.start.offset;
    return changes && at !== undefined && at !== changes.fenceAt ? null : card(<BoardChanges />);
  }
  /* A diagram whose fence never closed stays code, even when the source parses. */
  const source = live || unclosed(props.node, stopped) ? null : fenceSource(props.node, "mermaid");
  return source === null ? <StyledPre {...props} /> : card(<Diagram source={source} codeClass={preClass} />);
}

const StyledLink = styled("a", "text-paper underline decoration-dim underline-offset-2 transition-colors hover:decoration-paper", {
  target: "_blank",
  rel: "noreferrer noopener",
});

/* A link to "#cite-N" is the tutor citing a passage the reader quoted; any other opens in the browser. */
function Link(props: JSX.IntrinsicElements["a"] & ExtraProps) {
  const number = citedNumber(props.href);
  return number === null ? <StyledLink {...props} /> : <CitationLink number={number}>{props.children}</CitationLink>;
}

/* Raw HTML in a reply stays text (no rehype-raw), and react-markdown drops unsafe link protocols. */
const components: Components = {
  p: styled("p", "my-2 first:mt-0 last:mb-0"),
  h1: styled("h3", "mb-1.5 mt-4 text-callout font-semibold text-paper first:mt-0"),
  h2: styled("h3", "mb-1.5 mt-4 text-body font-semibold text-paper first:mt-0"),
  h3: styled("h4", "mb-1 mt-3 text-body font-semibold text-paper first:mt-0"),
  h4: styled("h4", "mb-1 mt-3 text-body font-medium text-fog first:mt-0"),
  ul: styled("ul", "my-2 list-disc space-y-1 pl-4 marker:text-dim"),
  ol: styled("ol", "my-2 list-decimal space-y-1 pl-5 marker:text-dim"),
  li: styled("li", "pl-0.5"),
  strong: styled("strong", "font-semibold text-paper"),
  a: Link,
  blockquote: styled("blockquote", "my-2 border-l-2 border-line-strong pl-3 text-fog"),
  hr: styled("hr", "my-4 border-line"),
  pre: Pre,
  code: styled("code", "rounded-xs bg-tint px-1 py-px font-mono text-code text-paper"),
  table: styled("table", "my-2 block w-full overflow-x-auto border-collapse text-label"),
  th: styled("th", "border-b border-line-strong px-2 py-1.5 text-left font-medium text-fog"),
  td: styled("td", "border-b border-line px-2 py-1.5 align-top"),
};

/* Math only between double dollars, so prices in a reply ("$5 and $10") stay text. Code is highlighted only when its
   fence names a language; Mermaid is left for the diagram. */
const remarkPlugins: Options["remarkPlugins"] = [remarkGfm, [remarkMath, { singleDollarTextMath: false }]];
const plainRehype: Options["rehypePlugins"] = [];

/* The blocks alone, with no wrapper, so a streaming answer's two parts sit in one box and keep its spacing rules.
   Math and code colours load the first time a block needs them: the text shows plain first, then is upgraded. */
const Blocks = memo(function Blocks({ text }: { text: string }) {
  const needed = needsEnhancers(text);
  const [loaded, setLoaded] = useState<Enhancers | null>(() => (needed ? enhancers.current() : null));
  useEffect(() => {
    if (!needed || loaded) return;
    let current = true;
    void enhancers.load().then((next) => current && next && setLoaded(next));
    return () => {
      current = false;
    };
  }, [needed, loaded]);
  return (
    <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={needed && loaded ? loaded.rehypePlugins : plainRehype} components={components}>
      {text}
    </ReactMarkdown>
  );
});

const boxClass = markdownBoxClass;

/** An assistant reply or a note: plain body text, no bubble. Memoised so a streaming answer doesn't re-parse earlier messages. */
export const Markdown = memo(function Markdown({ text, partial = false }: { text: string; partial?: boolean }) {
  return (
    <div className={boxClass}>
      <Stopped value={partial ? text : null}>
        <Blocks text={text} />
      </Stopped>
    </div>
  );
});

/**
 * An answer still arriving. Each finished block group is parsed once, keyed by where it starts; only the part
 * being written is parsed again per update. The part being written is keyed by its own start, so when it
 * settles it keeps its nodes, and only blocks that arrive already finished fade in.
 */
export function StreamingMarkdown({ text, instant = false }: { text: string; instant?: boolean }) {
  const starts = [0, ...settledStarts(text)];
  /* With `instant`, the blocks there at mount are already on screen, so they do not fade in. */
  const [seenBefore] = useState(() => (instant ? text.length : 0));
  return (
    <div className={`${boxClass} settle-fade`}>
      {starts.map((start, i) => {
        const tail = i === starts.length - 1;
        return (
          <Live key={start} value={tail || (start < seenBefore ? "seen" : false)}>
            <Blocks text={text.slice(start, tail ? undefined : starts[i + 1])} />
          </Live>
        );
      })}
    </div>
  );
}
