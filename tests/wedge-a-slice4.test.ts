import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { detectStaleCards, resolveStaleCard } from "@/lib/server/freshness";
import { importResource } from "@/lib/server/scrape";
import { readBookState, updateBookState } from "@/lib/server/store";
import { horizonLoad, isMisconceptionSet, retrievability, reviewQueue } from "@/lib/shared/queue";
import type { CardSet } from "@/lib/shared/types";

const tempDirs: string[] = [];

const makeTempDir = async (prefix: string) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
};

afterEach(async () => {
  while (tempDirs.length) {
    const dir = tempDirs.pop()!;
    await rm(dir, { recursive: true, force: true });
  }
});

const makeReviewSet = (overrides: {
  id: string;
  due: string;
  lastReview: string;
  stability: number;
  misconception?: boolean;
}): CardSet => ({
  id: overrides.id,
  anchor: { kind: "md", heading: "Section", block: 1, start: 0, end: 20 },
  quote: "Quote",
  chapterTitle: "Unit 1",
  fact: "Fact",
  createdAt: "2026-01-01T00:00:00.000Z",
  learningCueId: null,
  introducedOn: "2026-01-01",
  schedule: {
    state: "review",
    due: overrides.due,
    stability: overrides.stability,
    difficulty: 5,
    scheduledDays: 5,
    learningSteps: 0,
    reps: 3,
    lapses: 0,
    lastReview: overrides.lastReview,
  },
  cues: [
    {
      id: `${overrides.id}-cue`,
      question: `Question ${overrides.id}`,
      answer: `Answer ${overrides.id}`,
      createdAt: "2026-01-01T00:00:00.000Z",
      lastRating: overrides.misconception ? "again" : "good",
      ...(overrides.misconception ? { misconception: true } : {}),
    },
  ],
  history: [],
});

describe("Wedge A Slice A4 — Value-per-minute review queue triage & horizon caps", () => {
  it("prioritizes misconceptions first, then near-threshold R in [0.70, 0.88], then remaining backlog", () => {
    const now = new Date("2026-04-10T12:00:00.000Z");

    // 1. Old backlog item: stability=1, elapsed=30 days -> R ~ 0.36 (far below 0.70)
    const oldBacklog = makeReviewSet({
      id: "old-backlog",
      due: "2026-03-11T12:00:00.000Z",
      lastReview: "2026-03-10T12:00:00.000Z",
      stability: 1,
    });
    expect(retrievability(oldBacklog.schedule, now)!).toBeLessThan(0.7);

    // 2. Near-threshold item: stability=4, elapsed=10 days -> R ~ 0.79 (in [0.70, 0.88])
    const nearThreshold = makeReviewSet({
      id: "near-threshold",
      due: "2026-04-09T12:00:00.000Z",
      lastReview: "2026-03-31T12:00:00.000Z",
      stability: 4,
    });
    const rNear = retrievability(nearThreshold.schedule, now)!;
    expect(rNear).toBeGreaterThanOrEqual(0.7);
    expect(rNear).toBeLessThanOrEqual(0.88);

    // 3. Misconception item: most recent due date, but flagged misconception
    const misconception = makeReviewSet({
      id: "misconception",
      due: "2026-04-10T08:00:00.000Z",
      lastReview: "2026-04-08T12:00:00.000Z",
      stability: 10,
      misconception: true,
    });
    expect(isMisconceptionSet(misconception)).toBe(true);

    const ordered = reviewQueue([oldBacklog, nearThreshold, misconception], now, { reviewsPerDay: 20, newPerDay: 5 }, { activeCourse: true });
    expect(ordered.map((s) => s.id)).toEqual(["misconception", "near-threshold", "old-backlog"]);
  });

  it("scales daily review caps by Course horizon", () => {
    const base = { reviewsPerDay: 20, newPerDay: 5 };
    expect(horizonLoad("sprint", base)).toEqual({ reviewsPerDay: 12, newPerDay: 4 });
    expect(horizonLoad("focused", base)).toEqual(base);
    expect(horizonLoad("deep", base)).toEqual({ reviewsPerDay: 30, newPerDay: 8 });
  });
});

