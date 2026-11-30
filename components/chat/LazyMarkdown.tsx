"use client";

import { memo, useState } from "react";
import { markdownBoxClass } from "./boxClass";
import { createLoader, useLoader } from "@/components/ui/lazyLoad";

/* The Markdown renderer pulls in the whole remark stack. This wrapper keeps it out of a page's first load.
   While the code loads, new text shows as plain text in the same box. When the code arrives, the box stays and
   the text gets its markup, so the page does not jump. Call `preloadMarkdown` early, so the code is
   normally there before the first message. */

type Renderer = typeof import("./Markdown");

const loader = createLoader<Renderer>(() => import("./Markdown"));
/* No load starts on mount: the page calls `preloadMarkdown` early, and plain text shows until then. */
const useRendererState = () => useLoader(loader, false);

/** Starts loading the renderer. It is safe to call many times. A failed load is tried again at the next call. */
export const preloadMarkdown = () => loader.preload();

/** Whether the renderer is loaded. Use it to react when the text changes height. */
export const useMarkdownLoaded = () => useRendererState().value !== null;

/** Whether the last load of the renderer failed. Call `preloadMarkdown` to try again. */
export const useMarkdownFailed = () => useRendererState().failed;

/* The plain text keeps the line breaks the source has. */
const plainClass = `${markdownBoxClass} whitespace-pre-wrap`;

/**
 * The Markdown component, loaded on demand. Its fallback is the same text, unformatted.
 * `hold` is for text that is there at first render, such as a saved chat: raw source must not flash, so the
 * fallback keeps its size but stays hidden until the renderer arrives. If the load fails, the plain text shows.
 */
export const LazyMarkdown = memo(function LazyMarkdown({ text, partial = false, hold = false }: { text: string; partial?: boolean; hold?: boolean }) {
  const { value, failed } = useRendererState();
  if (value) return <value.Markdown text={text} partial={partial} />;
  return <div className={hold && !failed ? `${plainClass} invisible` : plainClass}>{text}</div>;
});

/** The StreamingMarkdown component, loaded on demand. Its fallback is the same text, unformatted. */
export function LazyStreamingMarkdown({ text }: { text: string }) {
  const { value } = useRendererState();
  /* When the renderer arrives late, the text on screen is not new. It must not fade in a second time. */
  const [lateSwap] = useState(value === null);
  if (value) return <value.StreamingMarkdown text={text} instant={lateSwap} />;
  return <div className={plainClass}>{text}</div>;
}
