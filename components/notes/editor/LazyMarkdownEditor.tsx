"use client";

import { useEffect, useImperativeHandle, useState, type ComponentProps } from "react";
import { createLazyHandle, type MarkdownEditorHandle } from "./lazyHandle";

/* CodeMirror is most of the notes page. It loads as one separate chunk, and the page starts that load on mount
   (`prefetchEditor`), so it shows at once. Until then a read-only shell shows the note's text in the same box.
   The shell takes no input: nothing can be typed before the editor has the note's text.
   `next/dynamic` is not used: a failed load would throw to the error boundary and replace the page. */

type Editor = typeof import("./MarkdownEditor").MarkdownEditor;
type Widgets = typeof import("./widgets");
type Props = ComponentProps<Editor>;

let widgets: Widgets | null = null;
let editor: Editor | null = null;
let pending: Promise<Editor> | null = null;

/** One load for the whole page. A failed load is forgotten, so the next call tries again. */
const loadEditor = (): Promise<Editor> => {
  pending ??= Promise.all([import("./MarkdownEditor"), import("./widgets")])
    .then(([module, loaded]) => {
      widgets = loaded;
      /* The cache may hold highlights from another page, such as the book page. Start the editor with none. */
      loaded.clearEmbedCache();
      editor = module.MarkdownEditor;
      return editor;
    })
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });
  return pending;
};

/** Starts the load. Safe to call many times. */
export const prefetchEditor = () => void loadEditor().catch(() => undefined);

/** Forgets the embedded highlights that were read. Nothing to forget while the editor has not loaded. */
export const clearEmbedCache = () => widgets?.clearEmbedCache();

export type { MarkdownEditorHandle };

/* Heading lines use the editor's own size, weight and top space (`.cm-h1` to `.cm-h3` in `theme.ts`), so the
   text does not jump when the editor takes over. */
const HEADINGS = [
  { fontSize: "1.6em", fontWeight: 700, lineHeight: 1.3, paddingTop: "0.6em" },
  { fontSize: "1.35em", fontWeight: 650, lineHeight: 1.3, paddingTop: "0.5em" },
  { fontSize: "1.15em", fontWeight: 600, paddingTop: "0.4em" },
] as const;

/** The text as the editor will first show it, read-only. The box, type size and line height are the editor's. */
function EditorShell({ text, label, compact, placeholder, failed, onRetry }: { text: string; label: string; compact: boolean; placeholder?: string; failed: boolean; onRetry(): void }) {
  return (
    <div role="textbox" aria-multiline aria-readonly aria-busy={!failed} aria-label={label} style={{ fontSize: compact ? 13 : 15, lineHeight: compact ? 1.55 : 1.65 }} className="font-sans text-paper">
      <div className={compact ? "px-3 py-2" : "pb-6 pt-1"} style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
        {text === "" && placeholder ? (
          <div className="px-0.5 text-dim">{placeholder}</div>
        ) : (
          text.split("\n").map((line, index) => {
            const level = /^(#{1,3}) /.exec(line)?.[1].length;
            return (
              <div key={index} className={compact ? undefined : "px-0.5"} style={level ? HEADINGS[level - 1] : undefined}>
                {line || "​"}
              </div>
            );
          })
        )}
      </div>
      {failed ? (
        <p className="flex items-center gap-2 px-0.5 text-caption text-dim">
          The editor did not load.
          <button type="button" onClick={onRetry} className="underline hover:text-paper">
            Retry
          </button>
        </p>
      ) : null}
    </div>
  );
}

/**
 * `MarkdownEditor`, loaded on demand. Same props. `handle` works at once: calls before the editor mounts wait
 * and run when it does. The editor starts from `initialText` when it mounts, as before.
 */
export function LazyMarkdownEditor({ handle, ...props }: Props) {
  const [lazy] = useState(() => createLazyHandle(props.initialText));
  useImperativeHandle(handle, () => lazy.handle, [lazy]);
  const [loaded, setLoaded] = useState<Editor | null>(editor);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    loadEditor().then(
      (found) => live && setLoaded(() => found),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  if (loaded) {
    const Loaded = loaded;
    return <Loaded {...props} handle={lazy.attach} />;
  }
  return (
    <EditorShell
      text={props.initialText}
      label={props.label}
      compact={props.compact ?? false}
      placeholder={props.placeholder}
      failed={failed}
      onRetry={() => {
        setFailed(false);
        setAttempt((n) => n + 1);
      }}
    />
  );
}
