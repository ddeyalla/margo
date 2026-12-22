import { ImportDocument } from "@/components/library/ImportDocument";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { BookOpen, ChevronRight, FolderX, NotebookPen } from "lucide-react";
import { FINISHED, type Shelf, type ShelfBook } from "@/components/library/BookList";
import { LibraryTabs } from "@/components/library/LibraryTabs";
import { readCourses } from "@/lib/server/courses/store";
import { pendingSuggestions } from "@/lib/server/suggestions";
import { SuggestionInbox } from "@/components/courses/SuggestionInbox";
import { StartLearningBox } from "@/components/courses/StartLearningBox";
import { LibrarySettings } from "@/components/library/LibrarySettings";
import { MissingBooks } from "@/components/library/MissingBooks";
import { RefreshOnReturn } from "@/components/library/RefreshOnReturn";
import { LibrarySearch } from "@/components/search/LibrarySearch";
import { EmptyState } from "@/components/ui";
import { getFolders } from "@/lib/server/config";
import { libraryProblem, readLibrary, type ScannedLibrary } from "@/lib/server/library";
import { readSettings } from "@/lib/server/settings";
import { listMissing, type MissingBooks as Missing } from "@/lib/server/missing-books";
import { bookStateUpdatedAt, readBookState } from "@/lib/server/store";

const RECENT_LIMIT = 2;


async function HomeHeader() {
  await connection();
  const { books, notes } = getFolders();
  return (
    <header className="mb-14 flex flex-wrap items-center gap-3">
      <h1 className="text-display text-paper">Margo</h1>
      <div className="ml-auto flex items-center gap-2">
        <LibrarySearch />
        <ImportDocument />
        <Link
          href="/notes"
          className="inline-flex h-7 items-center gap-1.5 rounded-sm bg-panel-raised px-2.5 text-label font-medium text-paper shadow-chip hover:bg-panel-hover"
        >
          <NotebookPen aria-hidden className="size-3.5" />
          Notes
        </Link>
        <LibrarySettings books={books} notes={notes} />
      </div>
    </header>
  );
}

function HomeHeaderSkeleton() {
  return (
    <header className="mb-14 flex flex-wrap items-center gap-3">
      <h1 className="text-display text-paper">Margo</h1>
    </header>
  );
}

