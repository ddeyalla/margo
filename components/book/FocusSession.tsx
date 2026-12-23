"use client";

import { useState } from "react";
import { ChevronDown, Play, Timer } from "lucide-react";
import { DEFAULT_FOCUS_MINUTES, FOCUS_CHOICES } from "@/lib/shared/focus";
import { formatRemaining } from "./useFocusSession";

/** The header's way into a focus session: pick a length and start. */
export function FocusButton({ disabled, onStart }: { disabled: boolean; onStart(minutes: number): void }) {
  const [minutes, setMinutes] = useState(String(DEFAULT_FOCUS_MINUTES));
  return (
    <div className="flex items-center gap-2.5 px-2 py-1">
      <Timer aria-hidden className="size-4 shrink-0 text-fog" />
      <span className="flex-1">Focus timer</span>
      <div className="relative">
        <select
          aria-label="Session length in minutes"
          className="h-8 appearance-none rounded-sm bg-tint pl-3 pr-7 text-body tabular-nums hover:bg-tint-strong"
          value={minutes}
          onChange={(event) => setMinutes(event.target.value)}
        >
          {FOCUS_CHOICES.map((length) => <option key={length} value={length}>{length} min</option>)}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute right-2 top-2.5 size-3 text-fog" />
      </div>
      <button
        aria-label={`Start ${minutes} minutes`}
        title={`Start ${minutes} minutes`}
        disabled={disabled}
        className="press grid size-8 place-items-center rounded-full bg-paper text-ink hover:opacity-90 disabled:opacity-50"
        onClick={() => onStart(Number(minutes))}
      >
        <Play aria-hidden className="ml-0.5 size-3.5 fill-current" />
      </button>
    </div>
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
