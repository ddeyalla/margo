"use client";

import { CheckCircle2, ExternalLink, FileText } from "lucide-react";
import type { SelectionRect } from "@/components/reader/types";
import type { ResourceCitation } from "@/lib/shared/markdown-resource";

export interface CitationPeek {
  citation: ResourceCitation;
  rect: SelectionRect;
}

const CARD_WIDTH = 340;

const domainOf = (url: string | null): string | null => {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

/**
 * Floating consultation card shown when the Learner holds `Control` and hovers a citation badge `[n]`.
 * Displays provenance, publication date, verified Snapshot status, verbatim source excerpt, and direct open actions.
 */
export function CitationCard({
  peek,
  onOpenSource,
  onOpenSnapshot,
  onMouseEnter,
  onMouseLeave,
}: {
  peek: CitationPeek;
  onOpenSource(citation: ResourceCitation): void;
  onOpenSnapshot(citation: ResourceCitation): void;
  onMouseEnter?(): void;
  onMouseLeave?(): void;
}) {
  const { citation, rect } = peek;
  const domain = domainOf(citation.url);
  const byline = [citation.author ?? domain, citation.publishedAt].filter(Boolean).join(" · ");

  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1024;
  const viewportHeight = typeof window !== "undefined" ? window.innerHeight : 768;
  const left = Math.max(12, Math.min(rect.left, viewportWidth - CARD_WIDTH - 12));
  const below = rect.top + rect.height + 8;
  const top = below + 210 > viewportHeight ? Math.max(12, rect.top - 216) : below;

  return (
    <div
      role="region"
      aria-label={`Citation ${citation.number}: ${citation.title}`}
      data-citation-card={citation.number}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ position: "fixed", left, top, width: CARD_WIDTH }}
      className="animate-rise pointer-events-auto z-50 rounded-lg bg-panel-raised p-3 text-label text-fog shadow-float ring-1 ring-line"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-paper">
            <span className="mr-1.5 inline-flex items-center rounded-xs bg-tint-strong px-1.5 py-0.5 font-mono text-[11px] text-fog">
              [{citation.number}]
            </span>
            {citation.title}
          </p>
          {byline ? <p className="mt-0.5 truncate text-caption text-dim">{byline}</p> : null}
        </div>
        {citation.verifiedSnapshot ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-tint px-2 py-0.5 text-[11px] text-live">
            <CheckCircle2 aria-hidden className="size-3" />
            Verified snapshot
          </span>
        ) : null}
      </div>

      {citation.quote ? (
        <blockquote className="mt-2.5 max-h-36 overflow-y-auto border-l-2 border-line-strong pl-2.5 text-caption leading-relaxed text-paper">
          “{citation.quote}”
        </blockquote>
      ) : null}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-caption text-dim">
        <span>{citation.url ? "Click badge to open source" : "Click badge to open resource"}</span>
        <div className="flex items-center gap-2">
          {citation.url ? (
            <button
              type="button"
              onClick={() => onOpenSource(citation)}
              className="press inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 font-medium text-paper transition-colors hover:bg-tint"
            >
              <ExternalLink aria-hidden className="size-3" />
              Open source
            </button>
          ) : null}
          {citation.resourceId ? (
            <button
              type="button"
              onClick={() => onOpenSnapshot(citation)}
              className="press inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 font-medium text-paper transition-colors hover:bg-tint"
            >
              <FileText aria-hidden className="size-3" />
              Open local snapshot
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
