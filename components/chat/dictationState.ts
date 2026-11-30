/* Whether any field is dictating. It lives apart from `useDictation`, so the book page can ask without that hook's code. */

let active = 0;

/** True while any field is recording or transcribing, so a window refresh does not throw the words away. */
export const dictationBusy = () => active > 0;

/** Counts one field as dictating. Returns the call that ends it. */
export const beginDictation = (): (() => void) => {
  active++;
  return () => {
    active--;
  };
};
