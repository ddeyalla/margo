/* A small store for one module that loads on demand. Components read it with `useSyncExternalStore`.
   A failed load is remembered, and the next `load` call tries again. When a load works, every subscriber is told,
   also the ones that mounted after an earlier load failed. */

export type LoadState<T> = { value: T | null; failed: boolean };

export function createLoadStore<T>(importer: () => Promise<T>) {
  let state: LoadState<T> = { value: null, failed: false };
  let loading: Promise<T | null> | null = null;
  const listeners = new Set<() => void>();

  const set = (next: LoadState<T>) => {
    state = next;
    for (const listener of listeners) listener();
  };

  return {
    /** Starts the load. It is safe to call many times. */
    load(): Promise<T | null> {
      if (state.value) return Promise.resolve(state.value);
      loading ??= importer().then(
        (value) => {
          set({ value, failed: false });
          return value;
        },
        () => {
          loading = null;
          set({ value: null, failed: true });
          return null;
        },
      );
      return loading;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** The same object until the state changes. */
    getState: (): LoadState<T> => state,
  };
}
