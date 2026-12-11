"use client";

import { Clock, Play } from "lucide-react";
import { Button } from "@/components/ui";
import { BookModal } from "@/components/ui/dialog";

/**
 * Veiled 60-second Warm-Up modal before Unit 2+ (spec §3.4 & AGENTS.md modal rules):
 * Blurs the Unit behind it (`veiled`), keeps the book mounted in place,
 * and offers a 1-click "Skip" escape hatch returning to the exact reading position.
 */
export function WarmUpModal({
  courseName,
  unitNumber,
  dueCount,
  onStart,
  onSkip,
}: {
  courseName: string;
  unitNumber: number;
  dueCount: number;
  onStart: () => void;
  onSkip: () => void;
}) {
  const capped = Math.min(4, dueCount);
  return (
    <BookModal
      label="60-second Warm-Up"
      heading="60-second Warm-Up"
      closeLabel="Skip Warm-Up"
      veiled
      onClose={onSkip}
    >
      <div data-warmup-modal className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-label font-medium text-fog">
          <Clock aria-hidden className="size-4 text-amber-400" />
          <span>
            {courseName} · Before Unit {unitNumber}
          </span>
        </div>
        <p className="text-callout leading-relaxed text-paper">
          Quick 60-second recall check on{" "}
          <strong className="font-semibold">
            {capped} Earned {capped === 1 ? "Card" : "Cards"}
          </strong>{" "}
          before starting this Unit.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button type="button" variant="primary" size="md" onClick={onStart}>
            <Play aria-hidden className="size-3.5" />
            Start Warm-Up
          </Button>
          <Button type="button" variant="ghost" size="md" onClick={onSkip}>
            Skip
          </Button>
        </div>
      </div>
    </BookModal>
  );
}
