"use client";

import { LayoutGrid, Library } from "lucide-react";
import { patchSettings } from "@/lib/client/api";
import type { LibraryView as View } from "@/lib/shared/types";
import { saved as trySave } from "@/components/book/settingsNotice";
import { Segmented } from "@/components/ui";
import { createStore, useStore } from "@/components/ui/store";
import { BookList, type Shelf, type ShelfBook } from "./BookList";
import { ShelfView } from "./ShelfView";

/* The toggle and the books sit in different parts of the page, so they share the choice here. null until
   the reader picks one on this page, when the view the server rendered with still holds. */
const chosen = createStore<View | null>(null);

const useView = (saved: View) => useStore(chosen, (view) => view) ?? saved;

/* What the server holds, so a refused save can show it again. null until a save works on this page. */
let stored: View | null = null;

/* The saves run one after the other, so a late result never undoes a newer one. */
let saving: Promise<unknown> = Promise.resolve();

const choose = (view: View, saved: View) => {
  chosen.set(view);
  saving = saving.then(async () => {
    const ok = await trySave(() => patchSettings({ libraryView: view }), "the library view");
    if (ok) stored = view;
    else if (chosen.get() === view) chosen.set(stored ?? saved);
  });
};

const OPTIONS: { value: View; label: string; icon: React.ReactNode }[] = [
  { value: "shelf", label: "Shelf", icon: <Library /> },
  { value: "grid", label: "Grid", icon: <LayoutGrid /> },
];

/** Switches the library between the shelf of 3D books and the grid of covers, and saves the choice. */
export function LibraryViewToggle({ saved }: { saved: View }) {
  return <Segmented label="Library view" options={OPTIONS} value={useView(saved)} onChange={(view) => choose(view, saved)} />;
}

/** The books, in the view the reader chose. */
export function LibraryBooks({ saved, shelves, recent }: { saved: View; shelves: Shelf[]; recent: ShelfBook[] }) {
  return useView(saved) === "shelf" ? <ShelfView shelves={shelves} recent={recent} /> : <BookList shelves={shelves} recent={recent} />;
}
