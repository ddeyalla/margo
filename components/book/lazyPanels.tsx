"use client";

import dynamic from "next/dynamic";
import { createContext, use, type ComponentType } from "react";
import { BookModal } from "@/components/ui/dialog";
import type { PanelTab } from "@/lib/shared/types";

/* The panel tabs and the sheets are large: Markdown with its remark stack, the CodeMirror editor, the cards. They
   load as separate chunks, so the book opens first. `prefetchPanels` loads the open tab and the sheets when the browser is idle, so the
   first open of these is still instant. They run in the browser only: the server renders the placeholder. */

const loadChat = () => import("@/components/chat/ChatTab").then((m) => m.ChatTab);
const loadNotes = () => import("@/components/annotations/NotesTab").then((m) => m.NotesTab);
const loadCards = () => import("@/components/cards/CardsTab").then((m) => m.CardsTab);
const loadReview = () => import("@/components/cards/ReviewSheet").then((m) => m.ReviewSheet);
const loadQuiz = () => import("@/components/quiz/QuizSheet").then((m) => m.QuizSheet);
const loadDeeper = () => import("@/components/study/GoDeeperSheet").then((m) => m.GoDeeperSheet);

/** Holds the place of a tab while its code loads. It fills the same flex space as the tab, so nothing shifts. */
function TabPlaceholder() {
  return <div aria-hidden className="min-h-0 flex-1" />;
}

/** What the loading shell needs from the sheet it stands in for. */
const ShellContext = createContext<{ onClose(): void; shown: boolean }>({ onClose: () => {}, shown: true });

/** Stands in for a sheet while its code loads: the same modal, empty, with the book already veiled. Close and Escape work, so a slow or failed load never traps the reader. */
function SheetShell() {
  const { onClose, shown } = use(ShellContext);
  return (
    <BookModal label="Loading" heading={null} closeLabel="Close" veiled lightDismiss={false} shown={shown} onEscape={onClose} onClose={onClose}>
      <div aria-hidden className="h-40 w-full" />
    </BookModal>
  );
}

/** The same shell, for a sheet that waits for data and not for code. It closes. */
export function SheetWaiting({ onClose }: { onClose(): void }) {
  return (
    <ShellContext value={{ onClose, shown: true }}>
      <SheetShell />
    </ShellContext>
  );
}

/** A lazy sheet. The shell that shows while it loads gets the sheet's own close and `shown`. */
function lazySheet<P extends object>(load: () => Promise<ComponentType<P>>, closeOf: (props: P) => () => void): ComponentType<P & { shown?: boolean }> {
  const Loaded = dynamic(load as () => Promise<ComponentType<object>>, { ssr: false, loading: SheetShell });
  return function LazySheet(props: P & { shown?: boolean }) {
    const value = { onClose: closeOf(props), shown: props.shown ?? true };
    return (
      <ShellContext value={value}>
        <Loaded {...props} />
      </ShellContext>
    );
  };
}

export const ChatTab = dynamic(loadChat, { ssr: false, loading: TabPlaceholder });
export const NotesTab = dynamic(loadNotes, { ssr: false, loading: TabPlaceholder });
export const CardsTab = dynamic(loadCards, { ssr: false, loading: TabPlaceholder });
export const ReviewSheet = lazySheet(loadReview, (props) => props.onClose);
export const QuizSheet = lazySheet(loadQuiz, (props) => props.onClose);
export const GoDeeperSheet = lazySheet(loadDeeper, (props) => props.study.close);

const tabLoaders: Partial<Record<PanelTab, () => Promise<unknown>>> = { chat: loadChat, notes: loadNotes, cards: loadCards };

/** Starts loading a tab's code, such as when the pointer or the focus reaches its button. A failed load is ignored: the tab loads when it opens. */
export function prefetchTab(tab: PanelTab) {
  void tabLoaders[tab]?.().catch(() => {});
}

/**
 * Loads the open tab and the three sheets, all at once, when the browser is idle. The other tabs load when the reader
 * points at their button or opens them, so the page does not hold code the reader may never use.
 */
export function prefetchPanels(activeTab: PanelTab): () => void {
  const idle = typeof window.requestIdleCallback === "function";
  const run = () => {
    prefetchTab(activeTab);
    for (const load of [loadReview, loadQuiz, loadDeeper]) void load().catch(() => {});
  };
  const handle = idle ? window.requestIdleCallback(run, { timeout: 2000 }) : window.setTimeout(run, 1000);
  return () => {
    if (idle) window.cancelIdleCallback(handle);
    else window.clearTimeout(handle);
  };
}
