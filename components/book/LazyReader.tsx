"use client";

import { useEffect, useEffectEvent, type ComponentType } from "react";
import type { EpubReader } from "@/components/reader/EpubReader";
import type { OpenFailure } from "@/components/reader/errors";
import type { ReaderProps } from "@/components/reader/types";
import { createLoader, useLoader, type Loader } from "@/components/ui/lazyLoad";

/* A book opens with one reader: the EPUB reader or the PDF reader. Each is its own chunk, so the page loads only
   the one it needs. The load starts when the page mounts. Until it ends, the reader area keeps its size and shows
   nothing. A failed load shows the same notice as a book that cannot be opened. */

export const epubLoader = createLoader(() => import("@/components/reader/EpubReader").then((m) => m.EpubReader));
export const pdfLoader = createLoader(() => import("@/components/reader/PdfReader").then((m) => m.PdfReader));

const LOAD_FAILED = (error: unknown): OpenFailure => ({
  message: "The reader could not load. Check your connection, then open the book again.",
  detail: error instanceof Error && error.message ? error.message : null,
});

export function lazyReader<P extends ReaderProps>(loader: Loader<ComponentType<P>>) {
  return function LazyReader(props: P) {
    const { value: Loaded, failed, error } = useLoader(loader);
    const report = useEffectEvent((cause: unknown) => props.onError(LOAD_FAILED(cause)));
    useEffect(() => {
      /* A new mount sees the last failure at first. Its own load resets it, so read the live state. */
      if (failed && loader.state().failed) report(error);
    }, [failed, error]);
    /* The area is already sized by its parent, so a bare placeholder shifts nothing. */
    return Loaded ? <Loaded {...props} /> : <div aria-hidden className="h-full w-full" />;
  };
}

export const LazyEpubReader = lazyReader<React.ComponentProps<typeof EpubReader>>(epubLoader);
export const LazyPdfReader = lazyReader<ReaderProps>(pdfLoader);
