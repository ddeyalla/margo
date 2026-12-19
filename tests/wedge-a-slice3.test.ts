import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createAndCompileCourse, draftCourseOutline, openLesson } from "@/lib/server/course-compiler";
import { POST } from "@/app/api/courses/compile/route";
import { importResource } from "@/lib/server/scrape";
import { readCourses } from "@/lib/server/courses/store";
import { readResourcePayload } from "@/lib/server/resources";
import { readBookState } from "@/lib/server/store";
import { tutorSystemForDepth } from "@/lib/server/tutor/prompt";
import { depthGuidance, unitBudget } from "@/lib/shared/courses";
import { earnCardsFromQuizAttempt, shouldEarnCard } from "@/lib/shared/earned-cards";
import type { ChapterQuiz } from "@/lib/shared/quiz";

const tempDirs: string[] = [];

const makeTempDir = async (prefix: string) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
};

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  while (tempDirs.length) {
    const dir = tempDirs.pop()!;
    await rm(dir, { recursive: true, force: true });
  }
});

describe("Lesson creation", () => {
  it("accepts one topic, uses the saved outline for later opens, and refuses arbitrary drafts", async () => {
    const dataDir = await makeTempDir("margo-lesson-api-");
    vi.stubEnv("DATA_DIR", dataDir);
    vi.stubEnv("BOOKS_DIR", "");
    vi.stubEnv("NOTES_DIR", "");
    const send = (body: unknown) => POST(new Request("http://localhost/api/courses/compile", {
      method: "POST", body: JSON.stringify(body),
    }));
    expect((await send({ draft: { name: "Fake", units: [{}] } })).status).toBe(400);
    expect((await send({ goal: " " })).status).toBe(400);
    expect((await send({ goal: "a".repeat(601) })).status).toBe(400);
    expect((await send({ courseId: "missing", index: -1 })).status).toBe(400);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failed = await send({ goal: "Unmatched topic" });
    expect(failed.ok).toBe(false);
    expect((await readCourses(dataDir)).courses).toHaveLength(0);
    log.mockRestore();

    await importResource({
      title: "Attention mechanisms", publishedAt: "2026-01-01",
      markdown: "# Attention mechanisms\n\n## Attention weights\n\n" +
        "Attention scores compare a query with the keys of the tokens in its context. " +
        "Softmax turns these scores into weights that sum to one. The output is the weighted sum of the values. " +
        "The keys determine which positions matter while the values carry the information that can move between positions. " +
        "A causal mask prevents the model from using information from future tokens during training. ".repeat(40),
    }, { dataDir, indexForSearch: false });
    const created = await send({ goal: "Attention mechanisms" });
    expect(created.status).toBe(201);
    const result = await created.json();
    const [course] = (await readCourses(dataDir)).courses;
    expect(course.units).toHaveLength(1);
    expect(result.resourceId).toBe(course.units[0].unitResourceId);
    expect(await (await send({ courseId: course.id, index: 0 })).json()).toEqual(result);
  });
});

