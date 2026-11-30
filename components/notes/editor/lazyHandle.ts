/* The editor loads on demand. The page holds its handle before the editor exists, so calls made in that
   time wait here. This file must not import CodeMirror: it is part of the first load. */

export interface MarkdownEditorHandle {
  /** Replaces the whole text, such as with a version read from disk, without reporting it as an edit. */
  setText(text: string): void;
  getText(): string;
  focus(): void;
}

/**
 * A handle that is safe before the real editor mounts. `setText` and `focus` wait and run once, when `attach`
 * gets the editor. `getText` answers with the last waiting text, or the text the editor starts from.
 * Nothing here ever reports an edit, so nothing here can reach a save.
 */
export function createLazyHandle(startText: string) {
  let real: MarkdownEditorHandle | null = null;
  let waitingText: string | null = null;
  let waitingFocus = false;
  const handle: MarkdownEditorHandle = {
    setText(text) {
      if (real) real.setText(text);
      else waitingText = text;
    },
    getText: () => (real ? real.getText() : (waitingText ?? startText)),
    focus() {
      if (real) real.focus();
      else waitingFocus = true;
    },
  };
  /** Gives the real editor, or null when it unmounts. */
  const attach = (editor: MarkdownEditorHandle | null) => {
    real = editor;
    if (!editor) return;
    if (waitingText !== null) editor.setText(waitingText);
    if (waitingFocus) editor.focus();
    waitingText = null;
    waitingFocus = false;
  };
  return { handle, attach };
}
