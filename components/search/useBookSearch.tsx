"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { ReaderHandle } from "@/components/reader/types";
import type { Anchor, BookFormat, BookId } from "@/lib/shared/types";
import { bookHref, takeArrival } from "./arrival";
import { prefetchSearch, SearchDialog } from "@/components/book/lazyPanels";

/**
 * The library search on a book's page. A result in this book jumps there; one in another book opens that book
 * at the place. `placed` is told of the reader's places; the first one, which is the book showing its saved
 * place, is when a page opened by such a result jumps to it, so the saved place doesn't land over the jump.
 */
export function useBookSearch(
  book: { id: BookId; format: BookFormat },
  /** Gives false when the book is not ready to move yet. */
  navigate: (move: (reader: ReaderHandle) => unknown) => boolean | void,
): { open(): void; placed(): void; dialog: ReactNode } {
  const router = useRouter();
  const [searching, setSearching] = useState(false);
  const open = useCallback(() => setSearching(true), []);
  /* ⌘K is two keys. The code loads while the second one is on its way, so the box is the real one when the reader types. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Meta" || event.key === "Control") prefetchSearch();
    };
    window.addEventListener("keydown", onKeyDown, { passive: true });
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const arrival = useRef<ReturnType<typeof takeArrival>>(null);
  /* The address loses the place once it is read, so a second run of this effect (Strict Mode) finds nothing and keeps it. */
  useEffect(() => {
    arrival.current = takeArrival(book.format) ?? arrival.current;
  }, [book.format]);
  /* Moves to the anchor. When the book can't move yet, the anchor waits for its first place. */
  const jump = useCallback(
    (anchor: Anchor) => {
      let moved: Promise<boolean> | undefined;
      const handled = navigate((reader) => (moved = reader.goTo(anchor)));
      if (handled === false) arrival.current = anchor;
      else void moved?.then((ok) => ok === false && (arrival.current = anchor)).catch(() => {});
    },
    [navigate],
  );
  const placed = useCallback(() => {
    const anchor = arrival.current;
    if (!anchor) return;
    arrival.current = null;
    jump(anchor);
  }, [jump]);

  const dialog = searching ? (
    <SearchDialog
      currentBookId={book.id}
      onClose={() => setSearching(false)}
      onPick={(picked, hit) => {
        setSearching(false);
        /* The book may not be ready yet. The jump waits for its first place, as for a result in another book. */
        if (picked.id === book.id) jump(hit.anchor);
        else router.push(bookHref(picked.id, hit.anchor));
      }}
    />
  ) : null;
  return { open, placed, dialog };
}
