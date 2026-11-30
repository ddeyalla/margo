"use client";

import { createContext, use, type ComponentType } from "react";
import { BookModal } from "@/components/ui/dialog";
import { createLoader, useLoader, whenIdle, type Loader } from "@/components/ui/lazyLoad";
import { lazyView } from "@/components/ui/lazyView";
import type { PanelTab } from "@/lib/shared/types";

/* The panel tabs and the sheets are large: Markdown with its remark stack, the CodeMirror editor, the cards. They
   load as separate chunks, so the book opens first. `prefetchPanels` loads the open tab and the sheets when the browser is idle, so the
   first open of these is still instant. They run in the browser only: the server renders the placeholder. */

/* A load that fails never throws to an error boundary: a tab shows its empty place and a sheet keeps its closable
   shell. The next use tries the load again. */
const loadChat = createLoader(() => import("@/components/chat/ChatTab").then((m) => m.ChatTab));
const loadNotes = createLoader(() => import("@/components/annotations/NotesTab").then((m) => m.NotesTab));
const loadHighlights = createLoader(() => import("@/components/annotations/HighlightsTab").then((m) => m.HighlightsTab));
const loadCards = createLoader(() => import("@/components/cards/CardsTab").then((m) => m.CardsTab));
const loadReview = createLoader(() => import("@/components/cards/ReviewSheet").then((m) => m.ReviewSheet));
const loadQuiz = createLoader(() => import("@/components/quiz/QuizSheet").then((m) => m.QuizSheet));
const loadDeeper = createLoader(() => import("@/components/study/GoDeeperSheet").then((m) => m.GoDeeperSheet));
const loadRecap = createLoader(() => import("./FocusRecap").then((m) => m.FocusRecap));
const loadSearch = createLoader(() => import("@/components/search/SearchDialog").then((m) => m.SearchDialog));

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

/** A lazy sheet. The shell that shows while it loads, or when the load fails, gets the sheet's own close and `shown`. */
function lazySheet<P extends object>(loader: Loader<ComponentType<P>>, closeOf: (props: P) => () => void): ComponentType<P & { shown?: boolean }> {
  return function LazySheet(props: P & { shown?: boolean }) {
    const { value: Loaded } = useLoader(loader);
    const value = { onClose: closeOf(props), shown: props.shown ?? true };
    return <ShellContext value={value}>{Loaded ? <Loaded {...props} /> : <SheetShell />}</ShellContext>;
  };
}

export const ChatTab = lazyView(loadChat, <TabPlaceholder />);
export const NotesTab = lazyView(loadNotes, <TabPlaceholder />);
export const HighlightsTab = lazyView(loadHighlights, <TabPlaceholder />);
export const CardsTab = lazyView(loadCards, <TabPlaceholder />);
export const ReviewSheet = lazySheet(loadReview, (props) => props.onClose);
export const QuizSheet = lazySheet(loadQuiz, (props) => props.onClose);
export const GoDeeperSheet = lazySheet(loadDeeper, (props) => props.study.close);
export const FocusRecap = lazySheet(loadRecap, (props) => props.onSkip);
export const SearchDialog = lazySheet(loadSearch, (props) => props.onClose);

const tabLoaders: Partial<Record<PanelTab, Loader<unknown>>> = { chat: loadChat, notes: loadNotes, highlights: loadHighlights, cards: loadCards };

/** Starts loading a tab's code, such as when the pointer or the focus reaches its button. A failed load is ignored: the tab loads when it opens. */
export function prefetchTab(tab: PanelTab) {
  tabLoaders[tab]?.preload();
}

/**
 * Loads the open tab, the three sheets and the search, all at once, when the browser is idle. The other tabs load when the reader
 * points at their button or opens them, so the page does not hold code the reader may never use.
 */
export function prefetchPanels(activeTab: PanelTab): () => void {
  return whenIdle(() => {
    prefetchTab(activeTab);
    for (const loader of [loadReview, loadQuiz, loadDeeper, loadSearch, loadRecap]) loader.preload();
  });
}
