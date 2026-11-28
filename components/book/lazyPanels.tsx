"use client";

import dynamic from "next/dynamic";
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

/** Stands in for a sheet while its code loads: the same modal, empty, with the book already veiled. It cannot be closed, so it never gets out of step with the page. */
function SheetShell() {
  return (
    <BookModal label="Loading" heading={null} closeLabel="Close" veiled lightDismiss={false} onEscape={() => {}} onClose={() => {}}>
      <div aria-hidden className="h-40 w-full" />
    </BookModal>
  );
}

export const ChatTab = dynamic(loadChat, { ssr: false, loading: TabPlaceholder });
export const NotesTab = dynamic(loadNotes, { ssr: false, loading: TabPlaceholder });
export const CardsTab = dynamic(loadCards, { ssr: false, loading: TabPlaceholder });
export const ReviewSheet = dynamic(loadReview, { ssr: false, loading: SheetShell });
export const QuizSheet = dynamic(loadQuiz, { ssr: false, loading: SheetShell });
export const GoDeeperSheet = dynamic(loadDeeper, { ssr: false, loading: SheetShell });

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
