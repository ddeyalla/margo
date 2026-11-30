"use client";

import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { Annotation, EditorSelection, EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap, placeholder as placeholderText, type Command } from "@codemirror/view";
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import { noteCompletions } from "./completions";
import { hostFacet, type EditorHost } from "./host";
import type { MarkdownEditorHandle } from "./lazyHandle";
import { linkClicks, livePreview } from "./livePreview";
import { codeHighlighting, editorTheme } from "./theme";

export type { MarkdownEditorHandle };

/** Marks a change that came from outside the editor, so it isn't reported back as the reader's edit. */
const external = Annotation.define<boolean>();

/** Wraps the selection in `marker`, or takes it off when it is already wrapped. */
const wrap =
  (marker: string): Command =>
  (view) => {
    view.dispatch(
      view.state.changeByRange((range) => {
        const n = marker.length;
        const before = view.state.sliceDoc(range.from - n, range.from);
        const after = view.state.sliceDoc(range.to, range.to + n);
        /* A single "*" inside "**a**" is part of the bold marker, so the text is not italic yet. */
        const outerBefore = n === 1 ? view.state.sliceDoc(range.from - n - 1, range.from - n) : "";
        const outerAfter = n === 1 ? view.state.sliceDoc(range.to + n, range.to + n + 1) : "";
        const part = n === 1 && (outerBefore === marker || outerAfter === marker);
        if (before === marker && after === marker && !part) {
          return {
            changes: [
              { from: range.from - n, to: range.from },
              { from: range.to, to: range.to + n },
            ],
            range: EditorSelection.range(range.from - n, range.to - n),
          };
        }
        return {
          changes: [
            { from: range.from, insert: marker },
            { from: range.to, insert: marker },
          ],
          range: EditorSelection.range(range.from + n, range.to + n),
        };
      }),
    );
    return true;
  };

/** Saves pasted or dropped images through the host and inserts their links where they landed. */
const images = EditorView.domEventHandlers({
  paste(event, view) {
    const files = [...(event.clipboardData?.files ?? [])].filter((file) => file.type.startsWith("image/"));
    return insertImages(view, files, view.state.selection.main.from, event);
  },
  drop(event, view) {
    const files = [...(event.dataTransfer?.files ?? [])].filter((file) => file.type.startsWith("image/"));
    const at = view.posAtCoords({ x: event.clientX, y: event.clientY }) ?? view.state.selection.main.from;
    return insertImages(view, files, at, event);
  },
});

/**
 * Follows each place an image link waits to be inserted. The reader keeps typing while a file uploads, so the
 * place moves with the text. A change at the place moves it after the change.
 */
const waiting = new WeakMap<EditorView, Set<{ pos: number }>>();
const followWaiting = EditorView.updateListener.of((update) => {
  if (!update.docChanged) return;
  for (const place of waiting.get(update.view) ?? []) place.pos = update.changes.mapPos(place.pos, 1);
});

const insertImages = (view: EditorView, files: File[], at: number, event: Event) => {
  const save = view.state.facet(hostFacet)().saveImage;
  if (!files.length || !save) return false;
  event.preventDefault();
  const place = { pos: at };
  const places = waiting.get(view) ?? new Set();
  places.add(place);
  waiting.set(view, places);
  void (async () => {
    try {
      for (const file of files) {
        const link = await save(file);
        if (!link) continue;
        const pos = Math.min(place.pos, view.state.doc.length);
        const lineStart = view.state.doc.lineAt(pos).from === pos;
        const insert = `${lineStart ? "" : "\n"}${link}\n`;
        /* The caret follows the link only when the reader has not moved it since the paste. */
        const caret = view.state.selection.main;
        const follow = caret.empty && caret.head === pos;
        view.dispatch({
          changes: { from: pos, insert },
          ...(follow ? { selection: EditorSelection.cursor(pos + insert.length) } : {}),
          userEvent: "input.paste",
        });
      }
    } finally {
      places.delete(place);
    }
  })();
  return true;
};

