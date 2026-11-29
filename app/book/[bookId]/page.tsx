import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { FolderX } from "lucide-react";
import { BookWorkspace } from "@/components/book/BookWorkspace";
import { EmptyState } from "@/components/ui";
import { findBook, libraryProblem, type FoundBook } from "@/lib/server/library";
import { coursesForBook } from "@/lib/server/courses/progress";
import { bookRevision } from "@/lib/server/revision";
import { readSettings } from "@/lib/server/settings";
import { readBookState } from "@/lib/server/store";

export default function BookPage({ params, searchParams }: PageProps<"/book/[bookId]">) {
  return (
    <Suspense fallback={<BookSkeleton />}>
      <Book params={params} searchParams={searchParams} />
    </Suspense>
  );
}

/** `?quiz=<chapter>` opens that chapter's quiz over the book; `?review=1` opens the review. */
async function Book({ params, searchParams }: Pick<PageProps<"/book/[bookId]">, "params" | "searchParams">) {
  await connection();
  const { bookId } = await params;
  const { quiz, review } = await searchParams;
  let found: FoundBook | null;
  try {
    found = await findBook(bookId);
  } catch (error) {
    return <LibraryUnavailable message={libraryProblem(error)} />;
  }
  if (!found) notFound();
  const { book } = found;
  /* Read before the state, so a write in between shows as a change instead of being missed. */
  const revision = await bookRevision(book.id);
  const [state, settings, courses] = await Promise.all([readBookState(book.id), readSettings(), coursesForBook(book.id)]);
  return (
    <BookWorkspace
      key={revision}
      book={{ id: book.id, format: book.format, relPath: book.relPath, fileTitle: book.fileTitle }}
      initialState={state}
      courses={courses}
      openQuiz={typeof quiz === "string" ? quiz : null}
      openReview={review === "1"}
      settings={{
        provider: settings.provider,
        models: settings.models,
        pdfPage: settings.pdfPage,
        readingMode: settings.readingMode,
        epubPage: settings.epubPage,
        boldStarts: settings.boldStarts,
        readingFont: settings.readingFont,
        chaptersOpen: settings.chaptersOpen,
        panelTab: settings.panelTab,
        readAloudVoice: settings.readAloudVoice,
        readAloudRate: settings.readAloudRate,
        dailyLoad: settings.dailyLoad,
      }}
    />
  );
}

function LibraryUnavailable({ message }: { message: string }) {
  return (
    <div className="flex h-dvh flex-col bg-ink">
      <EmptyState icon={<FolderX />} title="Your library is not set up yet" body={message}>
        <Link
          href="/"
          className="press mt-3 rounded-sm bg-panel-raised px-2.5 py-1.5 text-label font-medium text-fog transition-colors duration-[var(--duration-fast)] hover:bg-panel-hover hover:text-paper"
        >
          Back to library
        </Link>
      </EmptyState>
    </div>
  );
}

/* Same outer sizes as BookWorkspace: a 48px header, 8px side and bottom padding, a rounded book card, a handle and the 380px tutor panel. This keeps the page from shifting when the real layout replaces it. */
function BookSkeleton() {
  return (
    <div className="flex h-dvh flex-col bg-ink">
      <div className="h-12 shrink-0" />
      <div className="flex min-h-0 flex-1 px-2 pb-2">
        <div className="min-w-0 flex-1 rounded-xl bg-page shadow-canvas" />
        <div className="w-2 shrink-0" />
        <div className="w-[380px] shrink-0" />
      </div>
    </div>
  );
}
