"use client";

import clsx from "clsx";
import { X } from "lucide-react";
import { Button, IconButton } from "@/components/ui";
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentProps, type Ref } from "react";
import type { HighlightMenu as HighlightMenuView } from "@/components/annotations/HighlightMenu";
import type { SelectionToolbar as SelectionToolbarView, SelectionToolbarHandle } from "@/components/reader/SelectionToolbar";
import type { OpeningNotice as OpeningNoticeView } from "./OpeningNotice";
import type { TocDrawer as TocDrawerView } from "./TocDrawer";
import type { SelectionRect } from "@/components/reader/types";
import { createLoader, preloadWhenIdle, useLoader } from "@/components/ui/lazyLoad";
import { lazyView } from "@/components/ui/lazyView";

/* The parts of the book page that are not on screen at first paint. Each is its own chunk. `prefetchUi` loads them
   all when the browser is idle, so the first use is still instant. They show nothing while they load, as they show
   nothing before the reader asks for them. A failed load leaves them out, and the next use tries again. */

const loadToolbar = createLoader(() => import("@/components/reader/SelectionToolbar").then((m) => m.SelectionToolbar));
const loadHighlightMenu = createLoader(() => import("@/components/annotations/HighlightMenu").then((m) => m.HighlightMenu));
const loadBoardPane = createLoader(() => import("@/components/board/BoardPane").then((m) => m.BoardPane));
const loadQuizNotice = createLoader(() => import("@/components/quiz/QuizNotice").then((m) => m.QuizNotice));
const loadOpeningNotice = createLoader(() => import("./OpeningNotice").then((m) => m.OpeningNotice));
const loadGlance = createLoader(() => import("./GlanceCard").then((m) => m.GlanceCard));
const loadToc = createLoader(() => import("./TocDrawer").then((m) => m.TocDrawer));
const loadReadAloud = createLoader(() => import("./ReadAloudBar").then((m) => m.ReadAloudBar));

export const HighlightMenu = lazyView<ComponentProps<typeof HighlightMenuView>>(loadHighlightMenu);
export const ReadAloudBar = lazyView(loadReadAloud);
export const BoardPane = lazyView(loadBoardPane, <div aria-hidden className="h-full w-full" />);
export const QuizNotice = lazyView(loadQuizNotice);
/**
 * The opening notice. If its code cannot load, nothing shows, and the notice must not stay held: the held copy would
 * keep the quiz notice away. So a failed load closes it, and then ends its exit as the real notice would.
 */
export function OpeningNotice(props: ComponentProps<typeof OpeningNoticeView>) {
  const { value: Loaded, failed } = useLoader(loadOpeningNotice);
  const { leaving, onClose, onLeft } = props;
  useEffect(() => {
    if (Loaded || !failed) return;
    if (leaving) onLeft();
    else onClose();
  }, [Loaded, failed, leaving, onClose, onLeft]);
  return Loaded ? <Loaded {...props} /> : null;
}
export const GlanceCard = lazyView(loadGlance);
/** The chapters column while its code is on its way or failed to load. It closes like the real drawer: close button, Esc, and, when floating, click outside. */
function ChaptersPlaceholder({ failed, docked, shortcut, onClose, onRetry }: { failed: boolean; docked: boolean; shortcut: string; onClose(): void; onRetry(): void }) {
  const navRef = useRef<HTMLElement>(null);
  const retryRef = useRef<HTMLButtonElement>(null);
  /* When the failure shows, focus goes to Retry, so the keys work at once. While a retry runs, it stays on the column. */
  useEffect(() => {
    if (docked) return;
    if (failed) retryRef.current?.focus();
    else navRef.current?.focus({ preventScroll: true });
  }, [failed, docked]);
  /* A click outside closes the floating column. The header button that toggles it handles its own press. */
  useEffect(() => {
    if (docked) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!navRef.current?.contains(target) && !target.closest?.("[data-toc-toggle]")) onClose();
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    return () => window.removeEventListener("pointerdown", onPointerDown, true);
  }, [docked, onClose]);
  const nav = (
    <nav
      ref={navRef}
      aria-label="Chapters"
      aria-busy={!failed}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
      className={clsx("flex flex-col pr-2 outline-none", docked ? "h-full w-[var(--toc-width)]" : "absolute inset-y-0 left-0 z-30 w-[min(var(--toc-width),calc(100%-48px))] rounded-r-xl bg-panel shadow-dialog")}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 pl-3 pr-1">
        <h2 className="text-section text-paper">Chapters</h2>
        <span className="flex-1" />
        <IconButton label={`Close chapters (${shortcut})`} size="sm" onClick={onClose}>
          <X />
        </IconButton>
      </div>
      {failed ? (
        <div role="status" className="flex flex-col items-start gap-2 px-3 text-label text-dim">
          The chapters did not load.
          <Button
            ref={retryRef}
            size="sm"
            onClick={() => {
              /* The retry takes this button away. A floating column keeps focus, so Esc still closes it. A docked one hands the keys to the book. */
              if (!docked) navRef.current?.focus({ preventScroll: true });
              onRetry();
            }}
          >
            Retry
          </Button>
        </div>
      ) : null}
    </nav>
  );
  if (docked) return nav;
  /* The floating column has a scrim, as the real drawer has. */
  return (
    <>
      <div aria-hidden className="absolute inset-0 z-30 bg-scrim" />
      {nav}
    </>
  );
}

