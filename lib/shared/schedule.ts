import { fsrs, generatorParameters, Rating as FsrsRating, State, type Card, type Grade } from "ts-fsrs";
import type { CardSet, Rating, Schedule, ScheduleState, Stance } from "./types";
import { HISTORY_LIMIT, inLearning, newSchedule, studyDay } from "./queue";

/* The FSRS part of the schedule. The queue, the study day and the cue choice are in `queue.ts`, which has no FSRS code.
   They are exported here too, so server code and tests keep one import. */
export * from "./queue";

/* Only the scheduler is built on first use, not when the module loads: `fsrs()` and `generatorParameters()` run on the first rating.
   The enum reads below (`FsrsRating`, `State`) still run when this file loads, so the ts-fsrs module is still evaluated on import.
   A page stays free of FSRS only when it does not import this file. */
let built: ReturnType<typeof fsrs> | null = null;
const scheduler = {
  get current() {
    return (built ??= fsrs(
      generatorParameters({
        request_retention: 0.9,
        enable_fuzz: false,
        enable_short_term: true,
        learning_steps: ["1m", "10m"],
        relearning_steps: ["10m"],
      }),
    ));
  },
};

const GRADES: Record<Rating, Grade> = {
  again: FsrsRating.Again,
  hard: FsrsRating.Hard,
  good: FsrsRating.Good,
  easy: FsrsRating.Easy,
};

const STATES: Record<ScheduleState, State> = {
  new: State.New,
  learning: State.Learning,
  review: State.Review,
  relearning: State.Relearning,
};

/* A plain object, not a computed table: a call here would count as a side effect and keep the FSRS library in every bundle. */
const STATE_NAMES: Record<State, ScheduleState> = {
  [State.New]: "new",
  [State.Learning]: "learning",
  [State.Review]: "review",
  [State.Relearning]: "relearning",
};

const toCard = (s: Schedule): Card => ({
  due: new Date(s.due),
  stability: s.stability,
  difficulty: s.difficulty,
  elapsed_days: 0,
  scheduled_days: s.scheduledDays,
  learning_steps: s.learningSteps,
  reps: s.reps,
  lapses: s.lapses,
  state: STATES[s.state],
  last_review: s.lastReview ? new Date(s.lastReview) : undefined,
});

const fromCard = (card: Card): Schedule => ({
  state: STATE_NAMES[card.state],
  due: card.due.toISOString(),
  stability: card.stability,
  difficulty: card.difficulty,
  scheduledDays: card.scheduled_days,
  learningSteps: card.learning_steps,
  reps: card.reps,
  lapses: card.lapses,
  lastReview: card.last_review ? card.last_review.toISOString() : null,
});

/** When each rating would bring the set back, for the rating buttons. */
export const previewDue = (s: Schedule, now: Date): Record<Rating, Date> => {
  const log = scheduler.current.repeat(toCard(s), now);
  return {
    again: log[FsrsRating.Again].card.due,
    hard: log[FsrsRating.Hard].card.due,
    good: log[FsrsRating.Good].card.due,
    easy: log[FsrsRating.Easy].card.due,
  };
};

export interface Review extends Partial<Stance> {
  /** Picked from options, or graded unsure: see `ReviewRecord.aided`. */
  aided?: boolean;
  /** Rated by a chapter test: see `ReviewRecord.test`. */
  test?: boolean;
  cueId: string;
  rating: Rating;
  /** The set's `schedule.reps` when the cue was shown. A stale or repeated rating carries an old count and is ignored. */
  reps: number;
}

/** Applies one rating. Returns the set unchanged when the review is stale or names a cue the set no longer has. */
export const applyReview = (set: CardSet, review: Review, now: Date): CardSet => {
  if (review.reps !== set.schedule.reps || !set.cues.some((cue) => cue.id === review.cueId)) return set;
  const schedule = fromCard(scheduler.current.next(toCard(set.schedule), now, GRADES[review.rating]).card);
  return {
    ...set,
    schedule,
    cues: set.cues.map((cue) => (cue.id === review.cueId ? { ...cue, lastRating: review.rating } : cue)),
    learningCueId: inLearning(schedule) ? review.cueId : null,
    /* A set that is already past "new" (a banked quiz set) was not introduced by this rating: it is a review. */
    introducedOn: set.introducedOn ?? (set.schedule.state === "new" ? studyDay(now) : null),
    history: [
      ...(set.history ?? []),
      {
        at: now.toISOString(),
        cueId: review.cueId,
        rating: review.rating,
        confidence: review.confidence ?? null,
        thinking: review.thinking ?? null,
        ...(review.aided ? { aided: true } : {}),
        ...(review.test ? { test: true } : {}),
      },
    ].slice(-HISTORY_LIMIT),
    ...(review.test ? {} : { ratingDays: { ...set.ratingDays, [studyDay(now)]: (set.ratingDays?.[studyDay(now)] ?? 0) + 1 } }),
  };
};

/**
 * How likely the reader is to recall a set now, from 0 to 1, by FSRS's forgetting curve with the same parameters
 * that schedule it. Null for a set never rated: it has no memory to predict yet.
 */
export const recallAt = (s: Schedule, now: Date): number | null => {
  if (s.state === "new" || !s.lastReview || s.stability <= 0) return null;
  const recall = scheduler.current.get_retrievability(toCard(s), now, false);
  return Number.isFinite(recall) ? Math.min(1, Math.max(0, recall)) : null;
};

/**
 * A schedule rebuilt from right and wrong answers, oldest first, as if each were a rating: right as Good, wrong as
 * Again. Quiz questions keep no schedule of their own; this gives them one at read time, so they fade like cards.
 */
export const replaySchedule = (answers: readonly { at: string; correct: boolean }[]): Schedule | null => {
  if (!answers.length) return null;
  let card = toCard(newSchedule(new Date(answers[0].at)));
  for (const answer of answers) card = scheduler.current.next(card, new Date(answer.at), answer.correct ? FsrsRating.Good : FsrsRating.Again).card;
  return fromCard(card);
};
