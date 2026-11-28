/**
 * Unsent chat drafts, kept outside the components. The reader can open a thread, go back to the list or move to
 * another tab while a message is half written. The words and the attached images stay until the message is sent.
 * One draft belongs to one place: the thread list, or one thread. It is keyed by the book and that place.
 */

/** A store of values by key. Equal keys give the same value, and a change tells the listeners. */
export function createKeyedStore<T>() {
  const values = new Map<string, T>();
  const listeners = new Set<() => void>();
  return {
    get: (key: string): T | undefined => values.get(key),
    set(key: string, value: T | undefined) {
      if (value === undefined) values.delete(key);
      else values.set(key, value);
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    clear() {
      values.clear();
      listeners.forEach((listener) => listener());
    },
  };
}

export const draftKey = (bookId: string, place: string) => `${bookId}:${place}`;

const texts = createKeyedStore<string>();

/** The words of the message being written, by place. An empty message is not kept. */
export const textDrafts = {
  read: (key: string) => texts.get(key) ?? "",
  write: (key: string, text: string) => texts.set(key, text.length ? text : undefined),
};

/** Drops the words of a place whose thread is gone. */
export const dropTextDraft = (key: string) => texts.set(key, undefined);
