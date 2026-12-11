"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, type ComponentType } from "react";
import type { EpubReader } from "@/components/reader/EpubReader";
import type { MarkdownReader } from "@/components/reader/MarkdownReader";
import type { OpenFailure } from "@/components/reader/errors";
import type { ReaderProps } from "@/components/reader/types";
import { createLoader, useLoader, type Loader } from "@/components/ui/lazyLoad";

/* A book opens with one reader: the EPUB reader or the PDF reader. Each is its own chunk, so the page loads only
   the one it needs. The load starts when the page mounts. Until it ends, the reader area keeps its size and shows
   nothing. A failed load shows the same notice as a book that cannot be opened. */

export const epubLoader = createLoader(() => import("@/components/reader/EpubReader").then((m) => m.EpubReader));
export const pdfLoader = createLoader(() => import("@/components/reader/PdfReader").then((m) => m.PdfReader));
export const mdLoader = createLoader(() => import("@/components/reader/MarkdownReader").then((m) => m.MarkdownReader));

const LOAD_FAILED = (error: unknown): OpenFailure => ({
  message: "The reader could not load. Check your connection, then open the book again.",
  detail: error instanceof Error && error.message ? error.message : null,
});

/** What the lazy reader adds to the props of the reader. */
export interface LazyReaderProps {
  /** The reader code arrived after the first render, and the reader is mounted with its handle set. A ref alone does not tell the page: setting a ref renders nothing. */
  onAttach?(): void;
}

export function lazyReader<P extends ReaderProps>(loader: Loader<ComponentType<P>>) {
  return function LazyReader({ onAttach, ...props }: P & LazyReaderProps) {
    const { value: Loaded, failed, error } = useLoader(loader);
    /* The page's effects ran when the placeholder was on screen, with no handle to draw on. Say when the real reader is there.
       A reader that was there at the first render needs no word: the page's own effects see it. */
    const loadedAtMount = useRef(Loaded !== null);
    useLayoutEffect(() => {
      if (Loaded && !loadedAtMount.current) onAttach?.();
    }, [Loaded, onAttach]);
    const report = useEffectEvent((cause: unknown) => props.onError(LOAD_FAILED(cause)));
    useEffect(() => {
      /* A new mount sees the last failure at first. Its own load resets it, so read the live state. */
      if (failed && loader.state().failed) report(error);
    }, [failed, error]);
    /* The area is already sized by its parent, so a bare placeholder shifts nothing. */
    return Loaded ? <Loaded {...(props as unknown as P)} /> : <div aria-hidden className="h-full w-full" />;
  };
}

export const LazyEpubReader = lazyReader<React.ComponentProps<typeof EpubReader>>(epubLoader);
export const LazyPdfReader = lazyReader<ReaderProps>(pdfLoader);
export const LazyMarkdownReader = lazyReader<React.ComponentProps<typeof MarkdownReader>>(mdLoader);
