import { randomUUID } from "node:crypto";
import path from "node:path";
import {
  depthGuidance,
  unitBudget,
  type Course,
  type CourseBook,
  type CourseDepth,
  type CourseHorizon,
  type CourseUnit,
  type CourseUnitSource,
  type SittingMinutes,
  type UnitBudget,
} from "@/lib/shared/courses";
import { parseMarkdownResource, type ResourceCitation } from "@/lib/shared/markdown-resource";
import { chunkMarkdownByAst, normalizePublishedAt } from "@/lib/shared/resource-validator";
import type { ChapterQuiz, QuizQuestion } from "@/lib/shared/quiz";
import type { BookId } from "@/lib/shared/types";
import { checked, isVerified } from "./check/verify";
import { getConfig } from "./config";
import { updateCourses } from "./courses/store";
import { scanLibrary } from "./library";
import { readResourcePayload, resourceIdOf } from "./resources";
import { importResource } from "./scrape";
import { bookText } from "./search/index";
import { updateBookState, writeFileAtomic } from "./store";
import type { Provider } from "./tutor/types";
import { writeCourseUnitVault } from "./vault";

export interface DraftCourseInput {
  goal: string;
  depth: CourseDepth;
  horizon: CourseHorizon;
  sittingMinutes: SittingMinutes;
  urls?: string[];
  bookIds?: BookId[];
}

export interface RejectedSource {
  url: string;
  reason: string;
}

export interface CourseDraftResult {
  name: string;
  goal: string;
  depth: CourseDepth;
  horizon: CourseHorizon;
  sittingMinutes: SittingMinutes;
  budget: UnitBudget;
  verifiedSources: CourseUnitSource[];
  rejectedSources: RejectedSource[];
  books: CourseBook[];
  units: CourseUnit[];
}

export interface CompilerOptions {
  dataDir?: string;
  booksDir?: string | null;
  notesDir?: string | null;
  fetchImpl?: typeof fetch;
  now?: Date;
  /** When true, awaits compilation of all units (used in tests). Default false (Unit-1-first). */
  compileAllNow?: boolean;
  /** Optional model provider for verifyItem; when omitted, deterministic grounded checks are used. */
  verifyProvider?: Provider | null;
  verifyModel?: string | null;
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "about", "learn", "want", "how",
  "what", "why", "when", "where", "your", "their", "have", "will", "using", "guide", "intro",
  "introduction", "overview", "basics", "fundamentals", "complete", "course", "study",
]);

const tokenize = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));

const wordCount = (text: string): number => (text.trim() ? text.trim().split(/\s+/).length : 0);

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "unit";

const truncateToWords = (text: string, maxWords: number): string => {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  const sliced = words.slice(0, maxWords).join(" ");
  const lastPeriod = Math.max(sliced.lastIndexOf(". "), sliced.lastIndexOf("? "), sliced.lastIndexOf("! "));
  if (lastPeriod > sliced.length * 0.6) return sliced.slice(0, lastPeriod + 1).trim();
  return `${sliced.replace(/[,;:\s]+$/, "")}.`;
};

const deriveCourseName = (goal: string): string => {
  const cleaned = goal
    .replace(/^(?:i want to learn|learn|teach me|study|understand|master)\s+/i, "")
    .replace(/[.?!]+$/, "")
    .trim();
  if (!cleaned) return "Custom Course";
  const titled = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return titled.slice(0, 80);
};

const yearOf = (publishedAt: string | undefined): number | null => {
  if (!publishedAt) return null;
  const match = /^(\d{4})/.exec(publishedAt);
  return match ? Number(match[1]) : null;
};

const absPathFor = (relPath: string, dataDir: string, booksDir: string | null): string | null => {
  if (relPath.startsWith("resources/")) return path.join(/*turbopackIgnore: true*/ dataDir, relPath);
  if (booksDir) return path.join(/*turbopackIgnore: true*/ booksDir, relPath);
  return null;
};

/**
 * Drafts a structured Course outline from the 1-card `/plan` intake:
 * 1. Scrapes and validates any pasted URLs via Slice A2 `importResource` (rejecting broken/paywalled URLs upfront).
 * 2. Matches existing local Books/Resources.
 * 3. Builds a horizon- and sitting-budgeted outline with verified `publishedAt` metadata and Prediction Prompts.
 */
