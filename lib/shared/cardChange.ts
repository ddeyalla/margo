import type { CardChange } from "./cards";
import type { CardSet, Cue } from "./types";

/* Changes to a book's cards that need no FSRS maths. Ratings are applied by a function the caller gives. */

/** Applies one rating to a set. */
export type Rate = (set: CardSet, change: Extract<CardChange, { op: "review" }>, now: Date) => CardSet;

/** A cue with the reader's wording. The check was of the old wording, so its mark goes unless nothing changed. */
const editedCue = ({ verifiedAt, ...cue }: Cue, question: string, answer: string): Cue => {
  /* A choice whose right answer is reworded to something its options don't hold has no options left to pick from: it becomes a flip. */
  const { type, choices, rubric, ...rest } = cue;
  const keepsChoices = type === "choice" && choices?.includes(answer);
  const kept = type === "choice" ? (keepsChoices ? { type, choices } : {}) : { ...(type ? { type } : {}), ...(choices ? { choices } : {}) };
  return {
    ...rest,
    ...kept,
    /* The points a right answer must make came from the old answer. */
    ...(rubric && answer === cue.answer && question === cue.question ? { rubric } : {}),
    question,
    answer,
    ...(verifiedAt && question === cue.question && answer === cue.answer ? { verifiedAt } : {}),
  };
};

/**
 * Applies one change. A change naming a set or cue that is gone leaves everything as it was. `rate` applies a
 * rating: the FSRS code that does it is passed in, so the book page can edit cards without loading it.
 */
export const changeCardsWith = (sets: CardSet[], change: CardChange, now: Date, rate: Rate): CardSet[] => {
  if (change.op === "delete-set") return sets.filter((set) => set.id !== change.setId);
  return sets.flatMap((set) => {
    if (set.id !== change.setId) return [set];
    switch (change.op) {
      case "edit-cue":
        return [{ ...set, cues: set.cues.map((cue) => (cue.id === change.cueId ? editedCue(cue, change.question, change.answer) : cue)) }];
      case "delete-cue": {
        const cues = set.cues.filter((cue) => cue.id !== change.cueId);
        /* The last cue going takes its set with it; there is nothing left to review. */
        if (!cues.length) return [];
        return [{ ...set, cues, learningCueId: set.learningCueId === change.cueId ? null : set.learningCueId }];
      }
      case "review":
        return [rate(set, change, now)];
    }
  });
};