/** Memo, as the drawer is: the page re-renders often and the drawer reads the reading place from its own store. */
export const TocDrawer = memo(function TocDrawer(props: ComponentProps<typeof TocDrawerView>) {
  /* It loads as the page mounts, so a column restored open starts at once. Until it arrives, the column shows its heading and keeps its width. */
  const { value: Loaded, failed } = useLoader(loadToc);
  const { open } = props;
  /* The reader opened the chapters while the code was on its way. The drawer then takes the keys, as it does when it is open already. A column restored open does not. */
  const [asked, setAsked] = useState(false);
  const [wasOpen, setWasOpen] = useState(open);
  /* A try after a failure is running. The floating column stays up meanwhile, so it does not look closed. */
  const [retrying, setRetrying] = useState(false);
  /* The try failed again: the failure shows. This runs first, so an open in the same render starts a new try. */
  const [wasFailed, setWasFailed] = useState(failed);
  if (failed !== wasFailed) {
    setWasFailed(failed);
    if (failed) setRetrying(false);
  }
  if (open !== wasOpen) {
    setWasOpen(open);
    setAsked(open && !Loaded);
    /* An open request after a failed load is a new try. */
    if (open && failed) setRetrying(true);
  }
  const retry = () => {
    /* A retry from the floating column is a request to open it. The loaded drawer then takes the keys. */
    if (!props.docked) setAsked(true);
    setRetrying(true);
    loadToc.preload();
  };
  useEffect(() => {
    if (open && loadToc.state().failed) loadToc.preload();
  }, [open]);
  if (Loaded) return <Loaded {...props} focusOnOpen={asked} />;
  if (!open || !(props.docked || failed || retrying)) return null;
  return <ChaptersPlaceholder failed={failed} docked={props.docked} shortcut={props.shortcut} onClose={props.onClose} onRetry={retry} />;
});

type ToolbarProps = Omit<ComponentProps<typeof SelectionToolbarView>, "ref"> & { ref: Ref<SelectionToolbarHandle> };

/**
 * The selection toolbar. Its code is not needed until the reader selects text, so it loads on idle. The reader
 * feeds it rects before then: the last one waits, and the toolbar takes it as it mounts. A selection that comes before
 * the code starts the load at once.
 */
export function SelectionToolbar({ ref, ...props }: ToolbarProps) {
  const { value: Loaded } = useLoader(loadToolbar, false);
  const inner = useRef<SelectionToolbarHandle>(null);
  const waiting = useRef<SelectionRect | null>(null);
  useImperativeHandle(
    ref,
    () => ({
      update(rect) {
        waiting.current = rect;
        if (inner.current) inner.current.update(rect);
        else if (rect) loadToolbar.preload();
      },
    }),
    [],
  );
  useLayoutEffect(() => {
    if (Loaded && waiting.current) inner.current?.update(waiting.current);
  }, [Loaded]);
  return Loaded ? <Loaded ref={inner} {...props} /> : null;
}

/** Starts loading the toolbar, such as when the pointer reaches the reader. */
export const prefetchToolbar = () => loadToolbar.preload();

/** Starts loading the glance card, such as when glance mode turns on. */
export const prefetchGlance = () => loadGlance.preload();

/** Loads each of these when the browser is idle. */
export function prefetchUi(): () => void {
  return preloadWhenIdle(loadToolbar, loadHighlightMenu, loadReadAloud, loadBoardPane, loadQuizNotice, loadOpeningNotice, loadGlance, loadToc);
}
