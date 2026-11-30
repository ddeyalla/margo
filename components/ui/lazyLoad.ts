"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

/* A small loader for code that loads on demand. It differs from `next/dynamic` in one way that matters here:
   a failed load never throws to an error boundary. The caller reads `failed` and shows its plain fallback.
   The next `load()` tries again, so a bad network does not stay bad. */

export interface LoadState<T> {
  /** The loaded module, or null until it arrives. */
  value: T | null;
  /** The last load failed. The next `load()` tries again. */
  failed: boolean;
  /** Why the last load failed. */
  error: unknown;
}

export interface Loader<T> {
  /** Starts the load, or joins the one in flight. Rejects when the load fails. */
  load(): Promise<T>;
  /** Starts the load and ignores a failure. For idle time and for pointer intent. */
  preload(): void;
  /** What has loaded so far. The object is new on each change. */
  state(): LoadState<T>;
  subscribe(listener: () => void): () => void;
}

const WAITING: LoadState<never> = { value: null, failed: false, error: null };

/* An importer that throws at once fails the load like one that rejects. */
const attempt = <T>(importer: () => Promise<T>): Promise<T> => {
  try {
    return Promise.resolve(importer());
  } catch (error) {
    return Promise.reject(error);
  }
};

export function createLoader<T>(importer: () => Promise<T>): Loader<T> {
  let current: LoadState<T> = WAITING;
  let flight: Promise<T> | null = null;
  const listeners = new Set<() => void>();
  const set = (next: LoadState<T>) => {
    current = next;
    for (const listener of [...listeners]) listener();
  };
  const load = () => {
    if (current.value !== null) return Promise.resolve(current.value);
    /* A new try after a failure starts from waiting. A view that mounts now must not see the old failure. */
    if (!flight && current.failed) set(WAITING);
    flight ??= attempt(importer).then(
      (value) => {
        set({ value, failed: false, error: null });
        return value;
      },
      (error: unknown) => {
        flight = null;
        set({ value: null, failed: true, error });
        throw error;
      },
    );
    return flight;
  };
  return {
    load,
    preload: () => void load().catch(() => {}),
    state: () => current,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

/**
 * The state of a loader. The server and the first client render see "waiting", so hydration matches even when
 * the code is already there. With `start`, the load begins on mount.
 */
export function useLoader<T>(loader: Loader<T>, start = true): LoadState<T> {
  /* The loader this view has asked to load. Until then, an old failure is not this view's failure: its own load is about to start. */
  const asked = useRef<Loader<T> | null>(null);
  const snapshot = useCallback(() => {
    const current = loader.state();
    return start && current.failed && asked.current !== loader ? (WAITING as LoadState<T>) : current;
  }, [loader, start]);
  const state = useSyncExternalStore(loader.subscribe, snapshot, () => WAITING as LoadState<T>);
  useEffect(() => {
    if (!start) return;
    asked.current = loader;
    loader.preload();
  }, [loader, start]);
  return state;
}

/**
 * Runs `callback` when the browser is idle, or after a short wait where there is no idle callback.
 * Returns the cancel function.
 */
export function whenIdle(callback: () => void, timeout = 2000): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const handle = window.requestIdleCallback(callback, { timeout });
    return () => window.cancelIdleCallback(handle);
  }
  const handle = window.setTimeout(callback, 1000);
  return () => window.clearTimeout(handle);
}

/* One idle callback serves every loader that asks for it, so the page does not hold a callback for each part.
   A loader asked for twice stays on the list until both have cancelled. */
const idleLoaders = new Map<Loader<unknown>, number>();
let cancelIdle: (() => void) | null = null;
/* Goes up each time the idle callback runs. A cancel from before that run must not touch what a later caller asked for. */
let generation = 0;

/**
 * Starts these loaders when the browser is idle. All the loaders asked for before then share one idle callback.
 * Returns the cancel function: it takes these loaders off the list.
 */
export function preloadWhenIdle(...loaders: Loader<unknown>[]): () => void {
  for (const loader of loaders) idleLoaders.set(loader, (idleLoaders.get(loader) ?? 0) + 1);
  cancelIdle ??= whenIdle(() => {
    generation++;
    cancelIdle = null;
    const batch = [...idleLoaders.keys()];
    idleLoaders.clear();
    for (const loader of batch) loader.preload();
  });
  const asked = generation;
  let cancelled = false;
  return () => {
    if (cancelled || asked !== generation) return;
    cancelled = true;
    for (const loader of loaders) {
      const count = (idleLoaders.get(loader) ?? 0) - 1;
      if (count > 0) idleLoaders.set(loader, count);
      else idleLoaders.delete(loader);
    }
    if (idleLoaders.size === 0) {
      cancelIdle?.();
      cancelIdle = null;
    }
  };
}
