import type { Course, SittingMinutes } from "./courses";
import { unitBudget } from "./courses";
import type { ResourceCitation } from "./markdown-resource";
import type { ChapterQuiz } from "./quiz";

export type EvalGateId =
  | "unique_unit_ids"
  | "clean_course_title"
  | "no_boilerplate_slop"
  | "substantive_word_floor"
  | "within_word_budget"
  | "unit_distinctness"
  | "real_source_grounding"
  | "grounded_prediction_prompt"
  | "useful_glances"
  | "grounded_unit_quiz";

export interface EvalGateResult {
  id: EvalGateId;
  passed: boolean;
  detail: string;
}

export interface CompiledUnitArtifact {
  unitIndex: number;
  title: string;
  resourceId: string | undefined;
  bodyMarkdown: string;
  citations: ResourceCitation[];
  glances: Record<string, string>;
  quiz: ChapterQuiz | null;
  predictionPrompt?: string;
}

export interface CourseEvalReport {
  courseName: string;
  passedAllGates: boolean;
  score: number;
  dimensions: {
    substance: number;
    grounding: number;
    progression: number;
    activeLearning: number;
    fit: number;
  };
  gates: EvalGateResult[];
  failedGates: EvalGateResult[];
}

const URL_PATTERN = /\bhttps?:\/\/\S+/i;

const BOILERPLATE_PATTERNS = [
  /core concept required before moving to the next unit/i,
  /this unit focuses on core mechanism,\s*key trade-off,\s*failure mode/i,
  /^##\s*copyright\b/im,
  /tested in the end-of-unit check\.?$/i,
  /^supporting term referenced in /i,
];

const GENERIC_UNIT_TITLE_PATTERNS = [
  /:\s*Core Mental Model & Problem$/i,
  /:\s*Architecture & Key Mechanics$/i,
  /:\s*Practical Application & Trade-offs$/i,
];

const stripFrontmatterAndCallout = (md: string): string =>
  md
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "")
    .replace(/^>\s*\[!info\][\s\S]*?(?:\n\n|$)/i, "")
    .trim();

const bodyWordCount = (md: string): number => {
  const clean = stripFrontmatterAndCallout(md)
    .replace(/^#+\s+.*$/gm, " ")
    .replace(/^>\s*Learner depth:.*$/gim, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
  return clean ? clean.split(/\s+/).length : 0;
};

const tokenSet = (text: string): Set<string> =>
  new Set(
    stripFrontmatterAndCallout(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 4),
  );

const jaccard = (a: ReadonlySet<string>, b: ReadonlySet<string>): number => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const tok of a) if (b.has(tok)) inter += 1;
  return inter / (a.size + b.size - inter);
};

const minWordsForSitting = (sitting: SittingMinutes | undefined): number => {
  if (sitting === 15) return 160;
  if (sitting === 45) return 380;
  return 260;
};

/**
 * Deterministic Course quality evaluator (benchmark + hard gates).
 * Evaluates a compiled Course and its Unit artifacts across 10 hard gates and 5 scored dimensions (0-100).
 */
