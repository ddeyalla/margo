import { randomUUID } from "node:crypto";
import path from "node:path";
import {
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
import type { ResourceCitation } from "@/lib/shared/markdown-resource";
import type { LessonPreviewEvent } from "@/lib/shared/lesson-build";
import { countWords as wordCount, minutesLeft } from "@/lib/shared/reading-time";
import { normalizePublishedAt } from "@/lib/shared/resource-validator";
import type { BookId } from "@/lib/shared/types";
import { getConfig } from "./config";
import { clearDraft, generateLesson, prepareCurriculum } from "./courses/generation";
import type { FirstSection } from "./courses/teaching";
import { coursesFile, readCourses, updateCourses } from "./courses/store";
import { scanLibrary } from "./library";
import { readResourcePayload, resourceIdOf } from "./resources";
import { importResource } from "./scrape";
import { bookText } from "./search/index";
import { readSettings } from "./settings";
import { serializedFile, updateBookState, writeFileAtomic } from "./store";
import { modelFor, probeProviders, PROVIDERS } from "./tutor/providers";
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
  outlineKey?: string;
  first?: FirstSection;
  project?: string;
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
  signal?: AbortSignal;
  onProgress?: (message: string) => void;
  onPreview?: (event: LessonPreviewEvent) => void;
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
  if (allUrls.length > 8) throw new RangeError("Could not use more than 8 links in one course. Choose fewer links.");
  const stripped = goal.replace(URL_IN_TEXT_RE, " ").replace(/\s+/g, " ").trim();
  return { cleanGoal: stripped, urls: allUrls };
};

// Keep excerpts verbatim, including paragraph breaks and punctuation.
const truncateToWords = (text: string, maxWords: number): string => {
  let words = 0;
  for (const match of text.matchAll(/\S+/g)) {
    if (++words <= maxWords) continue;
    const prefix = text.slice(0, match.index).trim();
    const lastBreak = prefix.search(/(?:[.!?](?=\s)|\n\n)[^.!?]*$/);
    return lastBreak > prefix.length / 2 ? prefix.slice(0, lastBreak + 1).trim() : prefix;
  }
  return text.trim();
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
      for (const block of text.blocks) {
        const ch = (block.chapter ?? source.title).trim();
        const trimmed = block.text.trim();
        if (trimmed.length < 30) continue;
        if (!byChapter.has(ch)) byChapter.set(ch, []);
        byChapter.get(ch)!.push(trimmed);
      }
      for (const [ch, paragraphs] of byChapter) {
        const body = paragraphs.join("\n\n");
        const wc = wordCount(body);
        if (wc >= 60 && !isFrontmatterSection(ch, body)) {
          sections.push({ source, heading: ch, body, words: wc });
        }
      }
    }
  }
  return sections;
};

