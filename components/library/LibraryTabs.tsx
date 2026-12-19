"use client";

import { useState, type ReactNode } from "react";
import { Segmented } from "@/components/ui";
import { BookList, type Shelf } from "./BookList";
import { LibraryBooks, LibraryViewToggle } from "./LibraryView";
import type { LibraryView } from "@/lib/shared/types";

export function LibraryTabs({ shelves, saved, courses, hasCourses }: {
  shelves: Shelf[];
  saved: LibraryView;
  courses: ReactNode;
  hasCourses: boolean;
}) {
  const books = shelves.flatMap((s) => {
    const items = s.books.filter((book) => book.format !== "md");
    return items.length ? [{ ...s, books: items }] : [];
  });
  const sources = shelves.flatMap((s) => s.books.filter((book) => book.format === "md"));
  const [tab, setTab] = useState(books.length ? "Books" : hasCourses ? "Courses" : "Saved");
  return (
    <section aria-label="Library">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="mr-1 text-section text-paper">Library</h2>
        <Segmented label="Library section" value={tab} onChange={setTab}
          options={["Books", "Courses", "Saved"].map((label) => ({ value: label, label }))} />
        {tab === "Books" && !!books.length && <div className="ml-auto"><LibraryViewToggle saved={saved} /></div>}
      </div>
      {tab === "Courses" ? courses : tab === "Saved" ? (
        sources.length ? <BookList shelves={[{ folder: "Saved sources", books: sources }]} recent={[]} /> :
          <p className="text-body text-dim">Links you use for lessons will appear here.</p>
      ) : books.length ? <LibraryBooks saved={saved} shelves={books} recent={[]} /> :
        <p className="text-body text-dim">Choose a folder with EPUB or PDF books in Settings.</p>}
    </section>
  );
}
