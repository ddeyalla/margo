"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentType, type PointerEvent, type ReactNode } from "react";
import { preloadWhenIdle, useLoader, type Loader } from "./lazyLoad";

/* Two ways to put code off the first load without a `next/dynamic` error boundary: a view that shows when its code
   arrives, and a trigger that is plain markup until the popup behind it has loaded. A failed load shows the
   fallback and never throws. The next use tries the load again. */

/**
 * A view whose code loads when it first renders. `fallback` shows meanwhile and after a failed load.
 * To have the code ready before it is needed, call `loader.preload()` when the browser is idle.
 */
export function lazyView<P extends object>(loader: Loader<ComponentType<P>>, fallback: ReactNode = null): ComponentType<P> {
  return function LazyView(props: P) {
    const { value: Loaded } = useLoader(loader);
    return Loaded ? <Loaded {...props} /> : fallback;
  };
}

/** How long a click made before the popup loaded still counts. */
const ASK_MS = 4000;

/** What the plain trigger needs to bring its popup in. Spread `intent` on the trigger and call `open` when it is used. */
export interface ShellProps {
  /** The pointer or the focus came near: start loading. */
  intent(): void;
  /** The reader used the trigger before the popup was ready: it opens as soon as it is. */
  open(): void;
}

/** The handlers a plain trigger button takes, so it loads the popup on intent and remembers a click. */
export const shellHandlers = ({ intent, open }: ShellProps) => ({
  onPointerEnter: intent,
  onFocus: intent,
  /* A press with the main button counts as the request at once. The code can arrive inside the press, and then the
     click would land on nothing. A touch may be the start of a scroll, so it waits for its click. */
  onPointerDown: (event: PointerEvent) => {
    intent();
    if (event.button === 0 && event.pointerType !== "touch") open();
  },
  onClick: open,
});

/**
 * A trigger whose popup loads on demand. `Shell` is the plain trigger, drawn at once from the same classes as the real
 * one. The real component takes its place when it has loaded: on idle, or when the pointer or the focus comes near. A
 * click made before then opens the popup as soon as it is there, and focus stays on the trigger.
 */
export function deferTrigger<P extends object>(
  loader: Loader<ComponentType<P & { defaultOpen?: boolean }>>,
  Shell: ComponentType<P & ShellProps>,
): ComponentType<P> {
  return function DeferredTrigger(props: P) {
    const { value: Full } = useLoader(loader, false);
    const [asked, setAsked] = useState(false);
    const host = useRef<HTMLSpanElement>(null);
    const focused = useRef(false);
    const forget = useRef(0);
    useEffect(() => {
      const stop = loader.subscribe(() => {
        /* Runs before React swaps the markup. */
        focused.current = !!host.current?.contains(document.activeElement);
      });
      return stop;
    }, []);
    useEffect(() => () => window.clearTimeout(forget.current), []);
    useEffect(() => preloadWhenIdle(loader), []);
    useLayoutEffect(() => {
      if (!Full || !focused.current) return;
      focused.current = false;
      host.current?.querySelector<HTMLElement>("button, [tabindex]")?.focus();
    }, [Full]);
    return (
      /* `display: contents` keeps the trigger a direct child of its row, so the layout is the same before and after. */
      <span ref={host} style={{ display: "contents" }}>
        {Full ? (
          <Full {...props} defaultOpen={asked || undefined} />
        ) : (
          <Shell
            {...props}
            intent={() => loader.preload()}
            open={() => {
              setAsked(true);
              /* A click that waits too long is forgotten, so the popup never opens by surprise. A press and its click count once. */
              window.clearTimeout(forget.current);
              forget.current = window.setTimeout(() => setAsked(false), ASK_MS);
              loader.preload();
            }}
          />
        )}
      </span>
    );
  };
}