describe("Wedge A Slice A4 — What Changed? stale-card refutation loop", () => {
  it("detects when a newer Snapshot supersedes a held card and updates the card on accept", async () => {
    const dataDir = await makeTempDir("margo-a4-data-");

    // 1. Older 2022 snapshot with a held card
    const older = await importResource(
      {
        title: "Classic Inference Serving",
        publishedAt: "2022-06-01",
        markdown:
          "# Classic Inference Serving\n\n## Memory Allocation\n\nInference servers pre-allocate contiguous key-value cache buffers up to maximum context length for each sequence. This static layout wastes GPU memory when generated outputs are short.",
      },
      { dataDir, indexForSearch: false },
    );

    await updateBookState(
      older.id,
      (state) => ({
        ...state,
        cardSets: [
          {
            id: "set-old",
            anchor: { kind: "md", heading: "Memory Allocation", block: 1, start: 0, end: 50 },
            quote: "Inference servers pre-allocate contiguous key-value cache buffers.",
            chapterTitle: "Memory Allocation",
            fact: "Inference servers pre-allocate contiguous key-value cache buffers.",
            createdAt: "2023-02-01T10:00:00.000Z",
            learningCueId: null,
            introducedOn: "2023-02-01",
            schedule: {
              state: "review",
              due: "2026-05-01T00:00:00.000Z",
              stability: 20,
              difficulty: 4,
              scheduledDays: 20,
              learningSteps: 0,
              reps: 4,
              lapses: 0,
              lastReview: "2026-04-01T00:00:00.000Z",
            },
            cues: [
              {
                id: "cue-old",
                question: "How do inference servers allocate key-value cache memory?",
                answer: "They pre-allocate contiguous key-value cache buffers up to maximum context length.",
                createdAt: "2023-02-01T10:00:00.000Z",
                lastRating: "good",
              },
            ],
            history: [
              {
                at: "2026-04-01T00:00:00.000Z",
                cueId: "cue-old",
                rating: "good",
                confidence: 90,
                thinking: null,
              },
            ],
          },
        ],
      }),
      dataDir,
    );

    // 2. Newer 2025 snapshot superseding the held claim
    const newer = await importResource(
      {
        title: "PagedAttention Serving 2025",
        publishedAt: "2025-10-15",
        markdown:
          "# PagedAttention Serving 2025\n\n## Dynamic Memory Blocks\n\nModern inference servers use PagedAttention to allocate non-contiguous key-value cache blocks on demand instead of contiguous buffers. This eliminates memory fragmentation and multiplies serving batch throughput.",
      },
      { dataDir, indexForSearch: false },
    );

    const updates = await detectStaleCards({ dataDir, booksDir: null });
    expect(updates).toHaveLength(1);
    expect(updates[0].bookId).toBe(older.id);
    expect(updates[0].newSourceId).toBe(newer.id);
    expect(updates[0].oldYear).toBe("2023");
    expect(updates[0].newPublishedAt).toBe("2025-10-15");
    expect(updates[0].newClaim).toContain("PagedAttention");

    // 3. Resolve by accepting the update -> retires old answer, stores updated claim, resets schedule
    await resolveStaleCard(
      {
        id: updates[0].id,
        bookId: updates[0].bookId,
        cardSetId: updates[0].cardSetId,
        cueId: updates[0].cueId,
        action: "update",
        newClaim: updates[0].newClaim,
      },
      { dataDir, now: new Date("2026-04-10T12:00:00.000Z") },
    );

    const updatedState = await readBookState(older.id, dataDir);
    expect(updatedState.cardSets[0].cues[0].answer).toContain("PagedAttention");
    expect(updatedState.cardSets[0].schedule.state).toBe("new");

    // 4. Already-resolved update does not reappear
    const afterResolve = await detectStaleCards({ dataDir, booksDir: null });
    expect(afterResolve).toHaveLength(0);
  });
});