describe("Course budgets and earned cards", () => {
  it("computes deterministic word-count budgets and depth guidance", () => {
    const sprint15 = unitBudget("sprint", 15);
    const deep45 = unitBudget("deep", 45);
    expect(sprint15.unitCount).toBe(3);
    expect(deep45.unitCount).toBe(8);
    expect(sprint15.maxWordsPerUnit).toBeLessThan(deep45.maxWordsPerUnit);
    expect(depthGuidance("beginner")).toContain("Beginner");
    expect(depthGuidance("advanced")).toContain("Advanced");
    expect(tutorSystemForDepth("advanced")).toContain("edge cases");
  });

  it("enforces the Earned-Only card creation rule", () => {
    // High-confidence pass -> NEVER creates a card
    expect(shouldEarnCard({ passed: true, confidence: 85 })).toEqual({
      earn: false,
      misconception: false,
      reason: "already-held",
    });
    // Low-confidence pass (< 60%) -> earns a card
    expect(shouldEarnCard({ passed: true, confidence: 45 })).toEqual({
      earn: true,
      misconception: false,
      reason: "low-confidence",
    });
    // Miss with low confidence -> earns a card (not misconception)
    expect(shouldEarnCard({ passed: false, confidence: 30 })).toEqual({
      earn: true,
      misconception: false,
      reason: "miss",
    });
    // High-confidence wrong (>= 70%) -> earns a card flagged misconception
    expect(shouldEarnCard({ passed: false, confidence: 80 })).toEqual({
      earn: true,
      misconception: true,
      reason: "misconception",
    });
    // Explicit manual request -> earns a card
    expect(shouldEarnCard({ passed: true, confidence: 95, manual: true })).toEqual({
      earn: true,
      misconception: false,
      reason: "manual",
    });
  });

  it("earns FSRS cards only for missed, low-confidence, or misconception quiz answers", () => {
    const now = new Date("2026-04-01T10:00:00Z");
    const quiz: ChapterQuiz = {
      chapter: "KV Caching",
      createdAt: now.toISOString(),
      attempts: [],
      questions: [
        {
          id: "q1",
          kind: "recall",
          question: "What does KV caching avoid recomputing?",
          answer: "Past key and value projections.",
          anchor: { kind: "md", heading: "KV Cache", block: 1, start: 0, end: 30 },
          quote: "KV caching avoids recomputing past key and value projections.",
        },
        {
          id: "q2",
          kind: "why",
          question: "Why does paged attention reduce memory waste?",
          answer: "It allocates non-contiguous blocks on demand.",
          anchor: { kind: "md", heading: "PagedAttention", block: 2, start: 0, end: 30 },
          quote: "PagedAttention allocates non-contiguous blocks on demand.",
        },
        {
          id: "q3",
          kind: "recall",
          question: "What grows linearly with sequence length?",
          answer: "The KV cache memory footprint.",
          anchor: { kind: "md", heading: "Memory", block: 3, start: 0, end: 30 },
          quote: "KV cache memory grows linearly with sequence length.",
        },
      ],
    };

    const earned = earnCardsFromQuizAttempt(
      [],
      [quiz],
      "KV Caching",
      [
        { questionId: "q1", correct: true, confidence: 90, thinking: null }, // held -> no card
        { questionId: "q2", correct: true, confidence: 40, thinking: null }, // low confidence -> earn
        { questionId: "q3", correct: false, confidence: 85, thinking: "Thought it was constant" }, // misconception -> earn
      ],
      now,
    );

    expect(earned).toHaveLength(2);
    expect(earned.map((s) => s.cues[0].origin?.questionId)).toEqual(["q2", "q3"]);
    expect(earned[0].cues[0].earnedReason).toBe("low-confidence");
    expect(earned[0].cues[0].misconception).toBeUndefined();
    expect(earned[1].cues[0].earnedReason).toBe("misconception");
    expect(earned[1].cues[0].misconception).toBe(true);
  });
});

