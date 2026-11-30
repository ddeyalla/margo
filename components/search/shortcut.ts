/** The key that opens the library search. It lives apart from the dialog, so the header can name it without the dialog's code. */
export const SEARCH_SHORTCUT = "⌘K";

/** What the reader typed into the plain search box before the real dialog loaded. The dialog starts from it. */
export interface TypedAhead {
  value: string;
  /** Where the selection started in the value. With no `end`, it is the caret. */
  caret: number;
  /** Where the selection ended, when text was selected. */
  end?: number;
}
