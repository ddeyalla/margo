import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { BookOpen, ChevronDown, FolderX, NotebookPen } from "lucide-react";
import type { Shelf, ShelfBook } from "@/components/library/BookList";
import { LibraryBooks, LibraryViewToggle } from "@/components/library/LibraryView";
import { HomeCourses } from "@/components/courses/HomeCourses";
import { StartLearningBox } from "@/components/courses/StartLearningBox";
import { TodayCard } from "@/components/courses/TodayCard";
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

const RECENT_LIMIT = 4;

const plural = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

async function HomeHeader() {
  await connection();
  const { books, notes } = getFolders();
  return (
    <header className="mb-10 flex flex-wrap items-center gap-3">
      <h1 className="text-display text-paper">Margo</h1>
      <div className="ml-auto flex items-center gap-2">
        <LibrarySearch />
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
    <header className="mb-10 flex flex-wrap items-center gap-3">
      <h1 className="text-display text-paper">Margo</h1>
    </header>
  );
}

async function ResourcesShelf() {
  await connection();
  const { books: booksFolder } = getFolders();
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

  if (!books.length) {
    return (
      <section aria-labelledby="resources-heading" className="mt-4 flex flex-col gap-3">
        <h2 id="resources-heading" className="text-section text-fog">
          Resources
        </h2>
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong px-4 py-3 text-label text-dim">
          <BookOpen aria-hidden className="size-4 shrink-0 text-dim" />
          <span>
            {booksFolder.path
              ? "No books or saved snapshots yet. Add EPUB or PDF files to your books folder, or start a course above."
              : "No saved snapshots yet. Courses store verified sources here automatically, or you can connect an optional EPUB and PDF books folder in Settings."}
          </span>
        </div>
      </section>
    );
  }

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
      return { folder: book.folder, shelfBook, readAt: state?.position ? updatedAt : null };
    }),
  );
  /* The list of missing books is a way back to lost data, never a reason the shelf fails to show. */
  const { missing, candidates } = await listMissing(library).catch((error: unknown): Missing => {
    console.warn("Could not list missing books:", error);
    return { missing: [], candidates: [] };
  });

  const shelves = new Map<string, ShelfBook[]>();
  for (const { folder, shelfBook } of entries) {
    const shelf = shelves.get(folder);
    if (shelf) shelf.push(shelfBook);
    else shelves.set(folder, [shelfBook]);
  }
  const sorted: Shelf[] = [...shelves.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([folder, list]) => ({ folder, books: list.sort((a, b) => a.title.localeCompare(b.title)) }));
  const recent = entries
    .filter((entry) => entry.readAt)
    .sort((a, b) => (b.readAt?.getTime() ?? 0) - (a.readAt?.getTime() ?? 0))
    .slice(0, RECENT_LIMIT)
    .map((entry) => entry.shelfBook);

  return (
    <details open className="group/resources mt-4">
      <summary className="mb-6 flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-2 select-none [&::-webkit-details-marker]:hidden">
        <ChevronDown
          aria-hidden
          className="size-4 text-dim transition-transform duration-[var(--duration-fast)] group-not-open/resources:-rotate-90"
        />
        <h2 className="text-section text-fog">Resources</h2>
        <span className="text-label text-dim tabular-nums">
          {plural(books.length, "resource")} in {plural(shelves.size, "folder")}
        </span>
      </summary>
      <div className="mb-6 flex justify-end">
        <LibraryViewToggle saved={libraryView} />
      </div>
      <LibraryBooks saved={libraryView} shelves={sorted} recent={recent} />
      {missing.length ? (
        <div className="mt-12">
          <MissingBooks books={missing} candidates={candidates} />
        </div>
      ) : null}
    </details>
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
      <main className="mx-auto w-full max-w-[1180px] px-6 pb-24 pt-14">
        <RefreshOnReturn />
        <Suspense fallback={<HomeHeaderSkeleton />}>
          <HomeHeader />
        </Suspense>
        <Suspense fallback={null}>
          <TodayCard />
        </Suspense>
        <StartLearningBox />
        <Suspense fallback={null}>
          <HomeCourses />
        </Suspense>
        <Suspense fallback={<ResourcesSkeleton />}>
          <ResourcesShelf />
        </Suspense>
      </main>
    </div>
  );
}