/** Group adjacent headings by reading time. Keep a complete section when it fits better on this side of a break. */
const partitionSections = (sections: SubstantiveSection[], count: number): SubstantiveSection[][] => {
  const groups: SubstantiveSection[][] = [];
  let wordsLeft = sections.reduce((sum, section) => sum + section.words, 0);
  let start = 0;
  for (let left = Math.min(count, sections.length); left > 0; left--) {
    const target = wordsLeft / left;
    let end = start + 1;
    let words = sections[start].words;
    while (end <= sections.length - left && words + sections[end].words / 2 <= target) {
      words += sections[end++].words;
    }
    groups.push(sections.slice(start, end));
    start = end;
    wordsLeft -= words;
  }
  return groups;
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

// A lesson includes several batches of writing plus review and a possible revision.
const deadline = (stage: "outline" | "lesson", signal?: AbortSignal) => {
  const timeout = AbortSignal.timeout(stage === "outline" ? 240_000 : 600_000);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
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
  options.signal?.throwIfAborted();
  options.onProgress?.("Checking the topic and sources…");

  const { cleanGoal, urls } = extractUrlsAndCleanGoal(input.goal, input.urls);
  const explicitIds = new Set(input.bookIds ?? []);
  if (explicitIds.size > 12) throw new RangeError("Could not use more than 12 books in one course. Choose fewer books.");
  const candidates: CourseUnitSource[] = [];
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
        if (seenResourceIds.has(imported.id)) return;
        seenResourceIds.add(imported.id);
        candidates.push({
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

  const requiredIds = new Set([...seenResourceIds, ...explicitIds]);
  const library = await scanLibrary(booksDir, dataDir).catch(() => []);
  const goalTokens = tokenize(cleanGoal || candidates.map((s) => s.title).join(" "));

  const scoredLibrary = library
    .filter((entry) => !seenResourceIds.has(entry.id) && !entry.fileAuthor?.startsWith("Margo Course · "))
    .map((entry) => {
      const explicit = explicitIds.has(entry.id);
      const hayTokens = new Set(tokenize(`${entry.fileTitle} ${entry.fileAuthor ?? ""}`));
      const hits = goalTokens.reduce((sum, tok) => sum + (hayTokens.has(tok) ? 1 : 0), 0);
      return { entry, explicit, hits };
    })
    .filter((item) => item.explicit || item.hits > 0)
    .sort((a, b) => Number(b.explicit) - Number(a.explicit) || b.hits - a.hits)
    .slice(0, Math.max(5, explicitIds.size));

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
    candidates.push({
      title: entry.fileTitle,
      publishedAt,
      resourceId: entry.id,
      url,
    });
  }

  const substantiveSections = await extractSubstantiveSections(candidates, dataDir, booksDir);
  const bySource = Map.groupBy(substantiveSections, (section) => section.source);
  const verifiedSources = [...bySource.keys()];
  const requiredSources = verifiedSources.filter((s) => s.resourceId && requiredIds.has(s.resourceId));
  if (requiredSources.length !== requiredIds.size) {
    throw new RangeError("Could not read a supplied source. Check that each book or link contains readable text.");
  }
  let courseName = deriveCourseName(cleanGoal, verifiedSources, urls);
  const desiredCount = substantiveSections.length > 1 ? Math.min(budget.unitCount, substantiveSections.length) : budget.unitCount;

  options.signal?.throwIfAborted();
  const tutor = rejectedSources.length ? null : await resolveSynthesizer(options);
  let depth = input.depth;
  let outlineKey: string | undefined;
  let first: FirstSection | undefined;
  let project: string | undefined;
  const units: CourseUnit[] = [];
  if (tutor) {
    options.onProgress?.("Designing the course around your goal…");
    const samples = Math.max(1, Math.floor(12 / Math.max(1, bySource.size)));
    const sourceDigest = [...bySource.values()].flatMap((sections, i) =>
      partitionSections(sections, samples).map(([s]) => `[Source ${i + 1}] ${s.heading}: ${truncateToWords(s.body, 45)}`),
    ).join("\n");
    const outline = await prepareCurriculum({
      goal: cleanGoal || courseName, depth, horizon: input.horizon, sittingMinutes: input.sittingMinutes,
      sources: verifiedSources, requiredSources, sourceDigest,
    }, tutor, dataDir, deadline("outline", options.signal), options.onPreview);
    first = outline.first;
    project = outline.project;
    courseName = outline.name;
    depth = outline.depth;
    outlineKey = outline.outlineKey;
    units.push(...outline.units);
  } else if (substantiveSections.length) {
    // A heading starts a new section, not necessarily a new sitting.
    const groups = [...bySource.values()];
    const totalWords = substantiveSections.reduce((sum, section) => sum + section.words, 0);
    const count = Math.min(desiredCount, Math.max(groups.length, Math.ceil(totalWords / budget.targetWordsPerUnit)));
    const lessons = count === groups.length ? groups : partitionSections(substantiveSections, count);
    for (const slice of lessons) {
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
    depth,
    outlineKey, first, project,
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

// Partition each source among only the lessons that use it. A second book used
// for one lesson must not change where its companion's chapter breaks fall.
const lessonSections = (sections: SubstantiveSection[], unit: CourseUnit, siblings: CourseUnit[]) => {
  const position = siblings.indexOf(unit);
  if (!unit.objectives?.length) {
    // A saved reading names the first heading in each group. Honor those
    // boundaries even for older outlines that divided the book differently.
    const start = sections.findIndex((s) => s.heading === unit.title);
    const next = siblings[position + 1];
    const end = sections.findIndex((s, i) => i > start && s.heading === next?.title);
    if (start >= 0 && (end >= 0 || !next) && siblings.every((u) => u === unit || u.title !== unit.title)) {
      return sections.slice(start, end >= 0 ? end : undefined);
    }
  }
  const groups = partitionSections(sections, siblings.length);
  return groups[position % groups.length];
};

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
  const bySource = Map.groupBy(allSections, (s) => s.source);
  const excerpts: CompiledExcerpt[] = [];
  const limit = Math.floor(budget.maxWordsPerUnit / sources.length);
  for (const source of sources) {
    const siblings = course.units.filter((u) => u.sources?.some((s) => s.resourceId === source.resourceId));
    const sections = bySource.get(source);
    const selected = sections ? lessonSections(sections, unit, siblings) : [];
    let used = 0;
    for (const section of selected) {
      const body = section.body.replace(/^#+\s+.*$/gm, "").trim();
      if (!body) continue;
      const overhead = wordCount(section.heading) + wordCount(source.title) + 2;
      const remaining = limit - used - overhead;
      if (used && remaining < 35) break;
      const excerpt = truncateToWords(body, Math.max(35, remaining));
      // Show a complete paragraph, or a complete sentence from a very large block.
      const paragraph = excerpt.split(/\n\n/).find((p) => p.length >= 25) ?? excerpt;
      const quote = paragraph.length <= 900 ? paragraph : paragraph.split(/(?<=[.!?])\s+/).find((s) => s.length >= 25) ?? paragraph;
      excerpts.push({ source, heading: section.heading, excerpt, quote });
      used += wordCount(excerpt) + overhead;
      if (used >= budget.targetWordsPerUnit / sources.length || section.words > remaining) break;
    }
    if (!used) throw new Error("Could not read one of this lesson's sources. Restore it and try again.");
  }
  return excerpts;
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
  first?: FirstSection,
): Promise<BookId> => {
  const config = getConfig();
  const dataDir = options.dataDir ?? config.dataDir;
  const booksDir = options.booksDir !== undefined ? options.booksDir : config.booksDir;
  const notesDir = options.notesDir !== undefined ? options.notesDir : config.notesDir;
  const now = options.now ?? new Date();

  const unit = course.units[unitIndex];
  if (!unit) throw new Error(`Unit ${unitIndex + 1} does not exist in course ${course.id}.`);
  options.signal?.throwIfAborted();
  options.onPreview?.({ outline: {
    course: course.name, lessons: course.units.map((u) => u.title),
    index: unitIndex, objectives: unit.objectives ?? [],
    approach: unit.approach, project: unit.approach === "project" ? course.project : undefined,
  } });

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

  options.signal?.throwIfAborted();
  const tutor = await resolveSynthesizer(options);
  if (!tutor && unit.objectives?.length) {
    throw new Error("Could not reach your tutor to write this lesson. Please reconnect and try again.");
  }
  const aiContent = tutor ? await generateLesson({
    ...tutor, course, index: unitIndex, signal: deadline("lesson", options.signal),
    sourceGroups: [...Map.groupBy(excerpts.map((_, i) => i + 1), (n) => excerpts[n - 1].source.resourceId).values()],
    excerpts: excerpts.map((ex, i) => `[#cite-${i + 1}] ${ex.source.title} — ${ex.heading}\n${ex.excerpt}`),
  }, dataDir, options.onProgress, options.onPreview, first) : null;
  options.signal?.throwIfAborted();
  options.onProgress?.(aiContent ? "Saving the reviewed lesson…" : "Preparing a reading from your sources…");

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
  if (aiContent) {
    for (const sec of aiContent.sections) {
      compiledSections.push(sec);
      lines.push(`## ${sec.heading}`, "", sec.body, "");
    }
  } else if (excerpts.length) {
    lines.push("*Selected readings from your sources.*", "");
    excerpts.forEach((ex, i) => {
      const citeNum = i + 1;
      const bodyWithCite = `${ex.excerpt} [${ex.source.title} (${ex.source.publishedAt.slice(0, 4)})](#cite-${citeNum})`;
      compiledSections.push({ heading: ex.heading, body: bodyWithCite });
      lines.push(`## ${ex.heading}`, "", bodyWithCite, "");
    });
  } else {
    throw new Error("Could not write this lesson. Check your tutor connection or try another source.");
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
  const readingTime = minutesLeft(compiledSections.reduce((sum, s) => sum + wordCount(s.body), 0), 1);

  options.signal?.throwIfAborted();
  if (!creating && !(await readCourses(dataDir)).courses.some((c) => c.id === course.id)) {
    throw new Error("This course was removed.");
  }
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
                estimatedMinutes: (readingTime ?? 0) + budget.checkMinutes,
                lessonKind: aiContent ? "generated" as const : "reading" as const,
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

  if (aiContent) await clearDraft(dataDir, aiContent.id);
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
    project: draft.project,
    level: draft.depth,
    depth: draft.depth,
    horizon: draft.horizon,
    sittingMinutes: draft.sittingMinutes,
    weeklyHours: null,
    timeline: null,
    books: draft.books,
    units: draft.units.map((unit) => ({ ...unit, status: "pending" })),
    createdAt: now,
    updatedAt: now,
  };

  const unit1ResourceId = await compileUnit(initialCourse, 0, options, true, draft.first);
  if (draft.outlineKey) await clearDraft(dataDir, draft.outlineKey);
  const course = (await readCourses(dataDir)).courses.find((c) => c.id === courseId);
  if (!course) throw new Error("This course was removed.");
  return { course, unit1ResourceId };
};
