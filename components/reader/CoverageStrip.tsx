"use client";

import type { UnitCoverage } from "@/lib/shared/courses";

/**
 * Compact top-of-Unit Coverage Strip (spec §3.4 C):
 * Shows honest recall coverage: `Tested: X/Y concepts · Held: H · Shaky: S`.
 */
export function CoverageStrip({
  courseName,
  unitNumber,
  unitCount,
  coverage,
  onOpenCheck,
}: {
  courseName: string;
  unitNumber: number;
  unitCount: number;
  coverage: UnitCoverage;
  onOpenCheck?: () => void;
}) {
  return (
    <div
      data-coverage-strip
      className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/70 px-4 py-2 text-label text-fog"
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="font-medium text-paper">
          {courseName} · Unit {unitNumber}/{unitCount}
        </span>
        <span className="tabular-nums text-dim" aria-live="polite">
          Tested: {coverage.tested}/{coverage.total} concepts · Held: {coverage.held} · Shaky: {coverage.shaky}
        </span>
      </div>
      {onOpenCheck ? (
        <button
          type="button"
          onClick={onOpenCheck}
          className="rounded-md bg-panel-raised px-2.5 py-1 text-label font-medium text-paper shadow-chip transition-colors hover:bg-panel-hover"
        >
          Unit check
        </button>
      ) : null}
    </div>
  );
}