describe("Wedge A Slice A3 — Structured draft & Unit-1-first parallel Pareto compiler", () => {
  it("pre-validates URLs, rejects paywalls, compiles Unit 1 with citations, Glances, and Obsidian mirror, then opens later lessons on demand", async () => {
    const dataDir = await makeTempDir("margo-a3-data-");
    const notesDir = await makeTempDir("margo-a3-notes-");

    const validMd2025 = [
      "---",
      'title: "Modern KV Caching Guide"',
      'publishedAt: "2025-11-10"',
      "---",
      "",
      "# Modern KV Caching Guide",
      "",
      "## PagedAttention Mechanics",
      "",
      "PagedAttention partitions the key-value cache into fixed-size blocks so memory is allocated on demand without contiguous pre-allocation. This eliminates internal fragmentation during autoregressive decoding and allows higher batch sizes across concurrent requests. " +
        "Block tables map logical sequence positions to physical GPU memory blocks cleanly during attention computation.",
      "",
      "## Speculative Decoding",
      "",
      "Speculative decoding uses a small draft model to propose multiple tokens in parallel, which the target model verifies in a single forward pass. Because verification is memory-bandwidth bound rather than compute bound, accepted draft tokens accelerate latency without changing the output distribution.",
    ].join("\n");

    const olderMd2022 = [
      "---",
      'title: "Classic Transformer Decoding"',
      'publishedAt: "2022-05-01"',
      "---",
      "",
      "# Classic Transformer Decoding",
      "",
      "## Contiguous Cache Allocation",
      "",
      "Early inference servers pre-allocated contiguous KV cache buffers up to the maximum context length for every request. This simple layout wasted GPU memory when actual generations were much shorter than the configured limit, capping serving throughput under heavy traffic.",
    ].join("\n");

    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("modern-kv")) {
        return new Response(validMd2025, { status: 200, headers: { "content-type": "text/markdown" } });
      }
      if (url.includes("classic-decoding")) {
        return new Response(olderMd2022, { status: 200, headers: { "content-type": "text/markdown" } });
      }
      if (url.includes("paywalled")) {
        return new Response("<html><body><main>Subscribe to continue reading this article.</main></body></html>", {
          status: 200,
          headers: { "content-type": "text/html" },
        });
      }
      return new Response("Not found", { status: 404 });
    };

    const draft = await draftCourseOutline(
      {
        goal: "Master LLM inference KV caching",
        depth: "intermediate",
        horizon: "sprint",
        sittingMinutes: 15,
        urls: [
          "https://docs.example.com/modern-kv.md",
          "https://docs.example.com/classic-decoding.md",
          "https://news.example.com/paywalled",
        ],
      },
      { dataDir, booksDir: null, notesDir, fetchImpl: mockFetch, now: new Date("2026-04-01T10:00:00Z") },
    );

    expect(draft.verifiedSources).toHaveLength(2);
    expect(draft.rejectedSources).toHaveLength(1);
    expect(draft.rejectedSources[0].url).toContain("paywalled");
    expect(draft.units.length).toBeGreaterThanOrEqual(2);
    expect(draft.units[0].predictionPrompt).toBeUndefined();

    const { course, unit1ResourceId } = await createAndCompileCourse(draft, {
      dataDir,
      booksDir: null,
      notesDir,
      now: new Date("2026-04-01T10:05:00Z"),
    });

    expect(unit1ResourceId).toBeTruthy();
    expect(course.units[0].unitResourceId).toBe(unit1ResourceId);
    expect(course.units[0].status).toBe("ready");

    // Only the first lesson is generated.
    const stored = await readCourses(dataDir);
    expect(stored.courses.some((c) => c.id === course.id)).toBe(true);

    // The compiled lesson has its own library entry.
    const unit1Book = course.books.find((b) => b.bookId === unit1ResourceId);
    expect(unit1Book).toBeTruthy();

    // Verify pre-generated Glances JSON exists with core + background entries
    const glancePath = path.join(dataDir, "glances", `${unit1ResourceId}.json`);
    const glanceJson = JSON.parse(await readFile(glancePath, "utf8")) as Record<string, string>;
    expect(Object.values(glanceJson).some((g) => g.startsWith("Kind: core"))).toBe(true);

    const bookState = await readBookState(unit1ResourceId, dataDir);
    expect(bookState.quizzes).toHaveLength(0);
    expect(stored.courses[0].units[1].status).toBe("pending");
    expect(stored.courses[0].units[1].unitResourceId).toBeUndefined();

    // Verify Obsidian mirror was written to NOTES_DIR/Courses/<Course>/01-*.md
    const mirrorFolder = path.join(notesDir, "Courses", course.name);
    const { readdir } = await import("node:fs/promises");
    const mirroredFiles = await readdir(mirrorFolder);
    expect(mirroredFiles.some((f) => f.startsWith("01-") && f.endsWith(".md"))).toBe(true);
    const mirroredText = await readFile(path.join(mirrorFolder, mirroredFiles[0]), "utf8");
    expect(mirroredText).toContain("Generated by Margo, don't edit");
    expect(mirroredText).not.toContain("verified primary sources");
    // Dates alone cannot establish that one source corrects another.
    expect(mirroredText).not.toContain("Updated since 2022");
    expect(mirroredText).not.toContain("Learner depth:");
    expect(mirroredFiles).toHaveLength(1);
    const options = { dataDir, booksDir: null, notesDir };
    const [second, again] = await Promise.all([openLesson(course.id, 1, options), openLesson(course.id, 1, options)]);
    expect(second).toBe(again);
    expect(second).not.toBe(unit1ResourceId);
    expect((await readCourses(dataDir)).courses[0].units[1].unitResourceId).toBe(second);
    await expect(openLesson(course.id, 999, options)).rejects.toThrow("unavailable");

    // Verify readResourcePayload loads citations cleanly for Unit 1
    const unitSlugDir = (await readdir(path.join(dataDir, "resources"))).find((d) => d.includes("unit-01"));
    expect(unitSlugDir).toBeTruthy();
    const loadedUnit = await readResourcePayload(
      unit1ResourceId,
      path.join(dataDir, "resources", unitSlugDir!, "source.md"),
      dataDir,
    );
    expect(loadedUnit.citations.length).toBeGreaterThanOrEqual(1);
    expect(Object.keys(loadedUnit.glances).length).toBeGreaterThanOrEqual(1);
  });
});
