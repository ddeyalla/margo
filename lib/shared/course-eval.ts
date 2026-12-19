import type { Course } from "./courses";
import { splitMarkdownBlocks, type ResourceCitation } from "./markdown-resource";
import { answerCitations } from "./quotes";
import type { ChapterQuiz } from "./quiz";

export type EvalGateId =
  | "unique_unit_ids"
  | "clean_course_title"
  | "no_boilerplate_slop"
  | "lesson_structure"
  | "distinct_sections"
  | "unit_distinctness"
  | "real_source_grounding"
  | "clean_lesson_copy"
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

/** Use the reader's block boundaries so headings in fenced examples never count as teaching sections. */
const inspectLesson = (md: string) => {
  const { blocks } = splitMarkdownBlocks(stripFrontmatterAndCallout(md));
  const sections: string[][] = [];
  for (const block of blocks) {
    if (block.kind === "heading") {
      if (block.headingLevel === 2 && block.text) sections.push([]);
      continue;
    }
    if (block.kind === "hr" || !block.text.trim()) continue;
    sections.at(-1)?.push(block.text);
  }
  const bodies = sections.map((section) => section.join(" ").replace(/\s+/g, " ").toLowerCase());
  return { sections, distinct: new Set(bodies).size === bodies.length };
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

/**
 * Structural benchmark for published artifacts. The separate teaching review judges the
 * reasoning, accuracy and usefulness of the examples. This score cannot measure learning.
 */
export const evaluateCompiledCourse = (
  course: Course,
  units: readonly CompiledUnitArtifact[],
  options: { requireSources?: boolean } = {},
): CourseEvalReport => {
  const gates: EvalGateResult[] = [];
  const lessons = units.map((unit) => ({
    ...inspectLesson(unit.bodyMarkdown),
    unit,
    outline: course.units[unit.unitIndex],
  }));

  // 1. Unique unit IDs
  const ids = units.map((u) => u.resourceId).filter((id): id is string => Boolean(id));
  const uniqueIds = new Set(ids);
  gates.push({
    id: "unique_unit_ids",
    passed: units.length > 0 && uniqueIds.size === units.length,
    detail: units.length === 0
      ? "No lessons were supplied for evaluation."
      : uniqueIds.size === units.length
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

  // 4. Generated lessons need room for explanation, worked example and transfer.
  // A standalone reading may have a single section. Older lessons have no explicit kind.
  const incomplete = lessons.filter(({ sections, outline, unit }) => {
    const reading = outline?.lessonKind === "reading" || (!outline?.lessonKind && unit.citations.length > 0);
    return sections.length < (reading ? 1 : 3) || sections.some((section) => section.length < (reading ? 1 : 2));
  });
  gates.push({
    id: "lesson_structure",
    passed: incomplete.length === 0,
    detail: incomplete.length
      ? `Missing or incomplete lesson sections in units ${incomplete.map(({ unit }) => unit.unitIndex + 1).join(", ")}.`
      : "All lessons have populated sections for their format.",
  });

  // 5. Repeating an explanation under another heading cannot fill a missing section.
  const repeated = lessons.filter(({ distinct }) => !distinct);
  gates.push({
    id: "distinct_sections",
    passed: repeated.length === 0,
    detail: repeated.length
      ? `Repeated section text in units ${repeated.map(({ unit }) => unit.unitIndex + 1).join(", ")}.`
      : "Each section has distinct text.",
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
  const ungrounded = lessons.filter(({ unit, outline }) => {
    // Include out-of-range numbers here so a typo cannot disappear during resolution.
    const links = answerCitations(unit.bodyMarkdown, Infinity);
    if (!links.length) return options.requireSources ?? Boolean(outline?.sources?.length || unit.citations.length);
    return links.some(({ number, claims }) => !claims.length || !unit.citations.some((c) =>
      c.number === number && c.quote.trim().length >= 25 && !/copyright/i.test(c.quote),
    ));
  });
  gates.push({
    id: "real_source_grounding",
    passed: ungrounded.length === 0,
    detail:
      ungrounded.length === 0
        ? "All required citations are present and inline links resolve to source quotes."
        : `Units with missing or unmatched citations: ${ungrounded.map(({ unit }) => unit.unitIndex + 1).join(", ")}.`,
  });

  // Never treat setup help or leaked instructions as a lesson.
  const badCopy = units.filter((u) => /Learner depth:|No primary source excerpts were attached|core concept in .*tested in the end-of-unit check/i.test(u.bodyMarkdown));
  gates.push({
    id: "clean_lesson_copy",
    passed: badCopy.length === 0,
    detail: badCopy.length ? "Lessons contain setup or generation instructions." : "No generation instructions in lesson text.",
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
    if (!u.quiz) return false; // Optional. The reader starts the verified quiz job on demand.
    const qs = u.quiz.questions;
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
        ? "Any saved quizzes have at least three questions including a why question."
        : `Units with weak or generic quizzes: ${badQuizzes.map((u) => `Unit ${u.unitIndex + 1}`).join(", ")}.`,
  });

  const failedGates = gates.filter((g) => !g.passed);
  const gatePass = (id: EvalGateId) => (gates.find((g) => g.id === id)?.passed ? 1 : 0);

  const dimensions = {
    substance: Math.round(((gatePass("no_boilerplate_slop") + gatePass("lesson_structure")) / 2) * 20),
    grounding: Math.round(((gatePass("real_source_grounding") + gatePass("clean_course_title")) / 2) * 20),
    progression: Math.round(((gatePass("unique_unit_ids") + gatePass("unit_distinctness")) / 2) * 20),
    activeLearning: Math.round(
      ((gatePass("clean_lesson_copy") + gatePass("useful_glances") + gatePass("grounded_unit_quiz")) / 3) * 20,
    ),
    fit: Math.round(((gatePass("distinct_sections") + gatePass("lesson_structure")) / 2) * 20),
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
