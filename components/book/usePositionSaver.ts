"use client";

import { useCallback, useEffect, useRef } from "react";
import { patchBookState } from "@/lib/client/api";
import type { BookId, Position } from "@/lib/shared/types";

/** Quiet time after the last scroll before the position is written. */
const SAVE_DELAY_MS = 800;
/** How long to wait before a save that could not reach the app is tried again. */
const RETRY_MS = 5000;
/** How many times one position is tried again. The wait doubles each time, up to a minute. */
const MAX_RETRIES = 5;

/* A PDF reopens a hair off where it was saved, because page heights are measured again; that is still the same place. */
const samePosition = (a: Position, b: Position | null): boolean =>
  b !== null &&
  (a.kind === "epub"
    ? b.kind === "epub" && a.cfi === b.cfi
    : a.kind === "pdf"
      ? b.kind === "pdf" && a.page === b.page && Math.abs(a.offset - b.offset) < 0.01
      : b.kind === "md" && a.block === b.block && Math.abs(a.offset - b.offset) < 0.01);

/**
 * Returns `save`, which records the reading position and writes it after scrolling settles and when the page hides, and `flush`, which writes a pending one now.
 * The position the book opened at is never written back: on a reload that write can land after the previous page's last save and undo it.
 */
export function usePositionSaver(bookId: BookId, opened: Position | null) {
  const pending = useRef<Position | null>(null);
  const known = useRef(opened);
  const timer = useRef(0);
  /* The latest write, so a caller that flushes can wait for one that something else already started. */
  const inflight = useRef<Promise<unknown>>(Promise.resolve());
  const gone = useRef(false);
  /* Set below to the current `flush`, which a retry cannot name inside itself. */
  const retries = useRef(0);
  const again = useRef<() => unknown>(() => undefined);

  const flush = useCallback(
    (keepalive: boolean) => {
      clearTimeout(timer.current);
      const position = pending.current;
      if (position) {
        pending.current = null;
        inflight.current = patchBookState(bookId, { position }, keepalive).then((result) => {
          if (result.ok) {
            retries.current = 0;
            return;
          }
          /* Only "could not reach the app" (503) is tried again, a few times. A refusal such as a 500 will not change. */
          if (result.status !== 503 || gone.current || pending.current || retries.current >= MAX_RETRIES) return;
          pending.current = position;
          timer.current = window.setTimeout(() => void again.current(), Math.min(RETRY_MS * 2 ** retries.current++, 60_000));
        });
      }
      return inflight.current;
    },
    [bookId],
  );

  useEffect(() => {
    again.current = () => flush(false);
  }, [flush]);

  useEffect(() => {
    gone.current = false;
    const onHide = () => void flush(true);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void flush(true);
    };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVisibility);
      gone.current = true;
      void flush(true);
    };
  }, [flush]);

  const save = useCallback(
    (position: Position) => {
      if (samePosition(position, known.current)) return;
      known.current = position;
      pending.current = position;
      retries.current = 0;
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => void flush(false), SAVE_DELAY_MS);
    },
    [flush],
  );
  const flushNow = useCallback(() => flush(false), [flush]);
  return { save, flush: flushNow };
}
