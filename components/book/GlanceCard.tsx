"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import type { SelectionRect } from "@/components/reader/types";
import { parseGlance } from "@/lib/shared/glance";

export interface GlanceAsk {
  term: string;
  sentence: string;
  rect: SelectionRect;
  /** Pre-generated glance text from `data/glances/<bookId>.json`, shown at once while logging in the background. */
  cachedText?: string | null;
}

const CARD_WIDTH = 300;

/**
 * The hover glance: a small card under the word, with its meaning in this sentence and one example,
 * shown at once from pre-generated cache or as it streams. Background jargon opens at once; a core
 * concept taught by the passage asks for a quick mental prediction before revealing the answer.
 */
export function GlanceCard({ bookId, ask }: { bookId: string; ask: GlanceAsk }) {
  const preloaded = Boolean(ask.cachedText?.trim());
  const [text, setText] = useState(ask.cachedText ?? "");
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    /* The workspace keys this card by its word, so a new word starts fresh. Even preloaded glances notify the server so glances.jsonl records every glance. */
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(`/api/books/${bookId}/glance`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ term: ask.term, sentence: ask.sentence }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          throw new Error(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? "The glance failed.");
        }
        if (preloaded) {
          await response.body.cancel().catch(() => {});
          return;
        }
        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let so = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          so += value;
          setText(so);
        }
      } catch (failure) {
        if (!preloaded && !controller.signal.aborted) {
          setError(failure instanceof Error ? failure.message : "The glance failed.");
        }
      }
    })();
    return () => controller.abort();
  }, [bookId, ask.term, ask.sentence, preloaded]);

  const glance = parseGlance(text);
  const gated = glance.core === true && !revealed && Boolean(glance.gist);

  useEffect(() => {
    if (!gated) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        setRevealed(true);
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [gated]);

  const left = Math.max(12, Math.min(ask.rect.left, window.innerWidth - CARD_WIDTH - 12));
  const below = ask.rect.top + ask.rect.height + 8;
  const top = below + 160 > window.innerHeight ? Math.max(12, ask.rect.top - 168) : below;
  return (
    <div
      role="tooltip"
      data-glance-kind={glance.core === true ? "core" : glance.core === false ? "background" : undefined}
      style={{ position: "fixed", left, top, width: CARD_WIDTH }}
      className={clsx(
        "animate-rise z-50 rounded-lg bg-panel-raised p-3 text-label text-fog shadow-float ring-1 ring-line",
        gated ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      <p className="font-medium text-paper">{ask.term}</p>
      {error ? (
        <p className="mt-1">{error}</p>
      ) : gated ? (
        <div className="mt-1.5 space-y-2">
          <p className="text-fog">This section teaches this core concept. Predict its meaning first.</p>
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="press inline-flex items-center rounded-sm bg-tint-strong px-2.5 py-1 text-caption font-medium text-paper transition-colors hover:bg-panel-hover"
          >
            Click or press Space to reveal
          </button>
        </div>
      ) : glance.gist ? (
        <>
          <p className="mt-1 text-paper">{glance.gist}</p>
          {glance.example ? <p className="mt-2 text-dim">e.g. {glance.example}</p> : null}
          {glance.core ? <p className="mt-2 text-[11px] text-dim">Core concept in this section — restate it in your own words as you read on.</p> : null}
        </>
      ) : (
        <p className="mt-1 text-dim">Looking…</p>
      )}
    </div>
  );
}
