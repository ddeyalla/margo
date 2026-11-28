"use client";

import { useEffect } from "react";
import { LayoutGrid, Library } from "lucide-react";
import { patchSettings } from "@/lib/client/api";
import type { LibraryView as View } from "@/lib/shared/types";
import { notify, saved as trySave, SettingsNotice } from "@/components/book/settingsNotice";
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

const choose = (view: View, saved: View) => {
  chosen.set(view);
  void trySave(() => patchSettings({ libraryView: view }), "the library view").then((ok) => {
    if (ok) stored = view;
    else if (chosen.get() === view) chosen.set(stored ?? saved);
  });
};

const OPTIONS: { value: View; label: string; icon: React.ReactNode }[] = [
  { value: "shelf", label: "Shelf", icon: <Library /> },
  { value: "grid", label: "Grid", icon: <LayoutGrid /> },
];

/* When settings.json was damaged, the server starts again with the defaults and says so. Tell the reader once. The field may be absent. */
function useRecoveredNotice() {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/settings", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((settings: { recovered?: unknown } | null) => {
        if (settings?.recovered !== true) return;
        try {
          if (sessionStorage.getItem("margo:settings-recovered")) return;
          sessionStorage.setItem("margo:settings-recovered", "1");
        } catch {
          /* No storage: the notice may show again. */
        }
        notify("Your settings file was damaged, so Margo reset it. Check your tutor, folders and reading choices.");
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
}

/** Switches the library between the shelf of 3D books and the grid of covers, and saves the choice. */
export function LibraryViewToggle({ saved }: { saved: View }) {
  useRecoveredNotice();
  return (
    <>
      <Segmented label="Library view" options={OPTIONS} value={useView(saved)} onChange={(view) => choose(view, saved)} />
      <SettingsNotice />
    </>
  );
}

/** The books, in the view the reader chose. */
export function LibraryBooks({ saved, shelves, recent }: { saved: View; shelves: Shelf[]; recent: ShelfBook[] }) {
  return useView(saved) === "shelf" ? <ShelfView shelves={shelves} recent={recent} /> : <BookList shelves={shelves} recent={recent} />;
}
