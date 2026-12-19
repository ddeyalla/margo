"use client";

import { useState } from "react";
import { Timer } from "lucide-react";
import { Button, Segmented } from "@/components/ui";
import { DEFAULT_FOCUS_MINUTES, FOCUS_CHOICES } from "@/lib/shared/focus";
import { formatRemaining } from "./useFocusSession";

const CHOICES = FOCUS_CHOICES.map((minutes) => ({ value: String(minutes), label: `${minutes}` }));

/** The header's way into a focus session: pick a length and start. */
export function FocusButton({ disabled, onStart }: { disabled: boolean; onStart(minutes: number): void }) {
  const [minutes, setMinutes] = useState(String(DEFAULT_FOCUS_MINUTES));
  return (
    <details className="rounded-md text-body text-paper">
      <summary className="cursor-pointer px-2 py-2 hover:bg-tint">Focus timer</summary>
      <div className="flex flex-col gap-3 px-2 pb-2">
        <div className="flex items-center justify-between gap-3">
          <span className="text-label text-fog">Minutes</span>
          <Segmented label="Session length in minutes" options={CHOICES} value={minutes} onChange={setMinutes} />
        </div>
        <Button disabled={disabled} variant="primary" size="md" onClick={() => onStart(Number(minutes))}>
          Start {minutes} minutes
        </Button>
      </div>
    </details>
  );
}

/** The time left, small and steady at the top of the page, with the way out. No animation: it changes every second. */
export function FocusClock({ remaining, onEnd }: { remaining: number; onEnd(): void }) {
  return (
    <div
      role="timer"
      aria-label={`${formatRemaining(remaining)} left in this focus session`}
      className="animate-rise absolute left-1/2 top-3 z-30 flex h-7 -translate-x-1/2 items-center gap-2 rounded-full pl-3 pr-1 text-label text-page-dim"
    >
      <Timer aria-hidden className="size-3.5" />
      <span className="min-w-[4ch] font-medium tabular-nums text-prose/80">{formatRemaining(remaining)}</span>
      <button
        type="button"
        onClick={onEnd}
        className="press h-6 rounded-full px-2 text-label text-page-dim transition-colors duration-[var(--duration-fast)] hover:bg-prose/[0.06] hover:text-prose"
      >
        End
      </button>
    </div>
  );
}
