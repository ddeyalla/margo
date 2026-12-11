"use client";

import { createContext, use, useEffect, useRef, useState, type ComponentProps, type ComponentType } from "react";
import { Search } from "lucide-react";
import type { SearchDialog as SearchDialogView } from "@/components/search/SearchDialog";
import type { TypedAhead } from "@/components/search/shortcut";
import { Button } from "@/components/ui";
import { BookModal, focusedElement, ModalDialog, ModalOpener } from "@/components/ui/dialog";
import { createLoader, preloadWhenIdle, useLoader, type Loader } from "@/components/ui/lazyLoad";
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

/** Holds the place of a tab while its code loads, or offers Retry if the load failed. It fills the same flex space as the tab, so nothing shifts. */
function TabPlaceholder({ failed, onRetry }: { failed: boolean; onRetry(): void }) {
  if (!failed) return <div aria-hidden className="min-h-0 flex-1" />;
  return (
    <div role="status" className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-4 text-center text-label text-dim">
      <span>Could not load this panel.</span>
      <Button size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

/** A lazy side-panel tab. Shows its placeholder while loading, and offers Retry if the load fails. */
function lazyTab<P extends object>(loader: Loader<ComponentType<P>>): ComponentType<P> {
  return function LazyTab(props: P) {
    const { value: Loaded, failed } = useLoader(loader);
    return Loaded ? <Loaded {...props} /> : <TabPlaceholder failed={failed} onRetry={() => loader.preload()} />;
  };
}

/** What the loading shell needs from the sheet it stands in for. */
const ShellContext = createContext<{ onClose(): void; shown: boolean; failed?: boolean; onRetry?(): void }>({ onClose: () => {}, shown: true });

/** Stands in for a sheet while its code loads: the same modal, empty, with the book already veiled. Close and Escape work, and a failed load offers Retry. */
function SheetShell() {
  const { onClose, shown, failed = false, onRetry } = use(ShellContext);
  const retryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (failed && shown) retryRef.current?.focus();
  }, [failed, shown]);
  const retry = () => {
    /* Retry removes its button; keep focus on the dialog so Escape still closes it. */
    retryRef.current?.closest("dialog")?.focus();
    onRetry?.();
  };
  return (
    <BookModal label={failed ? "Could not load" : "Loading"} heading={null} closeLabel="Close" veiled lightDismiss={false} shown={shown} onEscape={onClose} onClose={onClose}>
      {failed ? (
        <div role="status" className="flex h-40 w-full flex-col items-center justify-center gap-3 text-center text-label text-dim">
          <span>Could not load. Try again.</span>
          {onRetry ? (
            <Button ref={retryRef} size="sm" onClick={retry}>
              Retry
            </Button>
          ) : null}
        </div>
      ) : (
        <div aria-hidden className="h-40 w-full" />
      )}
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

/** A lazy sheet. The shell that shows while it loads, or when the load fails, gets the sheet's own close, `shown`, and opener. */
function lazySheet<P extends object>(loader: Loader<ComponentType<P>>, closeOf: (props: P) => () => void): ComponentType<P & { shown?: boolean }> {
  return function LazySheet(props: P & { shown?: boolean }) {
    const { value: Loaded, failed } = useLoader(loader);
    const value = { onClose: closeOf(props), shown: props.shown ?? true, failed, onRetry: () => loader.preload() };
    return (
      <ModalOpener>
        <ShellContext value={value}>{Loaded ? <Loaded {...props} /> : <SheetShell />}</ShellContext>
      </ModalOpener>
    );
  };
}

export const ChatTab = lazyTab(loadChat);
export const NotesTab = lazyTab(loadNotes);
export const HighlightsTab = lazyTab(loadHighlights);
export const CardsTab = lazyTab(loadCards);
export const ReviewSheet = lazySheet(loadReview, (props) => props.onClose);
export const QuizSheet = lazySheet(loadQuiz, (props) => props.onClose);
export const GoDeeperSheet = lazySheet(loadDeeper, (props) => props.study.close);
export const FocusRecap = lazySheet(loadRecap, (props) => props.onSkip);

/** The plain search box. It takes the keys typed before the dialog loads, and the dialog starts from them. */
function SearchShell({ opener, failed, onType, onRetry, onClose }: { opener: HTMLElement | null; failed: boolean; onType(typed: TypedAhead): void; onRetry(): void; onClose(): void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  /* Retry takes its own button away, so focus goes back to the field first. */
  const retry = () => {
    inputRef.current?.focus();
    onRetry();
  };
  /* Read from the field itself at each change and each move of the caret, so the dialog starts from the real selection. */
  const hand = (field: HTMLInputElement) => onType({ value: field.value, caret: field.selectionStart ?? field.value.length, end: field.selectionEnd ?? undefined });
  return (
    <ModalDialog
      aria-label="Search the library"
      opener={opener}
      onClose={onClose}
      className="mx-auto mt-[12vh] mb-auto flex max-h-[70vh] w-[min(640px,calc(100vw-32px))] flex-col overflow-hidden rounded-xl bg-panel-raised p-0 text-paper shadow-dialog outline-none backdrop:bg-scrim"
    >
      <div className="flex shrink-0 items-center gap-2.5 border-b border-line px-4">
        <Search aria-hidden className="size-4 shrink-0 text-dim" />
        <input
          ref={inputRef}
          data-autofocus
          aria-label="Search the library"
          onChange={(event) => hand(event.currentTarget)}
          onSelect={(event) => hand(event.currentTarget)}
          placeholder="Search every book, highlight, note and card"
          className="h-12 min-w-0 flex-1 bg-transparent text-callout text-paper outline-none placeholder:text-dim"
        />
      </div>
      {failed ? (
        <p role="status" className="flex items-center gap-2 px-4 py-3 text-label text-dim">
          Search did not load. Your text is kept.
          <button type="button" onClick={retry} className="underline hover:text-paper">
            Retry
          </button>
        </p>
      ) : null}
    </ModalDialog>
  );
}

/** The library search. A plain box shows while its code loads, and keeps what the reader types. If the load fails, it says so and offers Retry. */
export function SearchDialog(props: Omit<ComponentProps<typeof SearchDialogView>, "typed" | "opener">) {
  const { value: Loaded, failed } = useLoader(loadSearch);
  const [typed, setTyped] = useState<TypedAhead | undefined>();
  /* The same text and selection keep the old object, so a key that moves nothing does not render again. */
  const type = (next: TypedAhead) => setTyped((last) => (last && last.value === next.value && last.caret === next.caret && last.end === next.end ? last : next));
  /* Read once, before the shell's input mounts and takes focus. Both dialogs give focus back to this element when search closes. */
  const [opener] = useState(focusedElement);
  return Loaded ? <Loaded {...props} typed={typed} opener={opener} /> : <SearchShell opener={opener} failed={failed} onType={type} onRetry={prefetchSearch} onClose={props.onClose} />;
}

/** Starts loading the search, such as when ⌘ or Ctrl goes down. */
export const prefetchSearch = () => loadSearch.preload();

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
  const tab = tabLoaders[activeTab];
  return preloadWhenIdle(...(tab ? [tab] : []), loadReview, loadQuiz, loadDeeper, loadSearch, loadRecap);
}