/**
 * A live-preview Markdown editor (CodeMirror 6): formatting shows inline and the raw syntax shows on the line
 * being edited. Uncontrolled: it starts from `initialText` and reports every edit through `onChange`.
 */
export function MarkdownEditor({
  initialText,
  onChange,
  host,
  placeholder,
  compact = false,
  autoFocus = false,
  maxLength,
  label,
  className,
  handle,
}: {
  initialText: string;
  onChange(text: string): void;
  host: EditorHost;
  placeholder?: string;
  compact?: boolean;
  autoFocus?: boolean;
  maxLength?: number;
  label: string;
  className?: string;
  handle?: Ref<MarkdownEditorHandle>;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const hostRef = useRef(host);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    hostRef.current = host;
    onChangeRef.current = onChange;
  });

  /* Built once: the text, host and callbacks are read through refs, so the editor never restarts under the caret.
     This is a layout effect, and it comes before `useImperativeHandle`. The view must exist when the handle is
     given out. A passive effect is too late: calls through the handle would find no view. */
  const startRef = useRef<{ initialText: string; selection?: number; placeholder?: string; compact: boolean; autoFocus: boolean; maxLength?: number; label: string }>({ initialText, placeholder, compact, autoFocus, maxLength, label });
  useLayoutEffect(() => {
    const start = startRef.current;
    const extensions: Extension[] = [
      hostFacet.of(() => hostRef.current),
      history(),
      closeBrackets(),
      EditorState.languageData.of(() => [{ closeBrackets: { brackets: ["(", "[", "{"] } }]),
      keymap.of([
        { key: "Mod-Enter", run: () => (hostRef.current.onSubmit ? (hostRef.current.onSubmit(), true) : false) },
        { key: "Escape", run: () => (hostRef.current.onEscape ? (hostRef.current.onEscape(), true) : false) },
        { key: "Mod-b", run: wrap("**") },
        { key: "Mod-i", run: wrap("*") },
        ...closeBracketsKeymap,
        ...defaultKeymap,
        ...historyKeymap,
      ]),
      markdown({ base: markdownLanguage, codeLanguages: languages }),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": start.label, spellcheck: "true", autocorrect: "on" }),
      livePreview,
      linkClicks,
      images,
      followWaiting,
      noteCompletions,
      codeHighlighting,
      editorTheme(start.compact),
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !update.transactions.some((tr) => tr.annotation(external))) onChangeRef.current(update.state.doc.toString());
      }),
    ];
    if (start.placeholder) extensions.push(placeholderText(start.placeholder));
    if (start.maxLength) {
      const max = start.maxLength;
      extensions.push(EditorState.transactionFilter.of((tr) => (tr.docChanged && tr.newDoc.length > max && tr.newDoc.length > tr.startState.doc.length && !tr.annotation(external) ? [] : tr)));
    }
    const view = new EditorView({
      parent: parentRef.current!,
      state: EditorState.create({
        doc: start.initialText,
        selection: EditorSelection.cursor(start.selection ?? (start.autoFocus ? start.initialText.length : 0)),
        extensions,
      }),
    });
    viewRef.current = view;
    if (start.autoFocus) view.focus();
    return () => {
      /* StrictMode builds the view twice. Keep the text and the caret, so the next view starts where this one ended
         and a change applied to this one is not lost. */
      const { doc, selection } = view.state;
      start.initialText = doc.toString();
      start.selection = selection.main.head;
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useImperativeHandle(
    handle,
    () => ({
      setText(text) {
        const view = viewRef.current;
        if (!view || view.state.doc.toString() === text) return;
        const head = Math.min(view.state.selection.main.head, text.length);
        view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text }, selection: EditorSelection.cursor(head), annotations: external.of(true) });
      },
      getText: () => viewRef.current?.state.doc.toString() ?? startRef.current.initialText,
      focus: () => viewRef.current?.focus(),
    }),
    [],
  );

  return <div ref={parentRef} className={className} />;
}
