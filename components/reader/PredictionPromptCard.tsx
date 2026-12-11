"use client";

import { useState } from "react";
import { Check, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui";

/**
 * Top-of-Unit Prediction Prompt card (spec §3.4 A):
 * Max 1 per Unit. 1-line guess, zero grade/penalty, 1-tap "Just show me" escape hatch.
 */
export function PredictionPromptCard({
  courseId,
  unitIndex,
  prompt,
  answerHint,
  initialGuess,
  initialSkipped,
}: {
  courseId: string;
  unitIndex: number;
  prompt: string;
  answerHint?: string;
  initialGuess?: string;
  initialSkipped?: boolean;
}) {
  const [guess, setGuess] = useState(initialGuess ?? "");
  const [committed, setCommitted] = useState(Boolean(initialGuess));
  const [skipped, setSkipped] = useState(Boolean(initialSkipped));
  const [saving, setSaving] = useState(false);

  if (skipped) return null;

  const persist = async (payload: { guess?: string; skipped?: boolean }) => {
    setSaving(true);
    try {
      await fetch(`/api/courses/${encodeURIComponent(courseId)}/prediction`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitIndex, ...payload }),
      });
    } catch {
      /* Prediction prompt is zero-penalty and local-first; never block reading on save error. */
    } finally {
      setSaving(false);
    }
  };

  const handleCommit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = guess.trim();
    if (!trimmed || saving) return;
    setCommitted(true);
    await persist({ guess: trimmed });
  };

  const handleSkip = async () => {
    setSkipped(true);
    await persist({ skipped: true });
  };

  return (
    <section
      data-prediction-prompt
      aria-label="Prediction Prompt"
      className="mx-4 mt-3 rounded-xl border border-line bg-panel px-4 py-3 shadow-chip"
    >
      <div className="flex items-start gap-2.5">
        <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-amber-400" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-label font-semibold uppercase tracking-wide text-dim">
              Prediction Prompt · No grade
            </span>
          </div>
          <p className="text-callout text-paper">{prompt}</p>

          {committed ? (
            <div className="flex flex-col gap-1 rounded-lg bg-panel-raised px-3 py-2 text-label">
              <p className="flex items-center gap-1.5 font-medium text-paper">
                <Check aria-hidden className="size-3.5 text-live" />
                Your guess: <span className="font-normal text-fog">{guess}</span>
              </p>
              {answerHint ? <p className="text-dim">{answerHint}</p> : null}
            </div>
          ) : (
            <form onSubmit={handleCommit} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Type a 1-line guess…"
                aria-label="Your 1-line prediction"
                className="min-w-[200px] flex-1 rounded-lg bg-panel-raised px-3 py-1.5 text-callout text-paper outline-none ring-1 ring-line placeholder:text-dim focus:ring-line-strong"
              />
              <Button type="submit" variant="primary" size="sm" disabled={saving || !guess.trim()}>
                Commit guess
              </Button>
              <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={handleSkip}>
                Just show me
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
