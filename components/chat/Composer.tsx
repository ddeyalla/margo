"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createStore, useStore } from "@/components/ui/store";
import { useBoardLink, type OpenBoard } from "@/components/board/link";
import clsx from "clsx";
import { ArrowUp, ImagePlus, Square } from "lucide-react";
import { IMAGE_TYPES } from "@/lib/shared/attachments";
import { useUnsentText } from "@/lib/client/unsent";
import { insertAtCaret } from "@/lib/shared/dictation";
import { parseCompactScene } from "@/lib/shared/boards";
import { DraftBoard } from "./BoardChip";
import { DraftImages } from "./Images";
import { DraftQuotes, type QuoteDraft } from "./Quotes";
import { textDrafts } from "./drafts";
import { DictationNote, MicButton } from "./MicButton";
import { useDictation } from "./useDictation";
import type { ImageDraft } from "./useImageDraft";
import type { MessageDraft } from "./useTutor";

const MAX_TEXT = 8000;
const noBoard = createStore<OpenBoard | null>(null);
const noDraft = createStore<{ text: string } | null>(null);
/** The box grows from one line to this many, then scrolls. */
const MAX_LINES = 8;

/**
 * The raised card at the foot of the chat. Its round send button is the
 * panel's one primary button; it turns into Stop while an answer streams,
 * and Enter then queues the message to go after it.
 * Images come in by paste, by the attach button, or by a drop the panel
 * forwards to `images`; a message may be images alone.
 * Passages quoted from the book wait above the words as chips, each removed
 * whole, and go with the message. So does the whiteboard open beside the book:
 * the chat is where the board is talked about, and its changes land on it.
 */
