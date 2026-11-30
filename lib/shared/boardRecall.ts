import type { Board } from "./boards";
import type { RecallItem } from "./mastery";
import { recallAt, replaySchedule } from "./schedule";

/* Retention. */

/**
 * How well the reader can still redraw a chapter: each draw-it-back with no wrong link counts as a right answer,
 * each with one as a wrong answer, replayed like quiz answers so the board fades and firms up as cards do.
 */
export const boardRecall = (board: Pick<Board, "attempts">, now: Date): RecallItem | null => {
  const schedule = replaySchedule(board.attempts);
  const recall = schedule && recallAt(schedule, now);
  return recall === null || recall === undefined ? null : { recall, weight: 1 };
};
