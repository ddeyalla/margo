import { newSchedule, studyDay } from "./queue";
import type { ChapterQuiz, QuizAnswer } from "./quiz";
import type { BookState, CardSet, Cue } from "./types";

export type EarnedReason = "miss" | "low-confidence" | "misconception" | "manual" | "already-held";

export interface EarnedCardDecision {
  earn: boolean;
  misconception: boolean;
  reason: EarnedReason;
}

/** Confidence threshold below which even a correct answer earns a card. */
export const LOW_CONFIDENCE_THRESHOLD = 60;
/** Confidence threshold at or above which a wrong answer is tagged as a misconception. */
export const MISCONCEPTION_CONFIDENCE_THRESHOLD = 70;

/**
 * Wedge A Earned-Only card creation rule (spec §3.4 D):
 * A concept becomes a scheduled FSRS card ONLY when:
 * 1. The Learner explicitly clicks "Make card" (`manual: true`), OR
 * 2. The Learner misses it on a check (`!passed`), with `misconception: true` when `confidence >= 70`, OR
 * 3. The Learner passes with low confidence (`confidence < 60`).
 * Never bulk-dump cards for items the Learner already knows with >= 60% confidence.
 */
export const shouldEarnCard = ({
  passed,
  confidence,
  manual = false,
}: {
  passed: boolean;
  confidence: number | null;
  manual?: boolean;
}): EarnedCardDecision => {
  if (manual) return { earn: true, misconception: false, reason: "manual" };
  if (!passed) {
    const misconception = confidence !== null && confidence >= MISCONCEPTION_CONFIDENCE_THRESHOLD;
    return { earn: true, misconception, reason: misconception ? "misconception" : "miss" };
  }
  if (confidence !== null && confidence < LOW_CONFIDENCE_THRESHOLD) {
    return { earn: true, misconception: false, reason: "low-confidence" };
  }
  return { earn: false, misconception: false, reason: "already-held" };
};

/**
 * Converts eligible answers from a Unit/chapter quiz attempt into Earned Cards in `BookState.cardSets`.
 * Items already present in `cardSets` (by `origin`) are updated in place (e.g. setting `misconception: true`
 * if newly answered wrong with high confidence) rather than duplicated.
 */
export const earnCardsFromQuizAttempt = (
  cardSets: readonly CardSet[],
  quizzes: readonly ChapterQuiz[],
  chapter: string,
  answers: readonly QuizAnswer[],
  now: Date,
  createId: () => string = () => crypto.randomUUID(),
): BookState["cardSets"] => {
  const quiz = quizzes.find((q) => q.chapter === chapter);
  if (!quiz) return [...cardSets];

  const byQuestionId = new Map(quiz.questions.map((q) => [q.id, q]));
  const next: CardSet[] = cardSets.map((set) => ({ ...set, cues: set.cues.map((c) => ({ ...c })) }));

  for (const answer of answers) {
    const question = byQuestionId.get(answer.questionId);
    if (!question) continue;
    const decision = shouldEarnCard({ passed: answer.correct, confidence: answer.confidence });

    const existingSet = next.find((set) =>
      set.cues.some((cue) => cue.origin?.chapter === chapter && cue.origin.questionId === answer.questionId),
    );
    if (existingSet) {
      if (decision.misconception) {
        existingSet.cues = existingSet.cues.map((cue) =>
          cue.origin?.chapter === chapter && cue.origin.questionId === answer.questionId
            ? { ...cue, misconception: true, earnedReason: "misconception" }
            : cue,
        );
      }
      continue;
    }

    if (!decision.earn) continue;

    const cue: Cue = {
      id: createId(),
      question: question.question,
      answer: question.answer,
      createdAt: now.toISOString(),
      lastRating: answer.correct ? "hard" : "again",
      ...(question.verifiedAt ? { verifiedAt: question.verifiedAt } : {}),
      ...(question.rubric ? { rubric: question.rubric } : {}),
      origin: { chapter, questionId: question.id },
      ...(decision.misconception ? { misconception: true } : {}),
      earnedReason: decision.reason === "already-held" ? "manual" : decision.reason,
    };

    next.push({
      id: createId(),
      anchor: question.anchor,
      quote: question.quote,
      chapterTitle: chapter,
      fact: question.answer,
      createdAt: now.toISOString(),
      schedule: newSchedule(now),
      learningCueId: cue.id,
      introducedOn: studyDay(now),
      cues: [cue],
      history: [
        {
          at: now.toISOString(),
          cueId: cue.id,
          rating: answer.correct ? "hard" : "again",
          test: true,
          confidence: answer.confidence,
          thinking: answer.thinking,
        },
      ],
    });
  }

  return next;
};
