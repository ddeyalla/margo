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
import { firstObject } from "@/lib/shared/json";
import { parseMarkdownResource, type ResourceCitation } from "@/lib/shared/markdown-resource";
import { normalizePublishedAt } from "@/lib/shared/resource-validator";
import type { ChapterQuiz, QuizQuestion } from "@/lib/shared/quiz";
import type { BookId } from "@/lib/shared/types";
import { checked, isVerified } from "./check/verify";
import { getConfig } from "./config";
import { updateCourses } from "./courses/store";
import { scanLibrary } from "./library";
import { readResourcePayload, resourceIdOf } from "./resources";
import { importResource } from "./scrape";
import { bookText } from "./search/index";
import { readSettings } from "./settings";
import { updateBookState, writeFileAtomic } from "./store";
import { modelFor, PROVIDERS } from "./tutor/providers";
import { structured } from "./tutor/structured";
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
  /** Optional provider for Course outline + Unit synthesis. Undefined auto-loads from settings outside tests; null disables AI synthesis. */
  synthesizeProvider?: Provider | null;
  synthesizeModel?: string | null;
  /** Optional model provider for verifyItem; when omitted, deterministic grounded checks are used. */
  verifyProvider?: Provider | null;
  verifyModel?: string | null;
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "about", "learn", "want", "how",
  "what", "why", "when", "where", "your", "their", "have", "will", "using", "guide", "intro",
  "introduction", "overview", "basics", "fundamentals", "complete", "course", "study", "which",
  "there", "these", "those", "would", "could", "should", "being", "other", "more", "than",
  "then", "also", "only", "over", "under", "each", "both", "such", "when", "while", "after",
  "before", "between", "through", "during", "without", "within", "along", "across", "behind",
]);

const FRONTMATTER_HEADING_RE =
  /^(?:copyright|title\s*page|half\s*title|table\s*of\s*contents|contents|preface|foreword|dedication|acknowledg(?:e)?ments?|about\s+the\s+author|colophon|index|glossary|appendix|bibliography|references|cover|imprint|legal|license|disclaimer|endorsements?|praise\s+for)\b/i;

const FRONTMATTER_TEXT_RE =
  /\b(?:all\s+rights\s+reserved|isbn[\s:-]*97[89]|library\s+of\s+congress|no\s+part\s+of\s+this\s+(?:book|publication)\s+may\s+be\s+reproduced|printed\s+in\s+the\s+united\s+states|first\s+edition\s+\d{4})\b/i;

const URL_IN_TEXT_RE = /https?:\/\/[^\s<>()]+/gi;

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
    .slice(0, 40) || "unit";

const humanizeUrl = (rawUrl: string): string => {
  try {
    const parsed = new URL(rawUrl);
    const segments = parsed.pathname
      .split("/")
      .map((s) => s.trim())
      .filter((s) => s && !["spaces", "blob", "main", "master", "raw", "abs", "html", "docs", "wiki"].includes(s.toLowerCase()));
    const tail = segments[segments.length - 1] ?? parsed.hostname.replace(/^www\./, "");
    const words = tail
      .replace(/\.(?:md|mdx|html|htm|pdf|txt)$/i, "")
      .replace(/[-_]+/g, " ")
      .trim();
    if (words) return words.replace(/\b\w/g, (ch) => ch.toUpperCase());
  } catch {
    /* ignore */
  }
  return "Web Resource";
};

const extractUrlsAndCleanGoal = (goal: string, explicitUrls: readonly string[] = []): { cleanGoal: string; urls: string[] } => {
  const embedded = goal.match(URL_IN_TEXT_RE) ?? [];
  const allUrls = [...new Set([...explicitUrls.map((u) => u.trim()), ...embedded.map((u) => u.replace(/[.,;!?]+$/, ""))])].filter(Boolean);
  const stripped = goal.replace(URL_IN_TEXT_RE, " ").replace(/\s+/g, " ").trim();
  return { cleanGoal: stripped, urls: allUrls.slice(0, 8) };
};

const truncateToWords = (text: string, maxWords: number): string => {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  const sliced = words.slice(0, maxWords).join(" ");
  const lastPeriod = Math.max(sliced.lastIndexOf(". "), sliced.lastIndexOf("? "), sliced.lastIndexOf("! "));
  if (lastPeriod > sliced.length * 0.6) return sliced.slice(0, lastPeriod + 1).trim();
  return `${sliced.replace(/[,;:\s]+$/, "")}.`;
};

