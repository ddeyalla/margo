/* The kinds of learning time and the size of one report. The book page needs these at first paint; the rest of the
   mastery maths, which pulls in the FSRS code, is not needed there. */

export const ACTIVITY_KINDS = ["reading", "review", "quiz"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

/** The most one report may add. The page reports every 30 seconds or so; anything more is a bug or a replay. */
export const MAX_REPORT_SECONDS = 120;
