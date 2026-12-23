"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PlaceStore } from "@/components/book/place";
import { useStore } from "@/components/ui/store";
import type { TocEntry } from "@/components/reader/types";
import type { CourseContext } from "@/lib/shared/courses";
import { chapterOf, chapterSpan, isPassed, leftChapter, stepKey, stepStates, type ChapterQuiz, type QuizSkip, type StepState } from "@/lib/shared/quiz";
import { bookChapters, nextRetest, type SittingRecord } from "@/lib/shared/sitting";
import type { LearnerTurn } from "@/lib/shared/study";
import type { BookId, ProviderId } from "@/lib/shared/types";

interface Jobs {
  quizzes: ChapterQuiz[];
  skips: QuizSkip[];
  writing: string[];
  failed: { chapter: string; error: string }[];
}

/** How often to look for a quiz being written. */
const POLL_MS = 4000;

/**
 * How long a chapter outside a Course must have been open before leaving it counts as finishing it. Paging through a
 * book to find a place should not have a quiz written for every chapter passed on the way.
 */
const MIN_READ_MS = 20_000;

const request = (bookId: BookId, body: unknown, signal?: AbortSignal) =>
  fetch(`/api/books/${bookId}/quizzes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal });

/** The book fraction from which the reader counts as at the end of the book. The last chapter has no entry after it. */
const END_FRACTION = 0.99;

const post = async (bookId: BookId, body: unknown): Promise<Jobs> => {
  const response = await request(bookId, body);
  const answer = (await response.json().catch(() => null)) as (Jobs & { error?: string }) | null;
  if (!response.ok || !answer?.quizzes) throw new Error(answer?.error ?? `The quiz request failed with ${response.status}.`);
  return answer;
};

/**
 * The book's chapter quizzes. Leaving a chapter for the next one finishes it: its quiz is offered, and written in the
 * background if it has none. In a Course the chapters are the Course's and passing one opens the next; any other
 * chapter of any book gets the same quiz with nothing riding on it, and passing over its notice is remembered.
 */
export function useQuizzes({
  bookId,
  initial,
  initialSkips,
  courses,
  spot,
  toc,
  provider,
}: {
  bookId: BookId;
  initial: ChapterQuiz[];
  initialSkips: QuizSkip[];
  courses: CourseContext[];
  spot: PlaceStore;
  toc: TocEntry[] | null;
  provider: ProviderId | null;
}) {
  const [jobs, setJobs] = useState<Jobs>({ quizzes: initial, skips: initialSkips, writing: [], failed: [] });
  const [error, setError] = useState<string | null>(null);
  /* The chapter just finished, whose quiz the notice offers. */
  const [finished, setFinished] = useState<string | null>(null);
  /* Retests are worked out as of when the book was opened; the page is read again when the reader comes back to it. */
  const [openedAt] = useState(() => new Date());

  /** This book's chapters in any Course, each once. */
  const lesson = courses.some((course) => course.unitIndex !== undefined);
  const chapters = useMemo(() => [...new Set(courses.flatMap((course) => course.steps.filter((step) => step.bookId === bookId).map((step) => step.chapter)))], [courses, bookId]);
  /** The book's other chapters, from its own contents. Nothing is gated on these. */
  const ownChapters = useMemo(() => (toc ? bookChapters(toc, chapters) : []), [toc, chapters]);

  /** Each Course's steps with what this page knows: passes elsewhere from the server, and this book's from here. */
  const steps = useMemo(() => {
    const local = new Set(jobs.quizzes.filter(isPassed).map((quiz) => stepKey(bookId, quiz.chapter)));
    return courses.map((course) => {
      const passed = new Set(course.passed.filter((key) => !key.startsWith(`${bookId}\n`)));
      for (const key of local) passed.add(key);
      return { id: course.id, name: course.name, states: stepStates(course.steps, passed) };
    });
  }, [courses, jobs.quizzes, bookId]);

  /* Counts the changes this page sent. A read that began before the latest one is stale and is dropped. */
  const sent = useRef(0);
  /* Bumped when a look for a written quiz fails, so the next look is scheduled. */
  const [retry, setRetry] = useState(0);

  /* The order the sends began in, and the newest one whose answer is shown. An older answer never replaces a newer one. */
  const began = useRef(0);
  const shownSend = useRef(0);

  const send = useCallback(
    async (body: unknown, failure: string) => {
      sent.current += 1;
      const mine = ++began.current;
      try {
        const next = await post(bookId, body);
        sent.current += 1;
        if (mine > shownSend.current) {
          shownSend.current = mine;
          setJobs(next);
        }
        return true;
      } catch (problem) {
        setError(problem instanceof Error ? problem.message : failure);
        return false;
      }
    },
    [bookId],
  );

  const write = useCallback(
    async (chapter: string) => {
      if (!provider) {
        setError("No tutor is available to write the quiz.");
        return;
      }
      setError(null);
      const labels = lesson && toc ? toc.map((entry) => entry.label) : (toc && chapterSpan(toc, chapter)?.labels) ?? [chapter];
      await send({ op: "write", chapter, labels, provider }, "The quiz couldn't be started.");
    },
    [send, provider, toc, lesson],
  );

  /** Saves a finished test or retest. */
  const submit = useCallback(
    (sitting: SittingRecord) => {
      setError(null);
      return send({ op: "attempt", ...sitting }, "The attempt couldn't be saved.");
    },
    [send],
  );

  /** Remembers that the reader passed over a chapter's quiz, or the retest of one test, so its notice stays away. */
  const skip = useCallback(
    (chapter: string, retestOf?: string) => {
      /* An error from an earlier action is not about this one. */
      setError(null);
      void send({ op: "skip", chapter, retestOf }, "That couldn't be saved.");
    },
    [send],
  );

  /** Grades a written answer to one question. Resolves to the graded turn, to why it couldn't be graded, or to null when `signal` stopped it. */
  const grade = useCallback(
    async (chapter: string, questionId: string, answer: string, signal: AbortSignal): Promise<{ turn: LearnerTurn } | { error: string } | null> => {
      try {
        const response = await request(bookId, { op: "grade", chapter, questionId, answer, provider }, signal);
        const body = (await response.json().catch(() => null)) as { turn?: LearnerTurn; error?: string } | null;
        return response.ok && body?.turn ? { turn: body.turn } : { error: body?.error ?? `Grading failed with ${response.status}.` };
      } catch {
        return signal.aborted ? null : { error: "Could not reach the app." };
      }
    },
    [bookId, provider],
  );

  /* Once on opening, look for a quiz that is still being written, as after a reload. */
  useEffect(() => {
    const abort = new AbortController();
    const began = sent.current;
    void (async () => {
      try {
        const response = await fetch(`/api/books/${bookId}/quizzes`, { cache: "no-store", signal: abort.signal });
        if (!response.ok) return;
        const next = (await response.json()) as Jobs;
        if (!abort.signal.aborted && sent.current === began) setJobs(next);
      } catch {
        /* The poll below takes over when a quiz is being written. */
      }
    })();
    return () => abort.abort();
  }, [bookId]);

  /* While a quiz is being written, look for it now and then; it never blocks anything. */
  useEffect(() => {
    if (!jobs.writing.length) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      const began = sent.current;
      try {
        const response = await fetch(`/api/books/${bookId}/quizzes`, { cache: "no-store", signal: abort.signal });
        if (!response.ok) throw new Error(`Looking for the quiz failed with ${response.status}.`);
        const next = (await response.json()) as Jobs;
        /* A change sent since this look began is newer than it, so this look must not undo it. */
        if (abort.signal.aborted) return;
        if (sent.current === began) setJobs(next);
        /* A change was sent meanwhile: its own answer may fail and leave nothing to poll again, so look again. */
        else setRetry((n) => n + 1);
      } catch {
        if (!abort.signal.aborted) setRetry((n) => n + 1);
      }
    }, POLL_MS);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [jobs, bookId, retry]);

  const previous = useRef<number>(-1);
  const endOffered = useRef(new Set<string>());
  /* The chapter of the book's own the reader is in, and since when. */
  const stay = useRef<{ chapter: string | null; since: number }>({ chapter: null, since: 0 });
  const startWriting = useRef(write);
  const jobsRef = useRef(jobs);
  useEffect(() => {
    startWriting.current = write;
    jobsRef.current = jobs;
  });

  /* Subscribe directly to the place store so scrolling across chapters never re-renders BookWorkspace unless a chapter finishes. */
  useEffect(() => {
    if (lesson || !toc) return;
    const handlePlace = () => {
      const place = spot.get();
      const entry = place?.place?.chapter ?? null;
      const entryIndex = entry ? toc.indexOf(entry) : -1;
      const atEnd = (place?.position.fraction ?? 0) >= END_FRACTION;
      const index = entryIndex >= 0 && atEnd ? toc.length : entryIndex;
      if (index === previous.current) return;
      const before = previous.current;
      previous.current = index;
      if (index < 0) return;
      const left = stay.current;
      const here = chapterOf(toc, entryIndex, ownChapters);
      if (here !== left.chapter) stay.current = { chapter: here, since: Date.now() };
      if (before < 0 || index <= before) return;
      const latest = jobsRef.current;
      const offer = (chapter: string) => {
        if (index >= toc.length) {
          if (endOffered.current.has(chapter)) return;
          endOffered.current.add(chapter);
        }
        setFinished(chapter);
        if (!latest.quizzes.some((quiz) => quiz.chapter === chapter) && !latest.writing.includes(chapter)) void startWriting.current(chapter);
      };
      for (const chapter of chapters) {
        const span = chapterSpan(toc, chapter);
        if (span && before >= span.start && before < span.end && leftChapter(span, index)) offer(chapter);
      }
      const ending = index >= toc.length;
      const done = ending ? stay.current : left;
      const span = done.chapter && (ending || here !== done.chapter) ? chapterSpan(toc, done.chapter) : null;
      if (!span || !done.chapter || index < span.end || index > span.end + 1 || Date.now() - done.since < MIN_READ_MS) return;
      if (latest.skips.some((s) => s.chapter === done.chapter && !s.retestOf)) return;
      if (latest.quizzes.find((quiz) => quiz.chapter === done.chapter)?.attempts.some((attempt) => attempt.kind !== "review")) return;
      offer(done.chapter);
    };
    handlePlace();
    return spot.subscribe(handlePlace);
  }, [spot, toc, chapters, ownChapters, lesson]);

  /** The Course chapter being read (null for non-Course books so normal chapter changes never re-render BookWorkspace). */
  const current = useStore(spot, (place) => {
    if (!toc || !chapters.length) return null;
    const entry = place?.place?.chapter ?? null;
    const entryIndex = entry ? toc.indexOf(entry) : -1;
    return entryIndex >= 0 ? chapterOf(toc, entryIndex, chapters) : null;
  });
  let gate: { course: string; step: StepState } | null = null;
  if (current && !lesson) {
    for (const course of steps) {
      const step = course.states.find((s) => s.bookId === bookId && s.chapter === current);
      if (step?.locked) {
        gate = { course: course.name, step };
        break;
      }
    }
  }

  const quizFor = useCallback((chapter: string) => jobs.quizzes.find((quiz) => quiz.chapter === chapter), [jobs.quizzes]);
  /** Whether a Course reads the chapter, so that passing its quiz opens the next one. */
  const gated = useCallback((chapter: string) => !lesson && chapters.includes(chapter), [chapters, lesson]);
  const retest = useMemo(() => nextRetest(jobs.quizzes, jobs.skips, openedAt), [jobs.quizzes, jobs.skips, openedAt]);

  return {
    chapters,
    quizzes: jobs.quizzes,
    writing: jobs.writing,
    failed: jobs.failed,
    error,
    finished,
    dismissFinished: () => {
      setFinished(null);
      setError(null);
    },
    /** A retest that is due, to offer when nothing was just finished. */
    retest,
    current,
    gate,
    gated,
    steps,
    quizFor,
    write,
    submit,
    skip,
    grade,
  };
}

export type QuizzesApi = ReturnType<typeof useQuizzes>;
