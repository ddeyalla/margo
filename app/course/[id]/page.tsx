import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Check, Lock, MessagesSquare } from "lucide-react";
import { GenerateLesson } from "@/components/courses/StartLearningBox";
import { DeleteCourse } from "@/components/courses/DeleteCourse";
import { PageShell } from "@/components/courses/PageShell";
import { CourseBookLine, RoadmapFacts } from "@/components/courses/RoadmapCard";
import { Spinner } from "@/components/ui";
import { readingProgress, stepQuizzes, type StepQuiz } from "@/lib/server/courses/progress";
import { readCourses } from "@/lib/server/courses/store";
import { courseSteps } from "@/lib/shared/courses";
import { stepKey, stepStates, type StepState } from "@/lib/shared/quiz";

export default function CoursePage({ params }: PageProps<"/course/[id]">) {
  return (
    <PageShell>
      <Suspense fallback={<Spinner />}>
        <CourseView params={params} />
      </Suspense>
    </PageShell>
  );
}

async function CourseView({ params }: Pick<PageProps<"/course/[id]">, "params">) {
  await connection();
  const { id } = await params;
  const { courses } = await readCourses();
  const course = courses.find((c) => c.id === id);
  if (!course) notFound();
  if (course.units.some((unit) => unit.status || unit.unitResourceId)) {
    const ids = course.units.map((u) => u.unitResourceId).filter(Boolean);
    const duplicate = new Set(ids).size !== ids.length;
    return (
      <div className="flex flex-col gap-6">
        <h1 className="font-reading text-display text-paper">{course.name}</h1>
        {duplicate && <p role="alert" className="text-body text-fog">Some lessons in this older course point to the same saved text. Only the shared copy is available.</p>}
        <ol className="divide-y divide-line">
          {course.units.map((unit, index) => (
            <li key={index} className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3 py-4 sm:grid-cols-[auto_1fr_auto]">
              <span className="text-label tabular-nums text-dim">{String(index + 1).padStart(2, "0")}</span>
              <div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
                <h2 className="text-callout font-medium text-paper">{unit.title}</h2>
                {unit.lessonKind === "reading" && <p className="text-label text-fog">Source reading</p>}
                {unit.objectives?.length ? (
                  <ul className="space-y-1 text-body leading-relaxed text-fog">
                    {unit.objectives.map((objective, i) => <li key={i}>{objective}</li>)}
                  </ul>
                ) : null}
                {unit.prerequisites?.length ? (
                  <p className="text-label text-dim">Builds on {unit.prerequisites.join(" · ")}</p>
                ) : null}
              </div>
              <div className="col-start-2 flex min-w-0 sm:col-start-3 sm:max-w-60 sm:justify-end">
                {unit.unitResourceId ? (
                  <Link className="rounded-md bg-panel-raised px-3 py-1.5 text-body font-medium text-paper shadow-chip hover:bg-panel-hover"
                    href={`/book/${unit.unitResourceId}`}>Open</Link>
                ) : <GenerateLesson courseId={course.id} index={index} label="Start lesson" />}
              </div>
            </li>
          ))}
        </ol>
        <DeleteCourse id={course.id} />
      </div>
    );
  }
  const [progress, quizzes] = await Promise.all([readingProgress(course), stepQuizzes(course)]);
  const present = course.books.filter((book) => book.bookId);
  const states = new Map(
    stepStates(courseSteps(course), new Set([...quizzes].filter(([, quiz]) => quiz.passed).map(([key]) => key))).map((state) => [stepKey(state.bookId, state.chapter), state]),
  );
  const passedCount = [...states.values()].filter((state) => state.passed).length;
  const books = new Map(course.books.map((book) => [book.key, book]));
  const started = present.filter((book) => progress.get(book.bookId!) !== null).length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-display text-paper">{course.name}</h1>
        <p className="text-callout leading-relaxed text-fog">{course.goal}</p>
        <RoadmapFacts roadmap={course} />
        <p className="text-label tabular-nums text-dim">
          {started} of {present.length} {present.length === 1 ? "book" : "books"} started
          {course.books.length > present.length ? ` · ${course.books.length - present.length} to find` : null}
          {states.size ? ` · ${passedCount} of ${states.size} ${states.size === 1 ? "chapter" : "chapters"} passed` : null}
        </p>
        <div className="mt-1 flex items-center gap-2">
          {course.planId ? (
            <Link
              href={`/plan?id=${course.planId}`}
              className="press inline-flex h-7 items-center gap-1.5 rounded-sm bg-panel-raised px-2.5 text-label font-medium text-paper shadow-chip hover:bg-panel-hover"
            >
              <MessagesSquare aria-hidden className="size-3.5" />
              Change the plan
            </Link>
          ) : null}
          <DeleteCourse id={course.id} />
        </div>
      </div>


      <section className="flex flex-col gap-4">
        <h2 className="text-body font-semibold uppercase tracking-wide text-dim">Units</h2>
        <ol className="flex flex-col gap-4">
          {course.units.map((unit, index) => (
            <li key={index} className="flex flex-col gap-2 rounded-xl bg-panel px-4 py-3 shadow-canvas">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-callout font-medium text-paper">
                  {index + 1}. {unit.title}
                  {unit.estimatedMinutes ? (
                    <span className="font-normal text-dim"> · ~{unit.estimatedMinutes} min</span>
                  ) : unit.weeks ? (
                    <span className="font-normal text-dim"> · {unit.weeks} wk</span>
                  ) : null}
                </p>
              </div>
              {unit.concepts.length ? <p className="text-label leading-snug text-dim">{unit.concepts.join(" · ")}</p> : null}
              {unit.sources?.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {unit.sources.map((src, sIdx) => (
                    <span key={sIdx} className="rounded bg-panel-raised px-2 py-0.5 text-[11px] text-fog">
                      {src.title} ({src.publishedAt.slice(0, 4)})
                    </span>
                  ))}
                </div>
              ) : null}
              {unit.readings.map((reading, r) => {
                const book = books.get(reading.book);
                return (
                  <div key={r} className="flex flex-col gap-0.5">
                    <p className="text-body text-fog">{book?.title ?? reading.book}</p>
                    <ul className="flex flex-col gap-0.5 pl-3">
                      {reading.chapters.map((chapter, c) => (
                        <li key={c} className={`flex items-baseline gap-2 text-label leading-snug ${chapter.inBook || chapter.unchecked || !book?.bookId ? "text-prose/80" : "text-dim"}`}>
                          <span className="min-w-0">
                            {chapter.title}
                            {!chapter.inBook && !chapter.unchecked && book?.bookId ? " (not found in your copy)" : null}
                          </span>
                          {book?.bookId && chapter.inBook ? (
                            <ChapterStatus
                              bookId={book.bookId}
                              chapter={chapter.title}
                              state={states.get(stepKey(book.bookId, chapter.title))}
                              quiz={quizzes.get(stepKey(book.bookId, chapter.title))}
                            />
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-body font-semibold uppercase tracking-wide text-dim">Books</h2>
        <div className="flex flex-col rounded-xl bg-panel px-4 py-2 shadow-canvas">
          {course.books.map((book) => (
            <CourseBookLine key={book.key} book={book} progress={book.bookId ? (progress.get(book.bookId) ?? null) : undefined} />
          ))}
        </div>
      </section>
    </div>
  );
}

/** Where a Course chapter stands: passed, its quiz ready or being written, or waiting on the chapter before it. */
function ChapterStatus({ bookId, chapter, state, quiz }: { bookId: string; chapter: string; state?: StepState; quiz?: StepQuiz }) {
  if (!state) return null;
  const href = `/book/${bookId}?quiz=${encodeURIComponent(chapter)}`;
  if (state.passed)
    return (
      <span className="inline-flex shrink-0 items-center gap-1 text-live">
        <Check aria-hidden className="size-3" />
        Passed
      </span>
    );
  if (quiz?.written)
    return (
      <Link href={href} className="press shrink-0 font-medium text-paper underline-offset-2 hover:underline">
        Take quiz
      </Link>
    );
  if (quiz?.writing) return <span className="shrink-0 text-dim">Quiz being written</span>;
  if (state.locked)
    return (
      <span className="inline-flex shrink-0 items-center gap-1 text-dim" title={state.previous ? `Comes after “${state.previous.chapter}”` : undefined}>
        <Lock aria-hidden className="size-3" />
        After the one before
      </span>
    );
  return <span className="shrink-0 text-dim">Quiz after reading</span>;
}
