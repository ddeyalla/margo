"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { BookModal } from "@/components/ui/dialog";
import { useUnsentText } from "@/lib/client/unsent";

const minutesText = (minutes: number) => `${minutes} minute${minutes === 1 ? "" : "s"}`;

/**
 * The end of a session asks for recall before anything else: writing the ideas from memory is what makes them
 * stick, and the tutor then checks them against the book. Skipping is always one click.
 */
export function FocusRecap({
  minutes,
  early,
  askBlocked,
  onAsk,
  onSkip,
}: {
  minutes: number;
  early: boolean;
  /** Why the tutor can't take the recall right now, or null when it can. */
  askBlocked: string | null;
  onAsk(text: string): void;
  onSkip(): void;
}) {
  const [text, setText] = useState("");
  /* Words written from memory hold off a window refresh until they are sent or skipped. */
  useUnsentText(text.trim().length > 0);
  const ask = () => {
    if (text.trim() && !askBlocked) onAsk(text.trim());
  };
  const title = early ? (minutes ? `${minutesText(minutes)} read` : "Session ended") : `${minutesText(minutes)}, done`;
  return (
    <BookModal
      label="Focus session recap"
      heading={<h2 className="truncate text-headline font-semibold text-paper">{title}</h2>}
      closeLabel="Skip"
      veiled
      lightDismiss={false}
      /* Words written from memory stay when Esc is pressed in the field. */
      typingKeepsEscape={text.trim().length > 0}
      onClose={onSkip}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask();
        }}
        className="flex w-full flex-col gap-4"
      >
        <p className="text-body text-fog">What are the two ideas worth keeping? Write them from memory; the tutor will check them against the book.</p>
        <textarea
          data-autofocus
          aria-label="The two ideas worth keeping, from memory"
          rows={4}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              ask();
            }
          }}
          placeholder={"1. \n2. "}
          className="resize-none rounded-md bg-panel px-3 py-2 text-callout text-paper shadow-chip outline-none placeholder:text-dim focus-visible:ring-1 focus-visible:ring-line-strong"
        />
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="md" onClick={onSkip}>
            Skip
          </Button>
          <span title={askBlocked ?? undefined} className="inline-flex">
            <Button type="submit" variant="primary" size="md" disabled={!text.trim() || !!askBlocked}>
              Check with the tutor
            </Button>
          </span>
        </div>
      </form>
    </BookModal>
  );
}