export const draftCourseOutline = async (
  input: DraftCourseInput,
  options: CompilerOptions = {},
): Promise<CourseDraftResult> => {
  const config = getConfig();
  const dataDir = options.dataDir ?? config.dataDir;
  const booksDir = options.booksDir !== undefined ? options.booksDir : config.booksDir;
  const now = options.now ?? new Date();
  const budget = unitBudget(input.horizon, input.sittingMinutes);

  const verifiedSources: CourseUnitSource[] = [];
  const rejectedSources: RejectedSource[] = [];
  const seenResourceIds = new Set<string>();

  const urls = (input.urls ?? [])
    .map((u) => u.trim())
    .filter(Boolean)
    .slice(0, 8);

  if (urls.length) {
    const results = await Promise.allSettled(
      urls.map((url) =>
        importResource(
          { url },
          { dataDir, fetchFn: options.fetchImpl },
        ),
      ),
    );
    results.forEach((result, i) => {
      if (result.status === "fulfilled") {
        const imported = result.value;
        seenResourceIds.add(imported.id);
        verifiedSources.push({
          title: imported.title,
          publishedAt: imported.publishedAt,
          resourceId: imported.id,
          url: imported.canonicalUrl ?? urls[i],
        });
      } else {
        const reason = result.reason instanceof Error ? result.reason.message : "Could not import this URL.";
        rejectedSources.push({ url: urls[i], reason });
      }
    });
  }

  const library = await scanLibrary(booksDir, dataDir).catch(() => []);
  const explicitIds = new Set(input.bookIds ?? []);
  const goalTokens = tokenize(input.goal);

  const scoredLibrary = library
    .filter((entry) => !seenResourceIds.has(entry.id))
    .map((entry) => {
      const explicit = explicitIds.has(entry.id);
      const hay = `${entry.fileTitle} ${entry.fileAuthor ?? ""}`.toLowerCase();
      const hits = goalTokens.reduce((sum, tok) => sum + (hay.includes(tok) ? 1 : 0), 0);
      return { entry, score: (explicit ? 100 : 0) + hits };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  for (const { entry } of scoredLibrary) {
    let publishedAt = normalizePublishedAt(entry.modifiedAt) ?? now.toISOString().slice(0, 10);
    let url: string | null = null;
    const absPath = absPathFor(entry.relPath, dataDir, booksDir);
    if (entry.format === "md" && absPath) {
      const payload = await readResourcePayload(entry.id, absPath, dataDir).catch(() => null);
      if (payload?.parsed.meta.publishedAt) {
        publishedAt = normalizePublishedAt(payload.parsed.meta.publishedAt) ?? publishedAt;
      }
      if (payload?.parsed.meta.canonicalUrl) url = payload.parsed.meta.canonicalUrl;
    }
    seenResourceIds.add(entry.id);
    verifiedSources.push({
      title: entry.fileTitle,
      publishedAt,
      resourceId: entry.id,
      url,
    });
  }

  // Extract section headings from verified markdown sources to seed concrete unit titles & concepts.
  const fullLibrary = await scanLibrary(booksDir, dataDir).catch(() => library);
  const discoveredTopics: { title: string; concepts: string[]; source: CourseUnitSource }[] = [];
  for (const source of verifiedSources) {
    if (!source.resourceId) continue;
    const entry = fullLibrary.find((b) => b.id === source.resourceId);
    if (!entry || entry.format !== "md") continue;
    const absPath = absPathFor(entry.relPath, dataDir, booksDir);
    if (!absPath) continue;
    const payload = await readResourcePayload(entry.id, absPath, dataDir).catch(() => null);
    if (!payload) continue;
    const headings = payload.parsed.blocks.filter(
      (b) => b.kind === "heading" && (b.headingLevel ?? 2) <= 2 && b.text.trim().length > 2,
    );
    for (const h of headings) {
      const words = tokenize(h.text);
      discoveredTopics.push({
        title: h.text.trim(),
        concepts: words.length ? words.slice(0, 4).map((w) => w.charAt(0).toUpperCase() + w.slice(1)) : [h.text.trim()],
        source,
      });
    }
  }

  const courseName = deriveCourseName(input.goal);
  const unitCount = Math.max(
    2,
    Math.min(
      budget.unitCount,
      discoveredTopics.length >= 2 ? Math.min(discoveredTopics.length, budget.unitCount) : budget.unitCount,
    ),
  );

  const defaultArc = [
    { suffix: "Core Mental Model & Problem", concepts: ["Core mechanism", "Key trade-off", "Failure mode"] },
    { suffix: "Architecture & Key Mechanics", concepts: ["Data flow", "Design constraints", "Edge cases"] },
    { suffix: "Practical Application & Trade-offs", concepts: ["Implementation pattern", "Evaluation", "Performance"] },
    { suffix: "Modern Patterns & Updates", concepts: ["Recent shifts", "Benchmarks", "Production limits"] },
    { suffix: "Debugging & Failure Modes", concepts: ["Root cause", "Diagnostics", "Mitigations"] },
    { suffix: "Scaling & System Design", concepts: ["Latency", "Reliability", "Cost trade-offs"] },
    { suffix: "Deep Derivations & Primary Sources", concepts: ["Formal model", "Assumptions", "Proofs"] },
    { suffix: "Synthesis & Transfer", concepts: ["Cross-domain transfer", "Capstone decision", "Review"] },
  ];

  const units: CourseUnit[] = [];
  for (let i = 0; i < unitCount; i++) {
    const topic = discoveredTopics[i];
    const fallback = defaultArc[i % defaultArc.length];
    const unitTitle = topic ? topic.title : `${courseName}: ${fallback.suffix}`;
    const concepts = topic ? [...new Set([topic.title, ...topic.concepts])].slice(0, 4) : fallback.concepts;
    const unitSources = topic
      ? [topic.source, ...verifiedSources.filter((s) => s.resourceId !== topic.source.resourceId).slice(0, 2)]
      : verifiedSources.slice(0, 3);

    const predictionPrompt =
      input.depth === "beginner"
        ? `Before reading, what problem do you think "${unitTitle}" is trying to solve, and what breaks without it?`
        : input.depth === "advanced"
          ? `Before reading, what is the main failure mode or trade-off in "${unitTitle}", and how would you measure it?`
          : `Before reading, how do you expect "${unitTitle}" to work, and what trade-off does it introduce?`;

    units.push({
      title: unitTitle,
      concepts,
      weeks: input.horizon === "sprint" ? 0.5 : 1,
      readings: [],
      predictionPrompt,
      predictionAnswerHint: `Answered in Section 1 of Unit ${i + 1}: "${unitTitle}".`,
      estimatedMinutes: input.sittingMinutes,
      sources: unitSources,
      status: "pending",
    });
  }

  const books: CourseBook[] = verifiedSources.map((source, index) => ({
    key: `src-${index + 1}`,
    title: source.title,
    author: null,
    edition: source.publishedAt ? source.publishedAt.slice(0, 4) : null,
    bookId: source.resourceId,
  }));

  return {
    name: courseName,
    goal: input.goal.trim(),
    depth: input.depth,
    horizon: input.horizon,
    sittingMinutes: input.sittingMinutes,
    budget,
    verifiedSources,
    rejectedSources,
    books,
    units,
  };
};

interface CompiledExcerpt {
  source: CourseUnitSource;
  heading: string;
  excerpt: string;
  quote: string;
}

const collectExcerptsForUnit = async (
  unit: CourseUnit,
  budget: UnitBudget,
  dataDir: string,
  booksDir: string | null,
): Promise<CompiledExcerpt[]> => {
  const sources = unit.sources ?? [];
  if (!sources.length) return [];

  const library = await scanLibrary(booksDir, dataDir).catch(() => []);
  const byId = new Map(library.map((entry) => [entry.id, entry]));
  const keywords = new Set([...tokenize(unit.title), ...unit.concepts.flatMap(tokenize)]);
  const maxExcerptWords = Math.max(90, Math.floor(budget.targetWordsPerUnit / Math.max(1, Math.min(sources.length, 3))));

  const excerpts: CompiledExcerpt[] = [];
  for (const source of sources.slice(0, 4)) {
    if (!source.resourceId) continue;
    const entry = byId.get(source.resourceId);
    if (!entry) continue;
    const absPath = absPathFor(entry.relPath, dataDir, booksDir);
    if (!absPath) continue;

    if (entry.format === "md") {
      const payload = await readResourcePayload(entry.id, absPath, dataDir).catch(() => null);
      if (!payload) continue;
      const chunks = chunkMarkdownByAst(payload.parsed.body, maxExcerptWords).filter(
        (chunk) => chunk.text.replace(/^#+\s+.*$/gm, "").trim().length > 0,
      );
      if (!chunks.length) continue;
      const ranked = chunks
        .map((chunk) => {
          const lower = `${chunk.heading ?? ""} ${chunk.text}`.toLowerCase();
          let score = 0;
          for (const kw of keywords) if (lower.includes(kw)) score += 2;
          return { chunk, score };
        })
        .sort((a, b) => b.score - a.score);
      const best = ranked[0].chunk;
      const cleaned = truncateToWords(best.text.replace(/^#+\s+.*$/gm, "").trim(), maxExcerptWords);
      if (!cleaned) continue;
      const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0] ?? cleaned.slice(0, 180);
      excerpts.push({
        source,
        heading: best.heading ?? source.title,
        excerpt: cleaned,
        quote: firstSentence.slice(0, 220),
      });
    } else {
      const text = await bookText(entry.id, { extract: true, root: booksDir, dataDir }).catch(() => null);
      const firstBlock = text?.blocks.find((b) => b.text.trim().length > 40);
      if (!firstBlock) continue;
      const cleaned = truncateToWords(firstBlock.text, maxExcerptWords);
      excerpts.push({
        source,
        heading: firstBlock.chapter ?? source.title,
        excerpt: cleaned,
        quote: cleaned.slice(0, 220),
      });
    }
  }
  return excerpts;
};

/**
 * Generates pre-computed Glances for a compiled Unit (`data/glances/<id>.json`),
 * tagging `Kind: core` for Unit concepts and `Kind: background` for supporting terms.
 */
const buildUnitGlances = (
  unit: CourseUnit,
  excerpts: readonly CompiledExcerpt[],
  depth: CourseDepth,
): Record<string, string> => {
  const glances: Record<string, string> = {};
  const baseMeaning = (term: string, kind: "core" | "background"): string => {
    const matching = excerpts.find((e) => e.excerpt.toLowerCase().includes(term.toLowerCase()));
    if (matching) {
      const sentence = matching.excerpt
        .split(/(?<=[.!?])\s+/)
        .find((s) => s.toLowerCase().includes(term.toLowerCase()));
      if (sentence && sentence.length <= 220) return sentence.trim();
    }
    if (kind === "core") {
      return depth === "advanced"
        ? `Core mechanism in "${unit.title}": examine its invariants, failure modes, and trade-offs.`
        : `Core concept in "${unit.title}" tested in the end-of-unit check.`;
    }
    return `Supporting term referenced in "${unit.title}".`;
  };

  for (const concept of unit.concepts.slice(0, 6)) {
    const term = concept.trim();
    if (!term || term.length < 3) continue;
    const meaning = baseMeaning(term, "core");
    glances[term.toLowerCase()] = `Kind: core\n${meaning}`;
  }

  const seen = new Set(Object.keys(glances));
  for (const ex of excerpts) {
    const candidates = ex.excerpt.match(/\b[A-Z][a-zA-Z0-9-]{3,}\b/g) ?? [];
    for (const raw of candidates) {
      const key = raw.toLowerCase();
      if (seen.has(key) || STOPWORDS.has(key) || seen.size >= 10) continue;
      seen.add(key);
      glances[key] = `Kind: background\n${baseMeaning(raw, "background")}`;
    }
  }
  return glances;
};

/**
 * Pre-writes 4-5 grounded check questions for a compiled Unit, running `verifyItem` when a provider is available.
 */
const buildUnitQuiz = async (
  unit: CourseUnit,
  unitMarkdown: string,
  now: Date,
  options: CompilerOptions,
): Promise<ChapterQuiz> => {
  const parsed = parseMarkdownResource(unitMarkdown);
  const candidates: QuizQuestion[] = [];
  const verifiedAt = now.toISOString();

  const contentBlocks = parsed.blocks.filter((b) => b.kind === "paragraph" || b.kind === "list");
  const sectionTitles = parsed.blocks.filter((b) => b.kind === "heading").map((b) => b.text);

  contentBlocks.forEach((block, index) => {
    const sentences = block.text
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.replace(/\[([^\]]+)\]\(#cite-\d+\)/g, "$1").trim())
      .filter((s) => s.length >= 35 && s.length <= 320);
    if (!sentences.length) return;
    const lead = sentences[0];
    const sectionLabel = block.heading ?? unit.title;
    const anchor = {
      kind: "md" as const,
      heading: block.heading,
      block: block.index,
      start: 0,
      end: Math.min(lead.length, block.text.length),
    };
    candidates.push({
      id: randomUUID(),
      kind: index % 2 === 1 ? "why" : "recall",
      question:
        index % 2 === 1
          ? `Why does "${sectionLabel}" matter in ${unit.title}?`
          : `What is the key mechanism or claim in "${sectionLabel}"?`,
      answer: lead,
      anchor,
      quote: lead,
      verifiedAt,
    });
  });

  // Ensure at least 4 questions with at least one "why" question.
  const fallbackBlock = contentBlocks[0] ?? parsed.blocks[0];
  for (const concept of unit.concepts) {
    if (candidates.length >= 5) break;
    const quote = (fallbackBlock?.text ?? unit.title).slice(0, 200);
    const anchor = {
      kind: "md" as const,
      heading: fallbackBlock?.heading ?? unit.title,
      block: fallbackBlock?.index ?? 0,
      start: 0,
      end: quote.length,
    };
    candidates.push({
      id: randomUUID(),
      kind: candidates.some((c) => c.kind === "why") ? "recall" : "why",
      question: `How does "${concept}" work in the context of ${unit.title}?`,
      answer: `In ${unit.title}, ${concept} is addressed directly in the unit notes: ${quote}`,
      anchor,
      quote,
      verifiedAt,
    });
  }

  let finalQuestions = candidates.slice(0, 5);

  if (options.verifyProvider) {
    const controller = new AbortController();
    const verified: QuizQuestion[] = [];
    for (const q of finalQuestions) {
      const check = await checked(
        options.verifyProvider,
        { question: q.question, expected: q.answer, passage: unitMarkdown },
        options.verifyModel ?? null,
        controller.signal,
      );
      if (isVerified(check)) verified.push(q);
    }
    if (verified.length >= 3) finalQuestions = verified;
  }

  return {
    chapter: unit.title,
    labels: [unit.title, ...sectionTitles],
    questions: finalQuestions,
    createdAt: verifiedAt,
    attempts: [],
  };
};

/**
 * Compiles one Course Unit into a verified `.md` Resource with:
 * - Curated Pareto excerpts + `#cite-n` citations within word budget
 * - Parallel pre-generated Glances (`Kind: core` + `Kind: background`)
 * - Parallel pre-written end-of-unit check questions (verified when provider is supplied)
 * - Parallel Obsidian mirror to `NOTES_DIR/Courses/<Course>/<nn-Unit>.md`
 */
export const compileUnit = async (
  course: Course,
  unitIndex: number,
  options: CompilerOptions = {},
): Promise<{ resourceId: BookId; relPath: string; vaultFile: string | null }> => {
  const config = getConfig();
  const dataDir = options.dataDir ?? config.dataDir;
  const booksDir = options.booksDir !== undefined ? options.booksDir : config.booksDir;
  const notesDir = options.notesDir !== undefined ? options.notesDir : config.notesDir;
  const now = options.now ?? new Date();

  const unit = course.units[unitIndex];
  if (!unit) throw new Error(`Unit ${unitIndex + 1} does not exist in course ${course.id}.`);

  const depth: CourseDepth = course.depth ?? "intermediate";
  const horizon: CourseHorizon = course.horizon ?? "focused";
  const sittingMinutes: SittingMinutes = course.sittingMinutes ?? 30;
  const budget = unitBudget(horizon, sittingMinutes);

  const excerpts = await collectExcerptsForUnit(unit, budget, dataDir, booksDir);
  const slug = slugify(`${course.name}-unit-${String(unitIndex + 1).padStart(2, "0")}-${unit.title}`);
  const relPath = path.posix.join("resources", slug, "source.md");
  const resourceId = resourceIdOf(slug);

  const citations: ResourceCitation[] = excerpts.map((ex, i) => ({
    number: i + 1,
    title: ex.source.title,
    author: null,
    publishedAt: ex.source.publishedAt,
    url: ex.source.url,
    resourceId: ex.source.resourceId,
    anchor: null,
    quote: ex.quote,
    verifiedSnapshot: Boolean(ex.source.resourceId),
  }));

  // Detect freshness bridge note if a newer Snapshot supersedes an older one in this Unit.
  const years = excerpts
    .map((ex, idx) => ({ year: yearOf(ex.source.publishedAt), title: ex.source.title, index: idx + 1 }))
    .filter((entry): entry is { year: number; title: string; index: number } => entry.year !== null)
    .sort((a, b) => a.year - b.year);
  const freshnessBridge =
    years.length >= 2 && years[years.length - 1].year > years[0].year
      ? `> **Updated since ${years[0].year}:** Newer primary source [${years[years.length - 1].title} (${years[years.length - 1].year})](#cite-${years[years.length - 1].index}) updates earlier framing from ${years[0].year}.`
      : null;

  const publishedAt = normalizePublishedAt(now.toISOString()) ?? now.toISOString().slice(0, 10);
  const unitTitleFull = `Unit ${unitIndex + 1}: ${unit.title}`;
  const lines: string[] = [
    "---",
    `title: ${JSON.stringify(unitTitleFull)}`,
    `kind: "unit"`,
    `author: ${JSON.stringify(`Margo Course · ${course.name}`)}`,
    `publishedAt: ${JSON.stringify(publishedAt)}`,
    `courseId: ${JSON.stringify(course.id)}`,
    `unitIndex: ${unitIndex}`,
    `depth: ${JSON.stringify(depth)}`,
    `horizon: ${JSON.stringify(horizon)}`,
    "---",
    "",
    `# ${unitTitleFull}`,
    "",
    `> ${depthGuidance(depth)}`,
    "",
  ];

  if (freshnessBridge) {
    lines.push(freshnessBridge, "");
  }

  let usedWords = wordCount(lines.join("\n"));

  if (excerpts.length) {
    excerpts.forEach((ex, i) => {
      const remaining = Math.max(80, budget.maxWordsPerUnit - usedWords);
      const bounded = truncateToWords(ex.excerpt, remaining);
      const citeNum = i + 1;
      lines.push(
        `## ${ex.heading}`,
        "",
        `${bounded} [${ex.source.title} (${ex.source.publishedAt.slice(0, 4)})](#cite-${citeNum})`,
        "",
      );
      usedWords += wordCount(bounded) + 12;
    });
  } else {
    lines.push(
      `## Core Concepts`,
      "",
      `This Unit focuses on ${unit.concepts.join(", ")}. Read each concept carefully and test your understanding in the end-of-unit check.`,
      "",
    );
  }

  lines.push(
    "## Key Takeaways",
    "",
    ...unit.concepts.map((concept, idx) => {
      const citeSuffix = citations.length ? ` [source](#cite-${(idx % citations.length) + 1})` : "";
      return `- **${concept}:** Core concept required before moving to the next Unit.${citeSuffix}`;
    }),
    "",
  );

  const unitMarkdown = lines.join("\n");
  const absSourcePath = path.join(/*turbopackIgnore: true*/ dataDir, "resources", slug, "source.md");
  const absMetaPath = path.join(/*turbopackIgnore: true*/ dataDir, "resources", slug, "meta.json");
  const absGlancePath = path.join(/*turbopackIgnore: true*/ dataDir, "glances", `${resourceId}.json`);

  const sidecarMeta = {
    title: unitTitleFull,
    author: `Margo Course · ${course.name}`,
    publishedAt,
    citations,
  };
  const glances = buildUnitGlances(unit, excerpts, depth);

  // Run source write, meta write, Glance write, Quiz build, and Obsidian vault mirror in parallel!
  const [, , , unitQuiz, vaultStatus] = await Promise.all([
    writeFileAtomic(absSourcePath, unitMarkdown),
    writeFileAtomic(absMetaPath, JSON.stringify(sidecarMeta, null, 2)),
    writeFileAtomic(absGlancePath, JSON.stringify(glances, null, 2)),
    buildUnitQuiz(unit, unitMarkdown, now, options),
    writeCourseUnitVault(notesDir, course.name, unitIndex, unit.title, unitMarkdown),
  ]);

  await updateBookState(
    resourceId,
    (state) => ({
      ...state,
      meta: {
        title: unitTitleFull,
        author: `Margo Course · ${course.name}`,
        format: "md",
        relPath,
      },
      quizzes: state.quizzes.some((q) => q.chapter === unitQuiz.chapter)
        ? state.quizzes.map((q) => (q.chapter === unitQuiz.chapter ? unitQuiz : q))
        : [...state.quizzes, unitQuiz],
    }),
    dataDir,
  );

  // Trigger BM25 indexing so the compiled Unit is immediately searchable.
  await bookText(resourceId, { extract: true, root: booksDir, dataDir }).catch(() => undefined);

  // Update the Course record with the compiled Unit resourceId and ready status.
  const unitBookKey = `unit-${unitIndex + 1}`;
  await updateCourses(
    (current) => ({
      ...current,
      courses: current.courses.map((c) => {
        if (c.id !== course.id) return c;
        const hasBook = c.books.some((b) => b.key === unitBookKey);
        const nextBooks: CourseBook[] = hasBook
          ? c.books.map((b) => (b.key === unitBookKey ? { ...b, bookId: resourceId } : b))
          : [
              ...c.books,
              {
                key: unitBookKey,
                title: unitTitleFull,
                author: "Margo Course",
                edition: publishedAt.slice(0, 4),
                bookId: resourceId,
              },
            ];
        const nextUnits = c.units.map((u, idx) =>
          idx === unitIndex
            ? {
                ...u,
                unitResourceId: resourceId,
                status: "ready" as const,
                readings: [{ book: unitBookKey, chapters: [{ title: u.title, inBook: true }] }],
              }
            : u,
        );
        return { ...c, books: nextBooks, units: nextUnits, updatedAt: new Date().toISOString() };
      }),
    }),
    dataDir,
  );

  return {
    resourceId,
    relPath,
    vaultFile: vaultStatus.state === "written" ? vaultStatus.file : null,
  };
};

/**
 * Creates a Course from a structured draft, compiles Unit 1 immediately (Unit-1-first),
 * and schedules Units 2..N in the background (or awaits all when `compileAllNow: true`).
 */
export const createAndCompileCourse = async (
  draft: CourseDraftResult,
  options: CompilerOptions = {},
): Promise<{ course: Course; unit1ResourceId: BookId }> => {
  const config = getConfig();
  const dataDir = options.dataDir ?? config.dataDir;
  const now = (options.now ?? new Date()).toISOString();

  const courseId = randomUUID();
  const initialCourse: Course = {
    id: courseId,
    planId: null,
    name: draft.name,
    goal: draft.goal,
    level: draft.depth,
    depth: draft.depth,
    horizon: draft.horizon,
    sittingMinutes: draft.sittingMinutes,
    weeklyHours: Math.round(((draft.sittingMinutes * 5) / 60) * 10) / 10,
    timeline:
      draft.horizon === "sprint"
        ? "2–4 hours"
        : draft.horizon === "focused"
          ? "1–2 weeks"
          : "1+ month",
    books: draft.books,
    units: draft.units.map((unit, i) => ({
      ...unit,
      status: i === 0 ? "compiling" : "pending",
    })),
    createdAt: now,
    updatedAt: now,
  };

  await updateCourses(
    (current) => ({
      ...current,
      courses: [...current.courses, initialCourse],
    }),
    dataDir,
  );

  // Compile Unit 1 first so the Learner starts reading immediately.
  const unit1 = await compileUnit(initialCourse, 0, options);

  const compileRemaining = async () => {
    for (let i = 1; i < initialCourse.units.length; i++) {
      try {
        await compileUnit(initialCourse, i, options);
      } catch (error) {
        console.error(`Background compile failed for course ${courseId} unit ${i + 1}:`, error);
        await updateCourses(
          (current) => ({
            ...current,
            courses: current.courses.map((c) =>
              c.id === courseId
                ? {
                    ...c,
                    units: c.units.map((u, idx) => (idx === i ? { ...u, status: "failed" as const } : u)),
                  }
                : c,
            ),
          }),
          dataDir,
        ).catch(() => undefined);
      }
    }
  };

  if (options.compileAllNow) {
    await compileRemaining();
  } else if (initialCourse.units.length > 1) {
    void compileRemaining();
  }

  let latestCourse = initialCourse;
  await updateCourses((current) => {
    const found = current.courses.find((c) => c.id === courseId);
    if (found) latestCourse = found;
    return current;
  }, dataDir);

  return { course: latestCourse, unit1ResourceId: unit1.resourceId };
};