export function Composer({
  placeholder,
  draftKey,
  disabledReason,
  sending,
  waiting,
  images,
  quotes,
  onSend,
  onStop,
}: {
  placeholder: string;
  /** Where this box's unsent words are kept, so they stay when the reader moves to another thread. */
  draftKey: string;
  /** Why nothing can be sent; the box is disabled and shows this. */
  disabledReason: string | null;
  sending: boolean;
  /** A message already waits to be sent; nothing new is taken until it goes or is cancelled. */
  waiting: boolean;
  images: ImageDraft;
  quotes: QuoteDraft;
  onSend(draft: MessageDraft): void;
  onStop(): void;
}) {
  const [text, setWords] = useState(() => textDrafts.read(draftKey));
  const setText = (next: string) => {
    setWords(next);
    textDrafts.write(draftKey, next);
  };
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /* Where the caret goes once dictated words are in the box. */
  const caret = useRef<number | null>(null);
  const dictation = useDictation((words) => {
    const input = inputRef.current;
    if (!input) return;
    const next = insertAtCaret(input.value, input.selectionStart, input.selectionEnd, words, MAX_TEXT);
    /* An unchanged box doesn't re-render, so the caret effect would not run and the caret would wait for the next keystroke. */
    if (next.value === input.value) return;
    caret.current = next.caret;
    setText(next.value);
  });
  const quoted = useStore(quotes, (list) => list);
  const link = useBoardLink();
  const board = useStore(link?.open ?? noBoard, (open) => open);
  /* The board the reader took off this message; a board opened after it is attached again. */
  const [detached, setDetached] = useState<string | null>(null);
  const attached = board && board.id !== detached ? board : null;
  /* Words handed over from the board, such as an answer to the tutor's question about it, go in the box with the
     board attached, the caret after them. Taken once each: the box is set as it renders, the hand-over cleared after. */
  const handed = useStore(link?.draft ?? noDraft, (draft) => draft);
  const [taken, setTaken] = useState<{ text: string } | null>(null);
  if (handed && handed !== taken) {
    setTaken(handed);
    setDetached(null);
    /* Words already typed stay, after the handed-over ones. */
    setText((text.trim() ? `${handed.text}${text}` : handed.text).slice(0, MAX_TEXT));
  }
  useEffect(() => {
    if (!handed || !link) return;
    link.draft.set(null);
    const input = inputRef.current;
    input?.focus();
    input?.setSelectionRange(handed.text.length, handed.text.length);
  }, [handed, link]);
  useUnsentText(text.trim().length > 0 || quoted.length > 0);
  const hasContent = text.trim().length > 0 || images.ready.length > 0 || quoted.length > 0;
  const unquote = (index: number) => quotes.set(quotes.get().filter((_, i) => i !== index));
  const canSend = !disabledReason && !waiting && !images.uploading && !images.failed && hasContent;
  /* A board too big to read can't go with a message; the message can go without it. */
  const [boardProblem, setBoardProblem] = useState<string | null>(null);
  const problem = (attached ? boardProblem : null) ?? images.notice ?? images.images.flatMap((image) => (image.state.status === "failed" ? [image.state.error] : []))[0] ?? null;

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    const style = getComputedStyle(input);
    const line = parseFloat(style.lineHeight) || 20;
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
    input.style.height = "0px";
    input.style.height = `${Math.max(line + padding, Math.min(input.scrollHeight, line * MAX_LINES + padding))}px`;
  }, [text]);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || caret.current === null) return;
    input.focus();
    input.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [text]);

  const send = () => {
    if (!canSend) return;
    const mention = attached?.mention();
    if (mention && !parseCompactScene(mention.scene)) {
      setBoardProblem("This board is too big to send with a message. Take it off the message to send the words alone.");
      return;
    }
    setBoardProblem(null);
    onSend({ text: text.trim(), attachments: images.ready, quotes: quoted, ...(mention ? { board: mention } : {}) });
    /* Taken off this message only: the next one goes with the open board again. */
    setDetached(null);
    setText("");
    images.clear();
    quotes.set([]);
  };

  return (
    <div className="shrink-0 px-3 pb-3 pt-1">
      <div className="rounded-xl bg-panel-raised shadow-raised ring-1 ring-inset ring-line transition-shadow duration-[var(--duration-base)] focus-within:ring-line-strong">
        {attached ? <DraftBoard title={attached.title} onRemove={() => setDetached(attached.id)} /> : null}
        {quoted.length ? <DraftQuotes quotes={quoted} onRemove={unquote} /> : null}
        {images.images.length ? <DraftImages images={images.images} onRemove={images.remove} /> : null}
        {problem ? (
          <p role="alert" className="px-3.5 pt-2 text-caption leading-relaxed text-danger">
            {problem}
          </p>
        ) : null}
        <textarea
          ref={inputRef}
          rows={1}
          value={text}
          maxLength={MAX_TEXT}
          disabled={disabledReason !== null}
          aria-label="Message the tutor"
          placeholder={disabledReason ?? (attached ? `Ask about “${attached.title}”, or ask for a change…` : placeholder)}
          onChange={(event) => setText(event.currentTarget.value)}
          onPaste={(event) => {
            const files = [...event.clipboardData.files];
            if (!files.some((file) => file.type.startsWith("image/"))) return;
            /* Copying an image from a web page can bring its text too; keep that paste for the box. */
            if (!event.clipboardData.types.includes("text/plain")) event.preventDefault();
            images.add(files);
          }}
          onKeyDown={(event) => {
            /* Backspace at the very start takes the last quoted passage away whole, as it would a character. */
            const input = event.currentTarget;
            if (event.key === "Backspace" && !event.altKey && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.nativeEvent.isComposing && quoted.length && input.selectionStart === 0 && input.selectionEnd === 0) {
              event.preventDefault();
              unquote(quoted.length - 1);
              return;
            }
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          className="block w-full resize-none overflow-y-auto bg-transparent px-3.5 pb-1 pt-3 text-body text-paper outline-none placeholder:text-dim disabled:cursor-not-allowed"
        />
        <DictationNote dictation={dictation} className="px-3.5 pb-1.5" />
        <div className="flex items-center gap-1.5 px-2 pb-2">
          <input
            ref={fileRef}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            multiple
            hidden
            onChange={(event) => {
              images.add([...(event.currentTarget.files ?? [])]);
              event.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            aria-label="Attach images"
            title="Attach images. You can also paste or drop them."
            disabled={disabledReason !== null}
            onClick={() => fileRef.current?.click()}
            className="press grid size-7 shrink-0 place-items-center rounded-full text-dim transition-colors duration-[var(--duration-fast)] hover:bg-tint hover:text-paper focus-visible:outline-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40"
          >
            <ImagePlus className="size-4" aria-hidden />
          </button>
          <span aria-hidden className="min-w-0 flex-1 truncate text-caption text-dim">
            {sending
              ? waiting
                ? "Answering…"
                : canSend
                  ? "Answering… ⏎ queues yours"
                  : "Answering…"
              : waiting
                ? "Send or cancel the waiting message first"
                : images.uploading
                  ? "Attaching…"
                  : "⏎ send · ⇧⏎ new line"}
          </span>
          <MicButton dictation={dictation} disabled={disabledReason !== null} />
          <button
            type="button"
            aria-label={sending ? "Stop the answer" : "Send"}
            title={sending ? "Stop" : "Send (Enter)"}
            disabled={!sending && !canSend}
            onClick={sending ? onStop : send}
            className={clsx(
              /* Growing to full size marks the moment there is something to send, beyond the change of colour. */
              "press grid size-7 shrink-0 place-items-center rounded-full transition-[color,background-color,opacity,scale] duration-[var(--duration-fast)] ease-out",
              sending || canSend ? "bg-accent text-on-accent hover:bg-accent/90" : "bg-tint text-dim opacity-60 motion-safe:scale-90",
            )}
          >
            {sending ? <Square size={10} fill="currentColor" aria-hidden /> : <ArrowUp size={15} strokeWidth={2.25} aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}
