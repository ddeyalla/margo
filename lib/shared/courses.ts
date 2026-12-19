import { firstObject } from "./json";
import { WORDS_PER_MINUTE } from "./reading-time";
import type { BookId, ProviderId } from "./types";

/** A book a Course reads. `bookId` is set when the library has it; otherwise it is still to find. */
export interface CourseBook {
  /** The roadmap's own name for the book, which readings point at. */
  key: string;
  title: string;
  author: string | null;
  edition: string | null;
  bookId: BookId | null;
}

/**
 * A chapter to read. When the book is in the library and the chapter was found in its table of contents, `title`
 * is that table's own label, the same one the reader reports, and `inBook` is true. Otherwise it is the tutor's
 * name for it.
 */
export interface CourseChapter {
  title: string;
  inBook: boolean;
  /**
   * True when the book's chapter list is not known (no table of contents read yet), so `inBook` is false only
   * because nobody could look. Show "not in your copy" only when `inBook` is false and this is not set.
   */
  unchecked?: true;
}

export interface CourseReading {
  book: string;
  chapters: CourseChapter[];
}

export type CourseDepth = "beginner" | "intermediate" | "advanced";
export type CourseHorizon = "sprint" | "focused" | "deep";
export type SittingMinutes = 15 | 30 | 45;

export interface CourseUnitSource {
  title: string;
  publishedAt: string;
  resourceId: BookId | null;
  url: string | null;
}

export interface CourseUnit {
  title: string;
  concepts: string[];
  approach?: "explain" | "guided" | "project";
  /** Teaching plan for a generated lesson. Older plans and source readings may omit it. */
  objectives?: string[];
  prerequisites?: string[];
  misconception?: string;
  /** What a successful application looks like, independent of any learner's actual results. */
  mastery?: string;
  /** Rough weeks the unit takes at the Course's weekly time, or null when the tutor gave none. */
  weeks: number | null;
  readings: CourseReading[];
  /** Compiled Unit .md resource id, when compiled by the Pareto Course compiler. */
  unitResourceId?: BookId;
  /** A source reading contains selected excerpts. A generated lesson has passed tutor review. */
  lessonKind?: "reading" | "generated";
  /** Top-of-unit 1-line Prediction Prompt question (max 1 per Unit). */
  predictionPrompt?: string;
  /** Short hint telling the Learner which section answers the Prediction Prompt. */
  predictionAnswerHint?: string;
  /** Saved Learner guess for the Prediction Prompt (zero penalty). */
  predictionGuess?: string;
  /** True when the Learner tapped "Just show me" on the Prediction Prompt. */
  predictionSkipped?: boolean;
  /** Estimated minutes for reading + end-of-unit check. */
  estimatedMinutes?: number;
  /** Verified primary sources cited inside this Unit. */
  sources?: CourseUnitSource[];
  /** The next pending lesson can be prepared while its predecessor is being read. */
  status?: "pending" | "compiling" | "ready" | "failed";
}

/** What the tutor proposes in the planning chat, matched against the library. */
export interface Roadmap {
  name: string;
  goal: string;
  level: string;
  weeklyHours: number | null;
  /** The rough timeline in words, such as "about 10 weeks". */
  timeline: string | null;
  /** Structured Wedge A depth setting. */
  depth?: CourseDepth;
  /** Structured Wedge A horizon setting. */
  horizon?: CourseHorizon;
  /** Learner's daily sitting budget in minutes. */
  sittingMinutes?: SittingMinutes;
  books: CourseBook[];
  units: CourseUnit[];
}

export interface Course extends Roadmap {
  project?: string;
  id: string;
  /** The planning chat it came from; approving there again updates this Course. */
  planId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlanMessage {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  partial?: boolean;
  /** On an answer that proposed a roadmap. */
  roadmap?: Roadmap;
}

/** The home chat that plans a Course. */
export interface Plan {
  id: string;
  provider: ProviderId;
  sessionId: string | null;
  messages: PlanMessage[];
  courseId: string | null;
  createdAt: string;
}

/** DATA_DIR/courses.json. */
export interface CoursesFile {
  courses: Course[];
  plans: Plan[];
}

export const emptyCourses = (): CoursesFile => ({ courses: [], plans: [] });

/** What the planner knows about a library book. `chapters` is null when its text has not been read yet. */
export interface LibraryEntry {
  id: BookId;
  title: string;
  author: string | null;
  chapters: string[] | null;
}

/** The fence an answer puts its roadmap in. */
export const ROADMAP_FENCE = /```roadmap\s*\n([\s\S]*?)(?:\n```|$)/;

