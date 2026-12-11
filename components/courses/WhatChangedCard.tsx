"use client";

import { useState } from "react";
import Link from "next/link";
import { RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui";
import type { StaleCardUpdate } from "@/lib/server/freshness";

/**
 * 20-second "What Changed?" refutation card on Today (spec §4.5):
 * Shown when a newer verified Snapshot supersedes a `held` card in the Learner's bank.
 */
export function WhatChangedCard({ updates }: { updates: StaleCardUpdate[] }) {
  const [items, setItems] = useState(updates);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!items.length) return null;

  const decide = async (item: StaleCardUpdate, action: "update" | "dismiss") => {
    setBusyId(item.id);
    try {
      const response = await fetch("/api/freshness/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          bookId: item.bookId,
          cardSetId: item.cardSetId,
          cueId: item.cueId,
          action,
          newClaim: item.newClaim,
        }),
      });
      if (response.ok) {
        setItems((prev) => prev.filter((candidate) => candidate.id !== item.id));
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div data-what-changed className="flex flex-col gap-2.5 rounded-xl border border-line bg-panel p-4 shadow-canvas">
      <div className="flex items-center gap-2 text-label font-semibold uppercase tracking-wide text-amber-400">
        <RefreshCw aria-hidden className="size-3.5" />
        What Changed? · Newer verified source
      </div>
      {items.map((item) => {
        const busy = busyId === item.id;
        return (
          <div key={item.id} className="flex flex-col gap-2 rounded-lg bg-panel-raised p-3 text-label">
            <p className="text-callout font-medium text-paper">{item.question}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-md bg-panel p-2.5">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-dim">
                  Previously held ({item.oldYear})
                </p>
                <p className="text-fog">{item.oldAnswer}</p>
              </div>
              <div className="rounded-md bg-panel p-2.5 ring-1 ring-live/30">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-live">
                  Updated ({item.newPublishedAt.slice(0, 4)})
                </p>
                <p className="text-paper">{item.newClaim}</p>
                <Link
                  href={`/book/${item.newSourceId}`}
                  className="mt-1 inline-block text-[11px] text-dim underline underline-offset-2 hover:text-paper"
                >
                  Source: {item.newSourceTitle}
                </Link>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={busy}
                onClick={() => void decide(item, "update")}
              >
                Retire old &amp; update card
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={() => void decide(item, "dismiss")}
              >
                <X aria-hidden className="size-3.5" />
                Keep old
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
