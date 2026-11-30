"use client";

import { memo, useImperativeHandle, useLayoutEffect, useRef, type ComponentProps, type Ref } from "react";
import type { HighlightMenu as HighlightMenuView } from "@/components/annotations/HighlightMenu";
import type { SelectionToolbar as SelectionToolbarView, SelectionToolbarHandle } from "@/components/reader/SelectionToolbar";
import type { SelectionRect } from "@/components/reader/types";
import { createLoader, useLoader, whenIdle } from "@/components/ui/lazyLoad";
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
export const OpeningNotice = lazyView(loadOpeningNotice);
export const GlanceCard = lazyView(loadGlance);
/** Memo, as the drawer is: the page re-renders often and the drawer reads the reading place from its own store. */
export const TocDrawer = memo(lazyView(loadToc));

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

/** Loads each of these when the browser is idle. */
export function prefetchUi(): () => void {
  return whenIdle(() => {
    for (const loader of [loadToolbar, loadHighlightMenu, loadReadAloud, loadBoardPane, loadQuizNotice, loadOpeningNotice, loadGlance, loadToc]) loader.preload();
  });
}