async function Library() {
  await connection();

  let library: ScannedLibrary;
  try {
    library = await readLibrary();
  } catch (error) {
    return (
      <section aria-labelledby="resources-heading" className="mt-4">
        <h2 id="resources-heading" className="mb-4 text-section text-fog">
          Resources
        </h2>
        <EmptyState icon={<FolderX />} title="Could not read your books folder" body={libraryProblem(error)} />
      </section>
    );
  }
  const { books } = library;
  const { libraryView } = await readSettings().catch(() => ({ libraryView: "shelf" as const }));

  const [catalog, suggestions] = await Promise.all([
    readCourses().catch(() => null),
    pendingSuggestions().catch(() => []),
  ]);
  const courses = catalog?.courses ?? [];
  const lessons = new Map(courses.flatMap((course) => course.units.flatMap((unit, index) =>
    unit.unitResourceId ? [[unit.unitResourceId, { course, index }] as const] : [],
  )));
  const entries = await Promise.all(
    books.map(async (book) => {
      /* One unreadable state file shows that resource from its file name, without progress, rather than failing the shelf. */
      const [state, updatedAt] = await Promise.all([
        readBookState(book.id).catch(() => null),
        bookStateUpdatedAt(book.id),
      ]);
      const shelfBook: ShelfBook = {
        id: book.id,
        format: book.format,
        title: state?.meta?.title || book.fileTitle,
        author: state?.meta?.author ?? book.fileAuthor,
        sizeBytes: book.sizeBytes,
        progress: state?.position?.fraction ?? null,
        cover: `/api/books/${book.id}/cover?v=${Date.parse(book.modifiedAt)}`,
      };
      return { folder: book.folder, shelfBook, readAt: state?.lastReadAt ? Date.parse(state.lastReadAt) : state?.position ? updatedAt?.getTime() : null };
    }),
  );
  /* The list of missing books is a way back to lost data, never a reason the shelf fails to show. */
  const { missing, candidates } = await listMissing(library).catch((error: unknown): Missing => {
    console.warn("Could not list missing books:", error);
    return { missing: [], candidates: [] };
  });

  const shelves = new Map<string, ShelfBook[]>();
  for (const { folder, shelfBook } of entries) {
    if (lessons.has(shelfBook.id)) continue;
    const shelf = shelves.get(folder);
    if (shelf) shelf.push(shelfBook);
    else shelves.set(folder, [shelfBook]);
  }
  const sorted: Shelf[] = [...shelves.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([folder, list]) => ({ folder, books: list.sort((a, b) => a.title.localeCompare(b.title)) }));
  const seen = new Set<string>();
  const recent = entries
    .filter(({ readAt, shelfBook }) => readAt && (shelfBook.progress ?? 0) < FINISHED)
    .sort((a, b) => (b.readAt ?? 0) - (a.readAt ?? 0))
    .filter(({ shelfBook }) => {
      const id = lessons.get(shelfBook.id)?.course.id ?? shelfBook.id;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, RECENT_LIMIT);

  return (
    <>
      {!!recent.length && (
        <section className="mb-12" aria-label="Continue learning">
          <h2 className="mb-4 text-section text-paper">Continue learning</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {recent.map(({ shelfBook: book }) => {
              const lesson = lessons.get(book.id);
              const shared = lesson && lesson.course.units.filter((unit) => unit.unitResourceId === book.id).length > 1;
              return (
                <Link key={book.id} href={`/book/${book.id}`} className="press flex min-w-0 items-center gap-4 rounded-xl bg-panel px-4 py-4 shadow-chip hover:bg-panel-hover">
                  <BookOpen aria-hidden className="size-5 shrink-0 text-fog" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-callout font-medium text-paper">{lesson?.course.name ?? book.title}</p>
                    <p className="mt-1 truncate text-label text-dim">
                      {shared ? "Shared lesson · Open saved text" : lesson ? `Lesson ${lesson.index + 1} of ${lesson.course.units.length} · ${lesson.course.units[lesson.index].title}` :
                        [book.author, book.progress !== null && `${Math.round(book.progress * 100)}%`].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-dim" />
                </Link>
              );
            })}
          </div>
        </section>
      )}
      {!!suggestions.length && (
        <details className="mb-6 text-body text-fog">
          <summary className="mb-3 cursor-pointer">Today · {suggestions.length} pending</summary>
          <SuggestionInbox suggestions={suggestions} />
        </details>
      )}
      {!catalog && <p role="alert" className="mb-4 text-body text-danger">Could not load courses. Reload to try again.</p>}
      {books.length || courses.length ? (
        <LibraryTabs shelves={sorted} saved={libraryView} hasCourses={!!courses.length} courses={
          courses.length ? (
            <ul className="divide-y divide-line">
              {courses.toReversed().map((course) => (
                <li key={course.id}>
                  <Link href={`/course/${course.id}`} className="flex items-center gap-3 rounded-lg px-3 py-4 hover:bg-tint">
                    <span className="min-w-0 flex-1 truncate text-callout text-paper">{course.name}</span>
                    <span className="text-label text-dim">{course.units.length} {course.units.length === 1 ? "lesson" : "lessons"}</span>
                    <ChevronRight aria-hidden className="size-4 text-dim" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-body text-dim">Start a topic above to create your first course.</p>
        } />
      ) : <p className="text-center text-body text-dim">You can also add EPUB or PDF books in Settings.</p>}
      {!!missing.length && <div className="mt-12"><MissingBooks books={missing} candidates={candidates} /></div>}
    </>
  );
}

/* Neutral rows rather than either view's look, so loading doesn't flash a grid before a shelf or the other way round. */
function ResourcesSkeleton() {
  return (
    <div aria-hidden className="mt-4 flex flex-col gap-6">
      <div className="h-4 w-32 animate-pulse rounded-xs bg-tint" />
      <div className="h-56 animate-pulse rounded-lg bg-tint" />
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-full bg-ink">
      <main className="mx-auto w-full max-w-[1080px] px-5 pb-24 pt-8 sm:px-8">
        <RefreshOnReturn />
        <Suspense fallback={<HomeHeaderSkeleton />}>
          <HomeHeader />
        </Suspense>
        <StartLearningBox />
        <Suspense fallback={<ResourcesSkeleton />}>
          <Library />
        </Suspense>
      </main>
    </div>
  );
}
