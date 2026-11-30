"use client";

import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { Button, IconButton, Segmented } from "@/components/ui";
import { DEFAULT_FOCUS_MINUTES, FOCUS_CHOICES } from "@/lib/shared/focus";
import { formatRemaining } from "./useFocusSession";

const CHOICES = FOCUS_CHOICES.map((minutes) => ({ value: String(minutes), label: `${minutes}` }));

/** The header's way into a focus session: pick a length and start. */
export function FocusButton({ disabled, onStart }: { disabled: boolean; onStart(minutes: number): void }) {
  const [open, setOpen] = useState(false);
  const [minutes, setMinutes] = useState(String(DEFAULT_FOCUS_MINUTES));
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <IconButton label="Focus session: read on a timer" active={open} disabled={disabled} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <Timer />
      </IconButton>
      {open ? (
        <div
          role="dialog"
          aria-label="Focus session"
          className="absolute right-0 top-full z-40 mt-2 flex w-72 origin-top-right flex-col gap-3 rounded-xl bg-panel-raised p-4 shadow-dialog transition-[opacity,scale] duration-[var(--duration-enter)] ease-out starting:scale-[0.97] starting:opacity-0 motion-reduce:transition-none"
        >
          <div className="flex flex-col gap-1">
            <span className="text-section text-paper">Focus session</span>
            <span className="text-label text-dim">The page clears, the tutor waits, and you read until the time is up.</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-label text-fog">Minutes</span>
            <Segmented label="Session length in minutes" options={CHOICES} value={minutes} onChange={setMinutes} />
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setOpen(false);
              onStart(Number(minutes));
            }}
          >
            Start {minutes} minutes
          </Button>
        </div>
      ) : null}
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
