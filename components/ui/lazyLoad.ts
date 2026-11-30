"use client";

import { useEffect, useSyncExternalStore } from "react";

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
    flight ??= importer().then(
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
  const state = useSyncExternalStore(loader.subscribe, loader.state, () => WAITING as LoadState<T>);
  useEffect(() => {
    if (start) loader.preload();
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