const deriveCourseName = (cleanGoal: string, verifiedSources: readonly CourseUnitSource[], urls: readonly string[]): string => {
  const cleaned = cleanGoal
    .replace(/^(?:i want to learn|learn|teach me|study|understand|master)\s+/i, "")
    .replace(/[.?!]+$/, "")
    .trim();
  if (cleaned && !/^https?:\/\//i.test(cleaned)) {
    const titled = cleaned.length <= 4 ? cleaned.toUpperCase() : cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return titled.slice(0, 80);
  }
  if (verifiedSources[0]?.title) return verifiedSources[0].title.slice(0, 80);
  if (urls[0]) return humanizeUrl(urls[0]).slice(0, 80);
  return "Custom Course";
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

const isFrontmatterSection = (heading: string | null, body: string): boolean => {
  if (heading && FRONTMATTER_HEADING_RE.test(heading.trim())) return true;
  if (FRONTMATTER_TEXT_RE.test(body)) return true;
  return false;
};

interface SubstantiveSection {
  source: CourseUnitSource;
  heading: string;
  body: string;
  words: number;
}

/**
 * Extracts real, non-frontmatter sections (skipping copyright, TOC, preface, short stubs)
 * from BOTH Markdown Snapshots and local EPUB/PDF Books.
 */
const extractSubstantiveSections = async (
  sources: readonly CourseUnitSource[],
  dataDir: string,
  booksDir: string | null,
): Promise<SubstantiveSection[]> => {
  if (!sources.length) return [];
  const library = await scanLibrary(booksDir, dataDir).catch(() => []);
  const byId = new Map(library.map((entry) => [entry.id, entry]));
  const sections: SubstantiveSection[] = [];

  for (const source of sources) {
    if (!source.resourceId) continue;
    const entry = byId.get(source.resourceId);
    if (!entry) continue;
    const absPath = absPathFor(entry.relPath, dataDir, booksDir);
    if (!absPath) continue;

    if (entry.format === "md") {
      const payload = await readResourcePayload(entry.id, absPath, dataDir).catch(() => null);
      if (!payload) continue;
      let currentHeading: string | null = null;
      let parts: string[] = [];

      const flush = () => {
        const body = parts.join("\n\n").trim();
        const heading = currentHeading ?? source.title;
        const wc = wordCount(body);
        if (wc >= 35 && !isFrontmatterSection(heading, body)) {
          sections.push({ source, heading, body, words: wc });
        }
        parts = [];
      };

      for (const block of payload.parsed.blocks) {
        if (block.kind === "heading" && (block.headingLevel ?? 2) <= 2) {
          flush();
          currentHeading = block.text.trim();
        } else if (block.kind !== "hr") {
          const text = block.raw.trim();
          if (text) parts.push(text);
        }
      }
      flush();
    } else {
      const text = await bookText(entry.id, { extract: true, root: booksDir, dataDir }).catch(() => null);
      if (!text?.blocks.length) continue;
      const byChapter = new Map<string, string[]>();
      const chapterOrder: string[] = [];
      for (const block of text.blocks) {
        const ch = (block.chapter ?? source.title).trim();
        const trimmed = block.text.trim();
        if (trimmed.length < 30) continue;
        if (!byChapter.has(ch)) {
          byChapter.set(ch, []);
          chapterOrder.push(ch);
        }
        const bucket = byChapter.get(ch)!;
        if (bucket.length < 18) bucket.push(trimmed);
      }
      for (const ch of chapterOrder) {
        const body = (byChapter.get(ch) ?? []).join("\n\n").trim();
        const wc = wordCount(body);
        if (wc >= 60 && !isFrontmatterSection(ch, body)) {
          sections.push({ source, heading: ch, body, words: wc });
        }
        if (sections.length >= 24) break;
      }
    }
  }
  return sections;
};

/** Resolves the AI provider for Course synthesis unless explicitly disabled (`null`) or running inside Vitest without an explicit mock. */
const resolveSynthesizer = async (
  options: CompilerOptions,
): Promise<{ provider: Provider; model: string | null } | null> => {
  if (options.synthesizeProvider === null) return null;
  if (options.synthesizeProvider) {
    return { provider: options.synthesizeProvider, model: options.synthesizeModel ?? null };
  }
  if (process.env.VITEST !== undefined || process.env.NODE_ENV === "test") return null;
  try {
    const settings = await readSettings();
    if (!settings.provider) return null;
    const provider = PROVIDERS[settings.provider];
    if (!provider) return null;
    return { provider, model: modelFor(settings.models, settings.provider) };
  } catch {
    return null;
  }
};

interface AiOutlineUnit {
  title: string;
  concepts: string[];
  predictionPrompt: string;
  predictionAnswerHint: string;
}

interface AiOutlineResult {
  name: string;
  units: AiOutlineUnit[];
}

const OUTLINE_SYSTEM = `You design tight, high-signal, domain-specific learning courses.
Reply with ONLY one valid JSON object matching this exact schema:
{
  "name": "Clean human course title (never a URL)",
  "units": [
    {
      "title": "Concrete domain-specific unit title",
      "concepts": ["3 to 4 concrete technical concepts in this unit"],
      "predictionPrompt": "One concrete domain-specific question the learner can guess in 1 line before reading",
      "predictionAnswerHint": "Short note saying which section answers it"
    }
  ]
}
Rules:
- Never use generic filler titles like "Core Mental Model & Problem" or "Architecture & Key Mechanics".
- Every unit must cover a distinct part of the subject with zero overlap.
- Calibrate concepts and prediction prompts to the learner's Depth (beginner, intermediate, or advanced).`;

const parseAiOutline = (reply: string, expectedMin: number): AiOutlineResult | string => {
  const json = firstObject(reply);
  if (!json) return "No JSON object found.";
  try {
    const parsed = JSON.parse(json) as { name?: unknown; units?: unknown };
    const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
    if (!name || /^https?:\/\//i.test(name)) return 'Need a clean non-URL "name".';
    if (!Array.isArray(parsed.units) || parsed.units.length < expectedMin) {
      return `Need at least ${expectedMin} units in "units".`;
    }
    const units: AiOutlineUnit[] = [];
    for (const raw of parsed.units) {
      const u = (raw ?? {}) as Record<string, unknown>;
      const title = typeof u.title === "string" ? u.title.trim() : "";
      const concepts = Array.isArray(u.concepts)
        ? u.concepts.filter((c): c is string => typeof c === "string" && c.trim().length > 1).map((c) => c.trim()).slice(0, 5)
        : [];
      const predictionPrompt = typeof u.predictionPrompt === "string" ? u.predictionPrompt.trim() : "";
      const predictionAnswerHint = typeof u.predictionAnswerHint === "string" ? u.predictionAnswerHint.trim() : "";
      if (!title || concepts.length < 2 || !predictionPrompt) return "Each unit needs title, >= 2 concepts, and predictionPrompt.";
      units.push({
        title,
        concepts,
        predictionPrompt,
        predictionAnswerHint: predictionAnswerHint || `Answered in Section 1 of "${title}".`,
      });
    }
    return { name, units };
  } catch (error) {
    return `Invalid JSON: ${error instanceof Error ? error.message : "parse error"}`;
  }
};

/**
 * Drafts a structured Course outline from the 1-card `/plan` intake:
 * 1. Auto-extracts any URL pasted into `goal` OR `urls` and validates via Slice A2 `importResource`.
 * 2. Matches existing local Books/Resources and extracts substantive non-frontmatter chapters/sections.
 * 3. Uses the configured AI provider (when available) or substantive source headings to build a clean, domain-specific outline.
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

  const { cleanGoal, urls } = extractUrlsAndCleanGoal(input.goal, input.urls);

  const verifiedSources: CourseUnitSource[] = [];
  const rejectedSources: RejectedSource[] = [];
  const seenResourceIds = new Set<string>();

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
  const goalTokens = tokenize(cleanGoal || verifiedSources.map((s) => s.title).join(" "));

  const scoredLibrary = library
    .filter((entry) => !seenResourceIds.has(entry.id))
    .map((entry) => {
      const explicit = explicitIds.has(entry.id);
      const hayTokens = new Set(tokenize(`${entry.fileTitle} ${entry.fileAuthor ?? ""}`));
      const hits = goalTokens.reduce((sum, tok) => sum + (hayTokens.has(tok) ? 1 : 0), 0);
      return { entry, score: (explicit ? 100 : 0) + hits };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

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

  const substantiveSections = await extractSubstantiveSections(verifiedSources, dataDir, booksDir);
  let courseName = deriveCourseName(cleanGoal, verifiedSources, urls);
  const desiredCount = Math.max(
    2,
    Math.min(
      budget.unitCount,
      substantiveSections.length >= 2 ? Math.min(substantiveSections.length, budget.unitCount) : budget.unitCount,
    ),
  );

  // Try AI provider synthesis for rich, domain-specific outline when available.
  let aiOutline: AiOutlineResult | null = null;
  const synthesizer = await resolveSynthesizer(options);
  if (synthesizer) {
    const sourceDigest = substantiveSections
      .slice(0, 12)
      .map((s, idx) => `[${idx + 1}] (${s.source.title}, ${s.source.publishedAt.slice(0, 4)}) ${s.heading}: ${truncateToWords(s.body, 45)}`)
      .join("\n");
    const request = [
      "COURSE_OUTLINE_TASK",
      `Goal: ${cleanGoal || courseName}`,
      `Depth: ${input.depth} (${depthGuidance(input.depth)})`,
      `Horizon: ${input.horizon} (${desiredCount} units, ${input.sittingMinutes} min/unit)`,
      sourceDigest ? `Verified source sections:\n${sourceDigest}` : "No external source files attached; design the course from core domain fundamentals.",
      `Design exactly ${desiredCount} distinct, non-overlapping units.`,
    ].join("\n\n");
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 35_000);
      try {
        aiOutline = await structured(
          synthesizer.provider,
          {
            system: OUTLINE_SYSTEM,
            request,
            parse: (reply) => parseAiOutline(reply, 2),
            failure: "Could not read course outline.",
          },
          synthesizer.model,
          controller.signal,
        );
      } finally {
        clearTimeout(timer);
      }
    } catch {
      aiOutline = null;
    }
  }

  if (aiOutline) {
    courseName = aiOutline.name;
  }

  const units: CourseUnit[] = [];
  if (aiOutline) {
    aiOutline.units.slice(0, budget.unitCount).forEach((u) => {
      const matchedSources = verifiedSources.length ? verifiedSources.slice(0, 3) : [];
      units.push({
        title: u.title,
        concepts: u.concepts,
        weeks: input.horizon === "sprint" ? 0.5 : 1,
        readings: [],
        predictionPrompt: u.predictionPrompt,
        predictionAnswerHint: u.predictionAnswerHint,
        estimatedMinutes: input.sittingMinutes,
        sources: matchedSources,
        status: "pending",
      });
    });
  } else if (substantiveSections.length >= 2) {
    // Group substantive sections cleanly across `desiredCount` distinct units.
    const perUnit = Math.max(1, Math.floor(substantiveSections.length / desiredCount));
    for (let i = 0; i < desiredCount; i++) {
      const start = i * perUnit;
      const slice =
        i === desiredCount - 1
          ? substantiveSections.slice(start)
          : substantiveSections.slice(start, start + perUnit);
      const primary = slice[0] ?? substantiveSections[i % substantiveSections.length];
      const unitTitle = primary.heading;
      const keyTerms = [...new Set(slice.flatMap((s) => tokenize(s.heading)).concat(extractTechnicalTerms(primary.body)))].slice(0, 4);
      const concepts = keyTerms.length >= 2 ? keyTerms : [unitTitle, primary.source.title.slice(0, 40)];
      const unitSources = [...new Map(slice.map((s) => [s.source.resourceId ?? s.source.title, s.source])).values()];
      const predictionPrompt =
        input.depth === "advanced"
          ? `Before reading "${unitTitle}", what is the main trade-off or failure mode you expect here?`
          : `Before reading "${unitTitle}", what problem does this solve and how do you expect it to work?`;

      units.push({
        title: unitTitle,
        concepts,
        weeks: input.horizon === "sprint" ? 0.5 : 1,
        readings: [],
        predictionPrompt,
        predictionAnswerHint: `Answered in Section 1 of Unit ${i + 1}: "${unitTitle}".`,
        estimatedMinutes: input.sittingMinutes,
        sources: unitSources.length ? unitSources : verifiedSources.slice(0, 3),
        status: "pending",
      });
    }
  } else {
    // Fallback when no AI provider AND < 2 substantive source sections: build concrete topic-framed units without raw URLs.
    const focusAspects = [
      { label: `How ${courseName} Works`, concepts: [`${courseName} fundamentals`, "Input-to-output flow", "Core constraints"] },
      { label: `Key Trade-Offs in ${courseName}`, concepts: ["Design alternatives", "Latency vs quality", "Common bottlenecks"] },
      { label: `Evaluating and Debugging ${courseName}`, concepts: ["Failure signatures", "Measurement metrics", "Mitigation patterns"] },
      { label: `Scaling ${courseName} in Practice`, concepts: ["Production limits", "Cost drivers", "Reliability patterns"] },
      { label: `Recent Shifts in ${courseName}`, concepts: ["Modern architectures", "Updated benchmarks", "Open problems"] },
    ];
    for (let i = 0; i < desiredCount; i++) {
      const aspect = focusAspects[i % focusAspects.length];
      units.push({
        title: aspect.label,
        concepts: aspect.concepts,
        weeks: input.horizon === "sprint" ? 0.5 : 1,
        readings: [],
        predictionPrompt: `Before reading "${aspect.label}", what is your current mental model of ${aspect.concepts[0]}?`,
        predictionAnswerHint: `Answered in Section 1 of Unit ${i + 1}: "${aspect.label}".`,
        estimatedMinutes: input.sittingMinutes,
        sources: verifiedSources.slice(0, 3),
        status: "pending",
      });
    }
  }

  const books: CourseBook[] = verifiedSources.map((source, index) => ({
    key: `src-${index + 1}`,
    title: source.title,
    author: null,
    edition: yearOf(source.publishedAt)?.toString() ?? null,
    bookId: source.resourceId,
  }));

  return {
    name: courseName,
    goal: cleanGoal || courseName,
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

const extractTechnicalTerms = (text: string): string[] => {
  const matches = text.match(/\b(?:[A-Z][a-zA-Z0-9-]{2,}(?:\s+[A-Z][a-zA-Z0-9-]{2,})?|[a-z]+_[a-z_]+)\b/g) ?? [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of matches) {
    const clean = m.trim();
    const key = clean.toLowerCase();
    if (seen.has(key) || STOPWORDS.has(key) || clean.length < 3) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= 8) break;
  }
  return out;
};

interface CompiledExcerpt {
  source: CourseUnitSource;
  heading: string;
  excerpt: string;
  quote: string;
}

/**
 * Selects distinct, substantive, non-frontmatter excerpts for a specific Unit (`unitIndex`),
 * ensuring adjacent units draw from different sections/chapters rather than repeating block 0.
 */
const collectExcerptsForUnit = async (
  course: Course,
  unitIndex: number,
  budget: UnitBudget,
  dataDir: string,
  booksDir: string | null,
): Promise<CompiledExcerpt[]> => {
  const unit = course.units[unitIndex];
  const sources = unit.sources ?? [];
  if (!sources.length) return [];

  const allSections = await extractSubstantiveSections(sources, dataDir, booksDir);
  if (!allSections.length) return [];

  const unitCount = Math.max(1, course.units.length);
  const titleLower = unit.title.toLowerCase();
  const unitKeywords = new Set([...tokenize(unit.title), ...unit.concepts.flatMap(tokenize)]);

  // 1. Prefer exact heading match for this unit first, then partition sections cleanly by unitIndex.
  const otherUnitTitles = new Set(
    course.units.filter((_, idx) => idx !== unitIndex).map((u) => u.title.toLowerCase()),
  );
  const exact = allSections.filter((s) => s.heading.toLowerCase() === titleLower);
  const perUnit = Math.max(1, Math.floor(allSections.length / unitCount));
  const start = Math.min(allSections.length - 1, unitIndex * perUnit);
  const partitioned =
    unitIndex === unitCount - 1
      ? allSections.slice(start)
      : allSections.slice(start, Math.max(start + 1, start + perUnit));

  // Score remaining sections by keyword relevance while keeping unitIndex partition primary for distinctness.
  const basePool = exact.length
    ? [...exact]
    : partitioned.length
      ? [...partitioned]
      : [...allSections]
          .map((section) => {
            const hay = `${section.heading} ${section.body}`.toLowerCase();
            let score = 0;
            for (const kw of unitKeywords) if (hay.includes(kw)) score += 2;
            return { section, score };
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 2)
          .map((item) => item.section);

  // Enrich thin single-section units with unassigned sections (not owned by another unit)
  // or a distinct-source section so each Unit meets substantive depth without duplicating sibling units.
  const chosenPool = [...basePool];
  const poolWords = () => chosenPool.reduce((sum, s) => sum + wordCount(s.body), 0);
  if (chosenPool.length < 2 && poolWords() < 160) {
    const usedKeys = new Set(chosenPool.map((s) => `${s.source.resourceId ?? s.source.url}::${s.heading.toLowerCase()}`));
    const unassigned = allSections.filter((s) => {
      const key = `${s.source.resourceId ?? s.source.url}::${s.heading.toLowerCase()}`;
      if (usedKeys.has(key)) return false;
      return !otherUnitTitles.has(s.heading.toLowerCase());
    });
    // Distribute unassigned sections deterministically by unitIndex so sibling units don't pick the same extra section.
    if (unassigned.length) {
      const extra = unassigned[unitIndex % unassigned.length];
      chosenPool.push(extra);
    }
  }

  const selected = chosenPool.slice(0, 3);
  const maxExcerptWords = Math.max(180, Math.floor(budget.targetWordsPerUnit / Math.max(1, selected.length)));

  return selected.map((section) => {
    const cleaned = truncateToWords(section.body.replace(/^#+\s+.*$/gm, "").trim(), maxExcerptWords);
    const sentences = cleaned.split(/(?<=[.!?])\s+/).filter((s) => s.length >= 25);
    const quote = (sentences[0] ?? cleaned.slice(0, 200)).slice(0, 220);
    return {
      source: section.source,
      heading: section.heading,
      excerpt: cleaned,
      quote,
    };
  });
};

interface AiUnitContent {
  sections: { heading: string; body: string }[];
  takeaways: string[];
  glances: { term: string; kind: "core" | "background"; meaning: string }[];
  quiz: { kind: "recall" | "why"; question: string; answer: string; quote: string }[];
}

const UNIT_SYNTH_SYSTEM = `You write concise, high-signal, deeply technical Course Units for an active learner.
Reply with ONLY one valid JSON object matching this exact schema:
{
  "sections": [
    { "heading": "Specific section heading", "body": "140-260 words of clear, concrete teaching prose with mechanisms, examples, and trade-offs. When source excerpts are provided, include inline [#cite-1] style links like [source claim](#cite-1)." }
  ],
  "takeaways": ["3 to 4 crisp, domain-specific factual takeaways (never generic filler)"],
  "glances": [
    { "term": "Technical term used in the sections", "kind": "core or background", "meaning": "One clear 1-sentence domain definition" }
  ],
  "quiz": [
    { "kind": "recall or why", "question": "Concrete question answerable from the sections", "answer": "Direct 1-2 sentence answer", "quote": "Exact phrase from the sections backing the answer" }
  ]
}
Rules:
- Write 2 to 3 substantive sections totaling the target word count.
- Include at least 3 glances (at least 1 core) and 3 to 5 quiz questions (at least 1 "why").
- Never write placeholder filler, meta-commentary, or copyright text.`;

const parseAiUnitContent = (reply: string): AiUnitContent | string => {
  const json = firstObject(reply);
  if (!json) return "No JSON object found.";
  try {
    const raw = JSON.parse(json) as Record<string, unknown>;
    const sections = Array.isArray(raw.sections)
      ? raw.sections
          .map((s) => {
            const o = (s ?? {}) as Record<string, unknown>;
            return {
              heading: typeof o.heading === "string" ? o.heading.trim() : "",
              body: typeof o.body === "string" ? o.body.trim() : "",
            };
          })
          .filter((s) => s.heading && wordCount(s.body) >= 40)
      : [];
    if (!sections.length) return 'Need at least 1 substantive section in "sections".';

    const takeaways = Array.isArray(raw.takeaways)
      ? raw.takeaways.filter((t): t is string => typeof t === "string" && t.trim().length > 12).map((t) => t.trim()).slice(0, 6)
      : [];
    const glances = Array.isArray(raw.glances)
      ? raw.glances
          .map((g) => {
            const o = (g ?? {}) as Record<string, unknown>;
            return {
              term: typeof o.term === "string" ? o.term.trim() : "",
              kind: (o.kind === "core" ? "core" : "background") as "core" | "background",
              meaning: typeof o.meaning === "string" ? o.meaning.trim() : "",
            };
          })
          .filter((g) => g.term.length >= 2 && g.meaning.length >= 15)
      : [];
    const quiz = Array.isArray(raw.quiz)
      ? raw.quiz
          .map((q) => {
            const o = (q ?? {}) as Record<string, unknown>;
            return {
              kind: (o.kind === "why" ? "why" : "recall") as "recall" | "why",
              question: typeof o.question === "string" ? o.question.trim() : "",
              answer: typeof o.answer === "string" ? o.answer.trim() : "",
              quote: typeof o.quote === "string" ? o.quote.trim() : "",
            };
          })
          .filter((q) => q.question.length >= 10 && q.answer.length >= 10)
      : [];

    if (quiz.length < 3 || !quiz.some((q) => q.kind === "why")) {
      return 'Need at least 3 quiz questions including at least one "why" question.';
    }
    return { sections, takeaways, glances, quiz };
  } catch (error) {
    return `Invalid JSON: ${error instanceof Error ? error.message : "parse error"}`;
  }
};

/** Extracts substantive sentences from prose for takeaways, glances, and grounded quizzes. */
const extractSentences = (text: string): string[] =>
  text
    .replace(/\[([^\]]+)\]\(#cite-\d+\)/g, "$1")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 35 && s.length <= 320 && !FRONTMATTER_TEXT_RE.test(s));

/**
 * Generates pre-computed Glances (`data/glances/<id>.json`) grounded in real explanatory sentences,
 * never generic placeholder strings.
 */
const buildUnitGlances = (
  unit: CourseUnit,
  sections: readonly { heading: string; body: string }[],
  aiGlances?: readonly { term: string; kind: "core" | "background"; meaning: string }[],
): Record<string, string> => {
  const glances: Record<string, string> = {};
  if (aiGlances?.length) {
    for (const g of aiGlances) {
      glances[g.term.toLowerCase()] = `Kind: ${g.kind}\n${g.meaning}`;
    }
    if (Object.keys(glances).length >= 2) return glances;
  }

  const allSentences = sections.flatMap((s) => extractSentences(s.body));
  const findSentenceFor = (term: string, fallbackIndex: number): string => {
    const lower = term.toLowerCase();
    const direct = allSentences.find((s) => s.toLowerCase().includes(lower));
    if (direct) return direct;
    const tok = tokenize(term)[0];
    if (tok) {
      const partial = allSentences.find((s) => s.toLowerCase().includes(tok));
      if (partial) return partial;
    }
    return allSentences[fallbackIndex % Math.max(1, allSentences.length)] ?? `Key mechanism covered under ${unit.title}.`;
  };

  unit.concepts.slice(0, 5).forEach((concept, idx) => {
    const term = concept.trim();
    if (!term || term.length < 3) return;
    glances[term.toLowerCase()] = `Kind: core\n${findSentenceFor(term, idx)}`;
  });

  const seen = new Set(Object.keys(glances));
  const extraTerms = sections.flatMap((s) => extractTechnicalTerms(s.body));
  extraTerms.forEach((raw, idx) => {
    const key = raw.toLowerCase();
    if (seen.has(key) || seen.size >= 10) return;
    seen.add(key);
    glances[key] = `Kind: background\n${findSentenceFor(raw, idx + 2)}`;
  });

  return glances;
};

/**
 * Pre-writes 3-5 grounded check questions for a compiled Unit, running `verifyItem` when a provider is available.
 */
const buildUnitQuiz = async (
  unit: CourseUnit,
  unitMarkdown: string,
  now: Date,
  options: CompilerOptions,
  aiQuiz?: readonly { kind: "recall" | "why"; question: string; answer: string; quote: string }[],
): Promise<ChapterQuiz> => {
  const parsed = parseMarkdownResource(unitMarkdown);
  const verifiedAt = now.toISOString();
  const contentBlocks = parsed.blocks.filter((b) => b.kind === "paragraph" || b.kind === "list");
  const sectionTitles = parsed.blocks.filter((b) => b.kind === "heading").map((b) => b.text);
  const candidates: QuizQuestion[] = [];

  if (aiQuiz?.length) {
    for (const q of aiQuiz.slice(0, 5)) {
      const matchingBlock =
        contentBlocks.find((b) => q.quote && b.text.toLowerCase().includes(q.quote.toLowerCase().slice(0, 30))) ??
        contentBlocks[0] ??
        parsed.blocks[0];
      const quote = q.quote || (matchingBlock?.text ?? q.answer).slice(0, 200);
      candidates.push({
        id: randomUUID(),
        kind: q.kind,
        question: q.question,
        answer: q.answer,
        anchor: {
          kind: "md",
          heading: matchingBlock?.heading ?? unit.title,
          block: matchingBlock?.index ?? 0,
          start: 0,
          end: Math.min(quote.length, matchingBlock?.text.length ?? quote.length),
        },
        quote,
        verifiedAt,
      });
    }
  }

  if (candidates.length < 3) {
    const seenAnswers = new Set(candidates.map((c) => c.answer.toLowerCase()));
    for (const block of contentBlocks) {
      const sentences = extractSentences(block.text);
      for (let sIdx = 0; sIdx < sentences.length; sIdx++) {
        if (candidates.length >= 5) break;
        const lead = sentences[sIdx];
        if (seenAnswers.has(lead.toLowerCase())) continue;
        seenAnswers.add(lead.toLowerCase());
        const sectionLabel = block.heading ?? unit.title;
        const terms = extractTechnicalTerms(lead);
        const focusTerm = terms[0] ?? sectionLabel;
        const isWhy = candidates.length % 2 === 1;
        candidates.push({
          id: randomUUID(),
          kind: isWhy ? "why" : "recall",
          question: isWhy
            ? `Why does ${focusTerm} matter in "${sectionLabel}"?`
            : `What does "${sectionLabel}" state about ${focusTerm}?`,
          answer: lead,
          anchor: {
            kind: "md",
            heading: block.heading,
            block: block.index,
            start: 0,
            end: Math.min(lead.length, block.text.length),
          },
          quote: lead,
          verifiedAt,
        });
      }
      if (candidates.length >= 5) break;
    }
  }

  // Guarantee at least one "why" question
  if (candidates.length && !candidates.some((c) => c.kind === "why")) {
    candidates[candidates.length - 1] = { ...candidates[candidates.length - 1], kind: "why" };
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
 * - Guaranteed unique slug & resourceId per Unit (no truncation collisions)
 * - AI-synthesized or source-grounded substantive prose with `#cite-n` citations within word budget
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

  const excerpts = await collectExcerptsForUnit(course, unitIndex, budget, dataDir, booksDir);
  // Put unit number + course id prefix FIRST so long titles never collide!
  const slug = `unit-${String(unitIndex + 1).padStart(2, "0")}-${course.id.slice(0, 8)}-${slugify(unit.title)}`;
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

  // Try AI provider synthesis for rich instructional prose, glances, and quiz.
  let aiContent: AiUnitContent | null = null;
  const synthesizer = await resolveSynthesizer(options);
  if (synthesizer) {
    const excerptBlock = excerpts
      .map((ex, idx) => `[#cite-${idx + 1}] Source: ${ex.source.title} (${ex.source.publishedAt.slice(0, 4)}) — ${ex.heading}\n${ex.excerpt}`)
      .join("\n\n");
    const request = [
      `Course: ${course.name}`,
      `Goal: ${course.goal}`,
      `Unit ${unitIndex + 1} of ${course.units.length}: ${unit.title}`,
      `Target concepts: ${unit.concepts.join(", ")}`,
      `Depth: ${depth} (${depthGuidance(depth)})`,
      `Target length: ~${Math.min(700, Math.max(240, budget.targetWordsPerUnit))} words across 2-3 clear sections (hard cap ${budget.maxWordsPerUnit} words).`,
      excerptBlock
        ? `Primary source excerpts (ground claims in these and cite them with [short claim](#cite-1), etc.):\n\n${excerptBlock}`
        : "No external excerpts attached; write accurate, concrete, deeply educational explanations with worked examples and trade-offs.",
    ].join("\n\n");
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 45_000);
      try {
        aiContent = await structured(
          synthesizer.provider,
          {
            system: UNIT_SYNTH_SYSTEM,
            request,
            parse: parseAiUnitContent,
            failure: "Could not read synthesized unit content.",
          },
          synthesizer.model,
          controller.signal,
        );
      } finally {
        clearTimeout(timer);
      }
    } catch {
      aiContent = null;
    }
  }

  // Detect freshness bridge note if a newer Snapshot supersedes an older source in this Unit or Course.
  const excerptYears = excerpts
    .map((ex, idx) => ({ year: yearOf(ex.source.publishedAt), title: ex.source.title, index: idx + 1 }))
    .filter((entry): entry is { year: number; title: string; index: number } => entry.year !== null)
    .sort((a, b) => a.year - b.year);
  const courseBookYears = course.books
    .map((b) => (b.edition ? yearOf(b.edition) : null))
    .filter((y): y is number => y !== null);
  const allSourceYears = [
    ...(unit.sources ?? []).map((s) => yearOf(s.publishedAt)).filter((y): y is number => y !== null),
    ...courseBookYears,
  ].sort((a, b) => a - b);
  const oldestSourceYear = allSourceYears[0] ?? excerptYears[0]?.year ?? null;
  const newestExcerpt = excerptYears[excerptYears.length - 1] ?? null;
  const freshnessBridge =
    oldestSourceYear !== null && newestExcerpt && newestExcerpt.year > oldestSourceYear
      ? `> **Updated since ${oldestSourceYear}:** Newer primary source [${newestExcerpt.title} (${newestExcerpt.year})](#cite-${newestExcerpt.index}) updates earlier framing from ${oldestSourceYear}.`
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

  const compiledSections: { heading: string; body: string }[] = [];
  let usedWords = wordCount(lines.join("\n"));

  if (aiContent) {
    for (const sec of aiContent.sections) {
      const remaining = Math.max(120, budget.maxWordsPerUnit - usedWords);
      const bounded = truncateToWords(sec.body, remaining);
      compiledSections.push({ heading: sec.heading, body: bounded });
      lines.push(`## ${sec.heading}`, "", bounded, "");
      usedWords += wordCount(bounded) + 6;
    }
    if (citations.length && !/\(#cite-\d+\)/.test(lines.join("\n"))) {
      lines.push(`Primary reference: [${citations[0].title} (${citations[0].publishedAt?.slice(0, 4) ?? publishedAt.slice(0, 4)})](#cite-1).`, "");
    }
  } else if (excerpts.length) {
    excerpts.forEach((ex, i) => {
      const remaining = Math.max(120, budget.maxWordsPerUnit - usedWords);
      const bounded = truncateToWords(ex.excerpt, remaining);
      const citeNum = i + 1;
      const bodyWithCite = `${bounded} [${ex.source.title} (${ex.source.publishedAt.slice(0, 4)})](#cite-${citeNum})`;
      compiledSections.push({ heading: ex.heading, body: bodyWithCite });
      lines.push(`## ${ex.heading}`, "", bodyWithCite, "");
      usedWords += wordCount(bounded) + 12;
    });
  } else {
    const fallbackBody = `No primary source excerpts were attached for "${unit.title}" and no AI provider was configured to synthesize prose. Paste a documentation URL, arXiv paper, or configure a tutor provider (Claude, Codex, or API) in Settings to compile full source-grounded notes for ${unit.concepts.join(", ")}.`;
    compiledSections.push({ heading: unit.title, body: fallbackBody });
    lines.push(`## ${unit.title}`, "", fallbackBody, "");
  }

  // Derive substantive Key Takeaways (never generic boilerplate).
  const takeawayLines: string[] = [];
  if (aiContent?.takeaways.length) {
    aiContent.takeaways.forEach((t, idx) => {
      const citeSuffix = citations.length && !/\(#cite-\d+\)/.test(t) ? ` [source](#cite-${(idx % citations.length) + 1})` : "";
      takeawayLines.push(`- ${t}${citeSuffix}`);
    });
  } else {
    const allSentences = compiledSections.flatMap((s) => extractSentences(s.body));
    const distinctSentences = [...new Set(allSentences)].slice(0, 3);
    distinctSentences.forEach((sentence, idx) => {
      const citeSuffix = citations.length ? ` [source](#cite-${(idx % citations.length) + 1})` : "";
      takeawayLines.push(`- ${sentence}${citeSuffix}`);
    });
  }

  if (takeawayLines.length) {
    lines.push("## Key Takeaways", "", ...takeawayLines, "");
  }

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
  const glances = buildUnitGlances(unit, compiledSections, aiContent?.glances);

  const [, , , unitQuiz, vaultStatus] = await Promise.all([
    writeFileAtomic(absSourcePath, unitMarkdown),
    writeFileAtomic(absMetaPath, JSON.stringify(sidecarMeta, null, 2)),
    writeFileAtomic(absGlancePath, JSON.stringify(glances, null, 2)),
    buildUnitQuiz(unit, unitMarkdown, now, options, aiContent?.quiz),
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

  await bookText(resourceId, { extract: true, root: booksDir, dataDir }).catch(() => undefined);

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