/** The answer's words without its roadmap fence, for showing. */
export const withoutRoadmap = (text: string): string => text.replace(ROADMAP_FENCE, "").trim();

const LIMITS = { units: 16, books: 16, chapters: 40, concepts: 12, readings: 200, text: 300 } as const;

const text = (value: unknown, max: number = LIMITS.text): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/\s+/g, " ").trim();
  return trimmed ? trimmed.slice(0, max) : null;
};

const texts = (value: unknown, max: number): string[] =>
  Array.isArray(value) ? value.map((item) => text(item)).filter((item): item is string => item !== null).slice(0, max) : [];

const positive = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.round(value * 10) / 10 : null);

/** The roadmap as the tutor wrote it, before any matching. */
export interface DraftRoadmap extends Omit<Roadmap, "books" | "units"> {
  books: { key: string; libraryId: string | null; title: string; author: string | null; edition: string | null }[];
  units: { title: string; concepts: string[]; weeks: number | null; readings: { book: string; chapters: string[] }[] }[];
}

/**
 * Reads the roadmap fence of an answer. Returns null when the answer has none, and a reason to send back when it
 * has one that can't be used.
 */
export const parseRoadmap = (answer: string): DraftRoadmap | string | null => {
  const fence = ROADMAP_FENCE.exec(answer);
  if (!fence) return null;
  const json = firstObject(fence[1]);
  if (!json) return "The roadmap block had no JSON object.";
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch (error) {
    return `The roadmap JSON did not parse: ${error instanceof Error ? error.message : "unknown error"}.`;
  }
  if (!value || typeof value !== "object") return "The roadmap was not a JSON object.";
  const raw = value as Record<string, unknown>;
  const name = text(raw.name);
  const goal = text(raw.goal, 600);
  if (!name || !goal) return 'The roadmap needs a "name" and a "goal".';
  if (!Array.isArray(raw.books) || !raw.books.length) return 'The roadmap needs a non-empty "books" list.';
  if (!Array.isArray(raw.units) || !raw.units.length) return 'The roadmap needs a non-empty "units" list.';

  const books: DraftRoadmap["books"] = [];
  for (const item of raw.books.slice(0, LIMITS.books)) {
    const book = (item ?? {}) as Record<string, unknown>;
    const key = text(book.key, 40);
    const title = text(book.title);
    if (!key || !title) return 'Every book needs a "key" and a "title".';
    if (books.some((b) => b.key === key)) return `Two books share the key "${key}".`;
    books.push({ key, title, libraryId: text(book.libraryId, 80), author: text(book.author), edition: text(book.edition) });
  }

  const units: DraftRoadmap["units"] = [];
  for (const item of raw.units.slice(0, LIMITS.units)) {
    const unit = (item ?? {}) as Record<string, unknown>;
    const title = text(unit.title);
    if (!title) return 'Every unit needs a "title".';
    const readings: DraftRoadmap["units"][number]["readings"] = [];
    for (const reading of (Array.isArray(unit.readings) ? unit.readings : []).slice(0, LIMITS.readings)) {
      const r = (reading ?? {}) as Record<string, unknown>;
      const book = text(r.book, 40);
      if (!book || !books.some((b) => b.key === book)) return `A reading in "${title}" names a book key that isn't in "books".`;
      readings.push({ book, chapters: texts(r.chapters, LIMITS.chapters) });
    }
    units.push({ title, concepts: texts(unit.concepts, LIMITS.concepts), weeks: positive(unit.weeks), readings });
  }

  return {
    name,
    goal,
    level: text(raw.level) ?? "Not stated",
    weeklyHours: positive(raw.weeklyHours),
    timeline: text(raw.timeline),
    books,
    units,
  };
};

/** Letters and digits only, lowercased, so punctuation, case and spacing don't matter. */
export const squashed = (value: string) =>
  value.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** The runs of digits in a name, in order ("Chapter 4" gives ["4"]). */
const digitRuns = (value: string): string[] => value.normalize("NFKD").match(/\p{Nd}+/gu) ?? [];

/** The chapter number of a label: the number after "chapter" or "ch.", else the first number. */
const chapterNumber = (value: string): string | undefined => {
  const text = value.normalize("NFKD");
  return /(?<![\p{L}])(?:chapter|ch)\.?\s*(\p{Nd}+)/iu.exec(text)?.[1] ?? digitRuns(text)[0];
};

/** False when both names carry numbers and the chapter numbers differ ("Chapter 4" and "Chapter 5"; "Part 2, Chapter 5" and "Chapter 5" agree). */
const numbersAgree = (a: string, b: string): boolean => {
  const left = chapterNumber(a);
  const right = chapterNumber(b);
  return left === undefined || right === undefined || left === right;
};