export const evaluateCompiledCourse = (
  course: Course,
  units: readonly CompiledUnitArtifact[],
  options: { requireSources?: boolean } = {},
): CourseEvalReport => {
  const gates: EvalGateResult[] = [];
  const sitting = course.sittingMinutes ?? 30;
  const horizon = course.horizon ?? "focused";
  const budget = unitBudget(horizon, sitting);
  const wordFloor = minWordsForSitting(sitting);

  // 1. Unique unit IDs
  const ids = units.map((u) => u.resourceId).filter((id): id is string => Boolean(id));
  const uniqueIds = new Set(ids);
  gates.push({
    id: "unique_unit_ids",
    passed: ids.length === units.length && uniqueIds.size === units.length,
    detail:
      ids.length === units.length && uniqueIds.size === units.length
        ? `All ${units.length} units have unique resource IDs.`
        : `Expected ${units.length} unique unitResourceIds, found ${uniqueIds.size} unique out of ${ids.length}.`,
  });

  // 2. Clean course & unit titles (no raw URLs, no generic placeholder titles when sources exist)
  const hasUrlTitle = URL_PATTERN.test(course.name) || units.some((u) => URL_PATTERN.test(u.title));
  const hasSources = course.units.some((u) => (u.sources?.length ?? 0) > 0);
  const genericCount = units.filter((u) => GENERIC_UNIT_TITLE_PATTERNS.some((p) => p.test(u.title))).length;
  const cleanTitles = !hasUrlTitle && !(hasSources && genericCount === units.length);
  gates.push({
    id: "clean_course_title",
    passed: cleanTitles,
    detail: cleanTitles
      ? `Course "${course.name}" and ${units.length} units have clean, domain-specific titles.`
      : hasUrlTitle
        ? `Course or Unit title contains a raw URL ("${course.name}").`
        : `All ${units.length} units fell back to generic template titles despite having sources.`,
  });

  // 3. No boilerplate slop or copyright-page garbage
  const slopHits: string[] = [];
  for (const unit of units) {
    for (const pattern of BOILERPLATE_PATTERNS) {
      if (pattern.test(unit.bodyMarkdown)) {
        slopHits.push(`Unit ${unit.unitIndex + 1} matched ${pattern.source}`);
      }
    }
  }
  gates.push({
    id: "no_boilerplate_slop",
    passed: slopHits.length === 0,
    detail: slopHits.length === 0 ? "No boilerplate filler or copyright-page headings found." : slopHits.join("; "),
  });

  // 4. Substantive word floor per Unit
  const wordCounts = units.map((u) => bodyWordCount(u.bodyMarkdown));
  const shortUnits = wordCounts
    .map((wc, idx) => ({ idx, wc }))
    .filter((item) => item.wc < wordFloor);
  gates.push({
    id: "substantive_word_floor",
    passed: shortUnits.length === 0,
    detail:
      shortUnits.length === 0
        ? `All units meet the >= ${wordFloor}-word floor (counts: ${wordCounts.join(", ")}).`
        : `Units below ${wordFloor}-word floor: ${shortUnits.map((s) => `Unit ${s.idx + 1} (${s.wc}w)`).join(", ")}.`,
  });

  // 5. Respects upper word budget (<= 1.35x maxWordsPerUnit)
  const maxAllowed = Math.round(budget.maxWordsPerUnit * 1.35);
  const longUnits = wordCounts
    .map((wc, idx) => ({ idx, wc }))
    .filter((item) => item.wc > maxAllowed);
  gates.push({
    id: "within_word_budget",
    passed: longUnits.length === 0,
    detail:
      longUnits.length === 0
        ? `All units stay within the ${maxAllowed}-word sitting cap.`
        : `Units exceed ${maxAllowed}-word cap: ${longUnits.map((s) => `Unit ${s.idx + 1} (${s.wc}w)`).join(", ")}.`,
  });

  // 6. Unit distinctness (no duplicated excerpts across units)
  const tokenSets = units.map((u) => tokenSet(u.bodyMarkdown));
  let maxOverlap = 0;
  let worstPair = "";
  for (let i = 0; i < tokenSets.length; i++) {
    for (let j = i + 1; j < tokenSets.length; j++) {
      const sim = jaccard(tokenSets[i], tokenSets[j]);
      if (sim > maxOverlap) {
        maxOverlap = sim;
        worstPair = `Unit ${i + 1} & Unit ${j + 1} (${Math.round(sim * 100)}% overlap)`;
      }
    }
  }
  const distinctOk = units.length <= 1 || maxOverlap < 0.55;
  gates.push({
    id: "unit_distinctness",
    passed: distinctOk,
    detail: distinctOk
      ? `Units are distinct (max pairwise token overlap ${Math.round(maxOverlap * 100)}%).`
      : `Units repeat content: ${worstPair}.`,
  });

  // 7. Real source grounding (when sources exist or are required)
  const needsGrounding = options.requireSources ?? hasSources;
  const ungrounded = units.filter((u) => {
    const hasInlineCite = /\(#cite-\d+\)/.test(u.bodyMarkdown);
    const hasValidMetaCite = u.citations.some((c) => c.quote.trim().length >= 25 && !/copyright/i.test(c.quote));
    return !(hasInlineCite && hasValidMetaCite);
  });
  gates.push({
    id: "real_source_grounding",
    passed: !needsGrounding || ungrounded.length === 0,
    detail:
      !needsGrounding || ungrounded.length === 0
        ? "All units contain inline #cite-n links backed by substantive source quotes."
        : `Units missing verified #cite-n citations: ${ungrounded.map((u) => `Unit ${u.unitIndex + 1}`).join(", ")}.`,
  });

  // 8. Grounded Prediction Prompt (no raw URL, no generic template title)
  const badPrompts = units.filter((u) => {
    const p = u.predictionPrompt ?? "";
    return !p.trim() || URL_PATTERN.test(p) || /Core Mental Model & Problem/i.test(p);
  });
  gates.push({
    id: "grounded_prediction_prompt",
    passed: badPrompts.length === 0,
    detail:
      badPrompts.length === 0
        ? "All units have domain-specific Prediction Prompts."
        : `Units with missing or generic Prediction Prompts: ${badPrompts.map((u) => `Unit ${u.unitIndex + 1}`).join(", ")}.`,
  });

  // 9. Useful Glances (at least 2 real explanatory definitions, no boilerplate definitions)
  const badGlances = units.filter((u) => {
    const entries = Object.values(u.glances);
    if (entries.length < 2) return true;
    const hasCore = entries.some((v) => v.startsWith("Kind: core"));
    const allGeneric = entries.every((v) =>
      /tested in the end-of-unit check|supporting term referenced in/i.test(v),
    );
    return !hasCore || allGeneric;
  });
  gates.push({
    id: "useful_glances",
    passed: badGlances.length === 0,
    detail:
      badGlances.length === 0
        ? "All units have substantive pre-generated Glances with core terms."
        : `Units with missing or placeholder Glances: ${badGlances.map((u) => `Unit ${u.unitIndex + 1}`).join(", ")}.`,
  });

  // 10. Grounded Unit Quiz (>= 3 questions, >= 1 why, no copyright/generic slop)
  const badQuizzes = units.filter((u) => {
    const qs = u.quiz?.questions ?? [];
    if (qs.length < 3) return true;
    if (!qs.some((q) => q.kind === "why")) return true;
    if (qs.some((q) => /copyright/i.test(q.question) || /addressed directly in the unit notes/i.test(q.answer))) {
      return true;
    }
    return false;
  });
  gates.push({
    id: "grounded_unit_quiz",
    passed: badQuizzes.length === 0,
    detail:
      badQuizzes.length === 0
        ? "All units have >= 3 grounded check questions including at least one 'why' question."
        : `Units with weak or generic quizzes: ${badQuizzes.map((u) => `Unit ${u.unitIndex + 1}`).join(", ")}.`,
  });

  const failedGates = gates.filter((g) => !g.passed);
  const gatePass = (id: EvalGateId) => (gates.find((g) => g.id === id)?.passed ? 1 : 0);

  const dimensions = {
    substance: Math.round(((gatePass("no_boilerplate_slop") + gatePass("substantive_word_floor")) / 2) * 20),
    grounding: Math.round(((gatePass("real_source_grounding") + gatePass("clean_course_title")) / 2) * 20),
    progression: Math.round(((gatePass("unique_unit_ids") + gatePass("unit_distinctness")) / 2) * 20),
    activeLearning: Math.round(
      ((gatePass("grounded_prediction_prompt") + gatePass("useful_glances") + gatePass("grounded_unit_quiz")) / 3) * 20,
    ),
    fit: Math.round(((gatePass("within_word_budget") + gatePass("substantive_word_floor")) / 2) * 20),
  };

  const score =
    dimensions.substance +
    dimensions.grounding +
    dimensions.progression +
    dimensions.activeLearning +
    dimensions.fit;

  return {
    courseName: course.name,
    passedAllGates: failedGates.length === 0,
    score,
    dimensions,
    gates,
    failedGates,
  };
};
