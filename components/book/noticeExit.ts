import { useState } from "react";
import type { Mark } from "@/lib/shared/resume";

/* What greets the reader on a fresh open, and how it leaves. The notice itself loads on demand. */

/** What greets the reader on a fresh open. Either part may be missing; the notice shows whichever it has. */
export interface OpeningNotice {
  resume: {
    /** The last sentence or two before the saved place, or null when the reader can't read it. */
    glimpse: string | null;
    /** The text before the glimpse, for the tutor, or null when there is none. */
    before: string | null;
    chapter: string | null;
    /** 0 to 1 through the book. */
    fraction: number;
    marks: Mark[];
  } | null;
  /** Card sets waiting for review. */
  due: number;
}

/**
 * Keeps the last notice on screen after it is dismissed, so it can fade out. The dismissal itself has already
 * happened by then; the copy left behind is only a picture, inert, and goes once its exit animation ends.
 * While something covers the notice (`hidden`) a dismissed one is dropped outright, so it can't fade in later.
 */
export function useNoticeExit(notice: OpeningNotice | null, hidden: boolean) {
  const [last, setLast] = useState(notice);
  if (notice !== null && notice !== last) setLast(notice);
  if (notice === null && last !== null && hidden) setLast(null);
  return { shown: notice ?? last, leaving: notice === null && last !== null, done: () => setLast(null) };
}
