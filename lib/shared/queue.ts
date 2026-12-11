import { lastRecord, recordSignal } from "./confidence";
import type { CourseHorizon } from "./courses";
import { DEFAULT_DAILY_LOAD, type CardSet, type Cue, type DailyLoad, type Rating, type Schedule } from "./types";
import { compareIso } from "./time";

/* The parts of the schedule that need no FSRS maths: the study day, the review queue, the cue choice. The first load of
   the book page reads these, so they live apart from `schedule.ts`, which pulls in the FSRS library. */

export const newSchedule = (now: Date): Schedule => ({
  state: "new",
  due: now.toISOString(),
  stability: 0,
  difficulty: 0,
  scheduledDays: 0,
  learningSteps: 0,
  reps: 0,
  lapses: 0,
  lastReview: null,
});

/** Hours past local midnight when a new study day begins, so a late night still counts as the same day. */
const DAY_STARTS_AT = 4;

/** The local study day a moment falls on, as YYYY-MM-DD. Built from local fields, so daylight-saving changes don't move it. */
export const studyDay = (at: Date): string => {
  const shifted = new Date(at.getFullYear(), at.getMonth(), at.getDate(), at.getHours() - DAY_STARTS_AT, at.getMinutes());
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${shifted.getFullYear()}-${pad(shifted.getMonth() + 1)}-${pad(shifted.getDate())}`;
};

export const inLearning = (s: Schedule) => s.state === "learning" || s.state === "relearning";

/**
 * Whether a set that has been seen before should come up now. A learning step
 * waits for its exact minute; a review is due all of its study day.
 */
export const isDue = (s: Schedule, now: Date): boolean => {
  if (s.state === "new") return false;
  if (inLearning(s)) return new Date(s.due) <= now;
  return studyDay(new Date(s.due)) <= studyDay(now);
};

/** A short label for how long until a date: 1m, 10m, 3h, 4d, 2mo, 1.5y. */
export const intervalLabel = (from: Date, to: Date): string => {
  const minutes = Math.max(1, Math.round((to.getTime() - from.getTime()) / 60_000));
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 31) return `${days}d`;
  if (days < 365) return `${Math.round(days / 30)}mo`;
  return `${Math.round((days / 365) * 10) / 10}y`;
};

/** Relative odds of showing a cue, by its last rating: weaker cues come up more, none is ever left out. */
const CUE_WEIGHTS: Record<Rating | "untried", number> = { again: 4, hard: 3, good: 2, easy: 1, untried: 3 };

/** A cue last answered wrong with confidence holds a belief that is false: it comes up more than any other. */
const MISCONCEPTION_WEIGHT = 6;

const cueWeight = (set: CardSet, cue: Cue): number => {
  const last = lastRecord(set, cue.id);
  if (last && recordSignal(last) === "misconception") return MISCONCEPTION_WEIGHT;
  return CUE_WEIGHTS[cue.lastRating ?? "untried"];
};

/** The cue to show next. `random` is in [0, 1), passed in so the choice can be tested. */
export const pickCue = (set: CardSet, random: number): Cue => {
  const pinned = set.learningCueId && set.cues.find((cue) => cue.id === set.learningCueId);
  if (pinned) return pinned;
  const weights = set.cues.map((cue) => cueWeight(set, cue));
  let target = random * weights.reduce((sum, w) => sum + w, 0);
  for (const [i, cue] of set.cues.entries()) {
    target -= weights[i];
    if (target < 0) return cue;
  }
  return set.cues[set.cues.length - 1];
};

/** Ratings a set keeps in its history; older ones fall off. Enough for any read of recent confidence. */
export const HISTORY_LIMIT = 50;

/** How much of the bank to show in a study day when the reader hasn't chosen. */
export const DEFAULT_LOAD: DailyLoad = DEFAULT_DAILY_LOAD;

/** Sets introduced before `day` that were rated on it: the day's due reviews done so far, one per set however many times it came up. Sets introduced that day count against the new limit instead. */
const reviewedOn = (sets: readonly CardSet[], day: string): number =>
  sets.filter((set) => set.introducedOn !== day && (set.history ?? []).some((record) => !record.test && studyDay(new Date(record.at)) === day)).length;

/**
 * FSRS power-law retrievability R(t, S) in [0, 1] for a review-state card, or null when not in review.
 * Near-threshold items (R in [0.70, 0.88]) have the highest memory gain per review minute.
 */
export const retrievability = (schedule: Schedule, now: Date): number | null => {
  if (schedule.state !== "review" || !schedule.lastReview || schedule.stability <= 0) return null;
  const elapsedDays = Math.max(0, (now.getTime() - new Date(schedule.lastReview).getTime()) / 86_400_000);
  const factor = 19 / 81;
  return Math.pow(1 + (factor * elapsedDays) / schedule.stability, -0.5);
};

/** True when any cue in this set is tagged as a misconception (high-confidence wrong >= 70%). */
export const isMisconceptionSet = (set: CardSet): boolean =>
  set.cues.some((cue) => {
    if (cue.misconception) return true;
    const last = lastRecord(set, cue.id);
    return Boolean(last && recordSignal(last) === "misconception");
  });

/**
 * Duration/horizon-aware daily review cap (Cepeda ridgeline scaling):
 * - Sprint: tight cap so backlog never crowds out sprint study
 * - Focused: balanced default load
 * - Deep Mastery: generous cap for long-term retention
 */
export const horizonLoad = (horizon: CourseHorizon, base: DailyLoad = DEFAULT_LOAD): DailyLoad => {
  if (horizon === "sprint") {
    return { reviewsPerDay: Math.min(base.reviewsPerDay, 12), newPerDay: Math.min(base.newPerDay, 4) };
  }
  if (horizon === "deep") {
    return { reviewsPerDay: Math.max(base.reviewsPerDay, 30), newPerDay: Math.max(base.newPerDay, 8) };
  }
  return base;
};

export interface QueueTriageOptions {
  /** True when these cards belong to an active Course (prioritized ahead of general backlog). */
  activeCourse?: boolean;
}

const triageTier = (set: CardSet, now: Date, options?: QueueTriageOptions): number => {
  if (isMisconceptionSet(set)) return 0;
  const r = retrievability(set.schedule, now);
  const nearThreshold = r !== null && r >= 0.7 && r <= 0.88;
  if (options?.activeCourse && nearThreshold) return 1;
  if (options?.activeCourse) return 2;
  if (nearThreshold) return 3;
  return 4;
};

/**
 * The sets to review now, in order: learning steps that are ready, then due reviews (triaged by value-per-minute:
 * misconceptions first, then active-Course near-threshold R in [0.70, 0.88], then remaining due), then new sets.
 * Sets with no cues are skipped.
 */
export const reviewQueue = (
  sets: CardSet[],
  now: Date,
  load: DailyLoad = DEFAULT_LOAD,
  options?: QueueTriageOptions,
): CardSet[] => {
  const live = sets.filter((set) => set.cues.length > 0);
  const byDue = (a: CardSet, b: CardSet) => compareIso(a.schedule.due, b.schedule.due);
  const byTriage = (a: CardSet, b: CardSet) => {
    const tierDiff = triageTier(a, now, options) - triageTier(b, now, options);
    if (tierDiff !== 0) return tierDiff;
    return byDue(a, b);
  };
  const learning = live.filter((set) => inLearning(set.schedule) && isDue(set.schedule, now)).sort(byTriage);
  const today = studyDay(now);
  const due = live
    .filter((set) => set.schedule.state === "review" && isDue(set.schedule, now))
    .sort(byTriage)
    .slice(0, Math.max(0, load.reviewsPerDay - reviewedOn(sets, today)));
  const introduced = sets.filter((set) => set.introducedOn === today).length;
  const fresh = live
    .filter((set) => set.schedule.state === "new")
    .sort((a, b) => {
      const miscDiff = (isMisconceptionSet(a) ? 0 : 1) - (isMisconceptionSet(b) ? 0 : 1);
      if (miscDiff !== 0) return miscDiff;
      return compareIso(a.createdAt, b.createdAt);
    })
    .slice(0, Math.max(0, load.newPerDay - introduced));
  return [...learning, ...due, ...fresh];
};

/** Whether more is due than the day's limit shows. For an agent's tool to say "more is waiting", never how many. */
export const hasDeferred = (sets: CardSet[], now: Date, load: DailyLoad = DEFAULT_LOAD): boolean => {
  const live = sets.filter((set) => set.cues.length > 0);
  const today = studyDay(now);
  const due = live.filter((set) => set.schedule.state === "review" && isDue(set.schedule, now)).length;
  const fresh = live.filter((set) => set.schedule.state === "new").length;
  const introduced = sets.filter((set) => set.introducedOn === today).length;
  return due > Math.max(0, load.reviewsPerDay - reviewedOn(sets, today)) || fresh > Math.max(0, load.newPerDay - introduced);
};

/** When the next learning step comes up today, if any, so the review screen can say when to come back. */
export const nextLearningAt = (sets: CardSet[], now: Date): Date | null => {
  const upcoming = sets
    .filter((set) => set.cues.length > 0 && inLearning(set.schedule) && !isDue(set.schedule, now))
    .map((set) => new Date(set.schedule.due))
    .filter((due) => studyDay(due) === studyDay(now))
    .sort((a, b) => a.getTime() - b.getTime());
  return upcoming[0] ?? null;
};