/** How alike two names are, from 0 to 1: the Dice coefficient of their letter pairs. */
export const similarity = (a: string, b: string): number => {
  const left = squashed(a);
  const right = squashed(b);
  if (left === right) return left ? 1 : 0;
  const pairs = new Map<string, number>();
  for (let i = 0; i < left.length - 1; i++) pairs.set(left.slice(i, i + 2), (pairs.get(left.slice(i, i + 2)) ?? 0) + 1);
  let shared = 0;
  for (let i = 0; i < right.length - 1; i++) {
    const pair = right.slice(i, i + 2);
    const count = pairs.get(pair) ?? 0;
    if (count) {
      shared++;
      pairs.set(pair, count - 1);
    }
  }
  const total = left.length - 1 + right.length - 1;
  return total > 0 ? (2 * shared) / total : 0;
};

/* A subtitle or series name after a colon or dash doesn't make a different book. */
const mainTitle = (title: string) => title.split(/[:(]| [-–—] /)[0];

/** The library book a planned title names, if any. */
export const matchBook = (planned: { title: string; author: string | null }, library: readonly LibraryEntry[]): LibraryEntry | null => {
  let best: LibraryEntry | null = null;
  let bestScore = 0;
  let bestAuthor = 0;
  for (const entry of library) {
    // Two titles with different volume or edition numbers are different books. The main title counts only for the same volume.
    const [wantRuns, haveRuns] = [digitRuns(planned.title).join(","), digitRuns(entry.title).join(",")];
    if (wantRuns && haveRuns && wantRuns !== haveRuns) continue;
    const sameVolume = !wantRuns || !haveRuns || wantRuns === haveRuns;
    const score = Math.max(similarity(planned.title, entry.title), sameVolume ? similarity(mainTitle(planned.title), mainTitle(entry.title)) : 0);
    // The author breaks a tie between books with the same title.
    const author = planned.author && entry.author ? similarity(planned.author, entry.author) : 0;
    if (score > bestScore || (score === bestScore && score > 0 && author > bestAuthor)) [best, bestScore, bestAuthor] = [entry, score, author];
  }
  return bestScore >= 0.85 ? best : null;
};

/**
 * The book's own label for a planned chapter: the same label, or one that starts with it ("Chapter 3" for
 * "Chapter 3: Outcomes"), or failing that the closest one. Null when nothing is close.
 * A label with a different number never matches ("Chapter 4" is not "Chapter 5" or "Chapter 40").
 */
export const matchChapter = (plannedLabel: string, chapters: readonly string[]): string | null => {
  // "Part 2, Chapter 5" names the same chapter as "Chapter 5", when a chapter number follows.
  const planned = plannedLabel.replace(/^\s*part\s+\p{Nd}+\s*[,:.\-–—]?\s*(?=(?:chapter|ch)\b)/iu, "");
  const want = squashed(planned);
  if (!want) return null;
  const exact = chapters.find((chapter) => squashed(chapter) === want);
  if (exact) return exact;
  const candidates = chapters.filter((chapter) => numbersAgree(planned, chapter));
  const prefixed = candidates.filter((chapter) => {
    const have = squashed(chapter);
    if (have.length === 0 || Math.min(have.length, want.length) < 6) return false;
    const [short, long] = have.length < want.length ? [have, want] : [want, have];
    // After the shared start, a digit would make a longer number ("chapter1" and "chapter10").
    return long.startsWith(short) && !/\p{Nd}/u.test(long[short.length] ?? "");
  });
  if (prefixed.length === 1) return prefixed[0];
  let best: string | null = null;
  let bestScore = 0;
  for (const chapter of candidates) {
    const score = similarity(planned, chapter);
    if (score > bestScore) [best, bestScore] = [chapter, score];
  }
  return bestScore >= 0.75 ? best : null;
};

/**
 * Matches a drafted roadmap against the library: each book to the library book it names, by the id the tutor
 * was given or failing that by title, and each chapter of a book that is there to that book's own label.
 */
export const resolveRoadmap = (draft: DraftRoadmap, library: readonly LibraryEntry[]): Roadmap => {
  const byId = new Map(library.map((entry) => [entry.id as string, entry]));
  const found = new Map<string, LibraryEntry | null>();
  const books: CourseBook[] = draft.books.map((book) => {
    const entry = (book.libraryId && byId.get(book.libraryId)) || matchBook(book, library);
    found.set(book.key, entry ?? null);
    return {
      key: book.key,
      title: entry?.title ?? book.title,
      author: entry ? (entry.author ?? book.author) : book.author,
      edition: book.edition,
      bookId: entry?.id ?? null,
    };
  });
  const units: CourseUnit[] = draft.units.map((unit) => ({
    title: unit.title,
    concepts: unit.concepts,
    weeks: unit.weeks,
    readings: unit.readings.map((reading) => {
      const chapters = found.get(reading.book)?.chapters ?? null;
      const seen = new Set<string>();
      return {
        book: reading.book,
        chapters: reading.chapters.flatMap((title) => {
          const label = chapters && matchChapter(title, chapters);
          const chapter: CourseChapter = label ? { title: label, inBook: true } : chapters ? { title, inBook: false } : { title, inBook: false, unchecked: true };
          if (seen.has(chapter.title)) return [];
          seen.add(chapter.title);
          return [chapter];
        }),
      };
    }),
  }));
  return { name: draft.name, goal: draft.goal, level: draft.level, weeklyHours: draft.weeklyHours, timeline: draft.timeline, books, units };
};

/** One chapter of a library book a Course reads, in Course order. */
export interface CourseStep {
  bookId: BookId;
  chapter: string;
  unit: number;
}

/** Every found chapter of every library book in the Course, in the order the units read them, each once. */
export const courseSteps = (course: Pick<Roadmap, "books" | "units">): CourseStep[] => {
  const ids = new Map(course.books.map((book) => [book.key, book.bookId]));
  const seen = new Set<string>();
  const steps: CourseStep[] = [];
  course.units.forEach((unit, index) => {
    for (const reading of unit.readings) {
      const bookId = ids.get(reading.book);
      if (!bookId) continue;
      for (const chapter of reading.chapters) {
        const key = `${bookId}\n${chapter.title}`;
        if (!chapter.inBook || seen.has(key)) continue;
        seen.add(key);
        steps.push({ bookId, chapter: chapter.title, unit: index });
      }
    }
  });
  return steps;
};

/** One line of the /api/plans response stream (newline-delimited JSON). */
export type PlanStreamEvent =
  | { type: "plan"; plan: Plan }
  | { type: "text"; delta: string }
  /** The roadmap didn't parse and went back to the tutor once. */
  | { type: "fixing" }
  | { type: "error"; message: string }
  | { type: "done"; plan: Plan };

/** A Course as one book's page needs it: its steps, and which steps are passed, read from every book's quizzes. */
export interface CourseContext {
  id: string;
  name: string;
  steps: CourseStep[];
  /** `stepKey`s of passed steps. */
  passed: string[];
  /** Structured Wedge A Course depth, when set. */
  depth?: CourseDepth;
  /** Structured Wedge A Course horizon, when set. */
  horizon?: CourseHorizon;
  /** Unit metadata when this book is a compiled Course Unit. */
  unitIndex?: number;
  unitCount?: number;
  unitTitle?: string;
  nextResourceId?: BookId;
  sharedResource?: boolean;
}

export interface UnitBudget {
  unitCount: number;
  readingMinutes: number;
  checkMinutes: number;
  targetWordsPerUnit: number;
  maxWordsPerUnit: number;
}

/**
 * Sampling and pacing budget for source excerpts. Generated lessons follow their learning objectives.
 * Uses 230 wpm reading speed plus 3-5 minutes reserved for the end-of-unit check.
 */
export const unitBudget = (horizon: CourseHorizon, sittingMinutes: SittingMinutes): UnitBudget => {
  const unitCount = horizon === "sprint" ? 3 : horizon === "focused" ? 5 : 8;
  const checkMinutes = sittingMinutes === 15 ? 3 : sittingMinutes === 30 ? 5 : 7;
  const readingMinutes = Math.max(8, sittingMinutes - checkMinutes);
  const targetWordsPerUnit = Math.round(readingMinutes * WORDS_PER_MINUTE * 0.85);
  const maxWordsPerUnit = Math.round(readingMinutes * WORDS_PER_MINUTE);
  return { unitCount, readingMinutes, checkMinutes, targetWordsPerUnit, maxWordsPerUnit };
};

/** Depth-specific framing passed to the compiler, tutor system prompt, and Glances. */
export const depthGuidance = (depth: CourseDepth): string => {
  if (depth === "beginner") {
    return "Learner depth: Beginner. Use plain language, concrete analogies, and step-by-step scaffolding. Explain foundational terms clearly before combining them.";
  }
  if (depth === "advanced") {
    return "Learner depth: Advanced. Skip introductory definitions. Focus on edge cases, failure modes, primary derivations, trade-offs, and concise direct critique.";
  }
  return "Learner depth: Intermediate. Focus on mental models, architecture trade-offs, and practical application. Skip basic definitions unless a subtle distinction matters.";
};
