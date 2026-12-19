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
import type { ResourceCitation } from "@/lib/shared/markdown-resource";
import { normalizePublishedAt } from "@/lib/shared/resource-validator";
import type { BookId } from "@/lib/shared/types";
import { getConfig } from "./config";
import { coursesFile, readCourses, updateCourses } from "./courses/store";
import { scanLibrary } from "./library";
import { readResourcePayload, resourceIdOf } from "./resources";
import { importResource } from "./scrape";
import { bookText } from "./search/index";
import { readSettings } from "./settings";
import { serializedFile, updateBookState, writeFileAtomic } from "./store";
import { modelFor, probeProviders, PROVIDERS } from "./tutor/providers";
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
  /** Optional provider for Course outline + Unit synthesis. Undefined auto-loads from settings outside tests; null disables AI synthesis. */
  synthesizeProvider?: Provider | null;
  synthesizeModel?: string | null;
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
    const available = (await probeProviders()).filter((p) => p.status === "ready");
    const id = available.find((p) => p.id === settings.provider)?.id ?? available[0]?.id;
    return id ? { provider: PROVIDERS[id], model: modelFor(settings.models, id) } : null;
  } catch {
    return null;
  }
};

interface AiOutlineUnit {
  title: string;
  concepts: string[];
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
      "concepts": ["3 to 4 concrete technical concepts in this unit"]
    }
  ]
}
Rules:
- Never use generic filler titles like "Core Mental Model & Problem" or "Architecture & Key Mechanics".
- Every unit must cover a distinct part of the subject with zero overlap.
- Calibrate concepts to the learner's Depth (beginner, intermediate, or advanced).`;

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
      if (!title || concepts.length < 2) return "Each lesson needs a title and at least two concepts.";
      units.push({ title, concepts });
    }
    return { name, units };
  } catch (error) {
    return `Invalid JSON: ${error instanceof Error ? error.message : "parse error"}`;
  }
};

/**
 * Drafts a course outline from the topic and any supplied links:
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
    .filter((entry) => !seenResourceIds.has(entry.id) && !entry.fileAuthor?.startsWith("Margo Course · "))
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
  const desiredCount = substantiveSections.length > 1 ? Math.min(budget.unitCount, substantiveSections.length) : budget.unitCount;

  // Try AI provider synthesis for rich, domain-specific outline when available.
  let aiOutline: AiOutlineResult | null = null;
  const synthesizer = rejectedSources.length && !verifiedSources.length ? null : await resolveSynthesizer(options);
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
        estimatedMinutes: input.sittingMinutes,
        sources: matchedSources,
        status: "pending",
      });
    });
  } else if (substantiveSections.length) {
    // Keep short articles together. Retain a separate lesson for each source when possible.
    const groups = [...Map.groupBy(substantiveSections, (section) => section.source).values()];
    const short = substantiveSections.reduce((sum, section) => sum + section.words, 0) < 500;
    const count = Math.min(desiredCount, short ? groups.length : substantiveSections.length);
    for (let i = 0; i < count; i++) {
      const start = Math.floor(i * substantiveSections.length / count);
      const end = Math.floor((i + 1) * substantiveSections.length / count);
      const slice = short && count === groups.length ? groups[i] : substantiveSections.slice(start, end);
      const primary = slice[0];
      const unitTitle = primary.heading;
      const keyTerms = [...new Set(slice.flatMap((s) => tokenize(s.heading)).concat(extractTechnicalTerms(primary.body)))].slice(0, 4);
      const concepts = keyTerms.length >= 2 ? keyTerms : [unitTitle, primary.source.title.slice(0, 40)];
      const unitSources = [...new Map(slice.map((s) => [s.source.resourceId ?? s.source.title, s.source])).values()];
      units.push({
        title: unitTitle,
        concepts,
        weeks: input.horizon === "sprint" ? 0.5 : 1,
        readings: [],
        estimatedMinutes: input.sittingMinutes,
        sources: unitSources.length ? unitSources : verifiedSources.slice(0, 3),
        status: "pending",
      });
    }
  } else if (!rejectedSources.length) {
    throw new Error("Could not create a lesson. Check your tutor connection or paste a link to a readable source.");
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

  const unitCount = course.units.length;
  const sourceIds = new Set(sources.map((source) => source.resourceId));
  const soleUse = !course.units.some((u, i) => i !== unitIndex && u.sources?.some((s) => sourceIds.has(s.resourceId)));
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
  const basePool = soleUse ? allSections : exact.length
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

  const selected = chosenPool.slice(0, soleUse ? 8 : 3);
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
  ]
}
Rules:
- Write 2 to 3 substantive sections totaling the target word count.
- Include at least 3 glances (at least 1 core).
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
    return { sections, takeaways, glances };
  } catch (error) {
    return `Invalid JSON: ${error instanceof Error ? error.message : "parse error"}`;
  }
};

/** Extracts sentences for offline definitions. */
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

/** Write one lesson. Only publish it in the course once its files are readable. */
const compileUnit = async (
  course: Course,
  unitIndex: number,
  options: CompilerOptions,
  creating = false,
): Promise<BookId> => {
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

  // Try AI provider synthesis for rich instructional prose and definitions.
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

  const publishedAt = normalizePublishedAt(now.toISOString()) ?? now.toISOString().slice(0, 10);
  const unitTitleFull = `Lesson ${unitIndex + 1}: ${unit.title}`;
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
  ];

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
    throw new Error("Could not write this lesson. Check your tutor connection or try another source.");
  }

  if (aiContent?.takeaways.length) {
    lines.push("## Key takeaways", "", ...aiContent.takeaways.map((text) => `- ${text}`), "");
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

  await Promise.all([
    writeFileAtomic(absSourcePath, unitMarkdown),
    writeFileAtomic(absMetaPath, JSON.stringify(sidecarMeta, null, 2)),
    writeFileAtomic(absGlancePath, JSON.stringify(glances, null, 2)),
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
    }),
    dataDir,
  );

  await bookText(resourceId, { extract: true, root: booksDir, dataDir }).catch(() => undefined);

  const unitBookKey = `unit-${unitIndex + 1}`;
  await updateCourses(
    (current) => ({
      ...current,
      courses: (creating ? [...current.courses, course] : current.courses).map((c) => {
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

  return resourceId;
};

/** Serialize concurrent opens across windows and processes. Retry failed writes from the saved outline. */
export const openLesson = async (id: string, index: number, options: CompilerOptions = {}): Promise<BookId> => {
  const dataDir = options.dataDir ?? getConfig().dataDir;
  if (!/^[a-zA-Z0-9-]{1,100}$/.test(id) || !Number.isSafeInteger(index) || index < 0) {
    throw new Error("Invalid lesson.");
  }
  return serializedFile(`${coursesFile(dataDir)}.${id}.${index}`, async () => {
    const course = (await readCourses(dataDir)).courses.find((c) => c.id === id);
    const unit = course?.units[index];
    if (!course || !unit || !unit.status) throw new Error("Lesson unavailable. Reopen the course.");
    if (unit.unitResourceId) return unit.unitResourceId;
    return compileUnit(course, index, options);
  });
};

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
    units: draft.units.map((unit) => ({ ...unit, status: "pending" })),
    createdAt: now,
    updatedAt: now,
  };

  const unit1ResourceId = await compileUnit(initialCourse, 0, options, true);
  const course = (await readCourses(dataDir)).courses.find((c) => c.id === courseId);
  if (!course) throw new Error("This course was removed.");
  return { course, unit1ResourceId };
};
