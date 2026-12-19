import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createAndCompileCourse, draftCourseOutline, openLesson } from "@/lib/server/course-compiler";
import { readCourses } from "@/lib/server/courses/store";
import { readResourcePayload } from "@/lib/server/resources";
import { importResource } from "@/lib/server/scrape";
import { readBookState } from "@/lib/server/store";
import type { Provider } from "@/lib/server/tutor/types";
import { evaluateCompiledCourse, type CompiledUnitArtifact } from "@/lib/shared/course-eval";
import type { Course } from "@/lib/shared/courses";
import type { BookId } from "@/lib/shared/types";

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

const loadUnitArtifacts = async (course: Course, dataDir: string): Promise<CompiledUnitArtifact[]> => {
  const resRoot = path.join(dataDir, "resources");
  const slugs = await readdir(resRoot).catch(() => []);
  const artifacts: CompiledUnitArtifact[] = [];

  for (let i = 0; i < course.units.length; i++) {
    const unit = course.units[i];
    const id = unit.unitResourceId;
    let bodyMarkdown = "";
    let citations: CompiledUnitArtifact["citations"] = [];
    let glances: Record<string, string> = {};
    let quiz = null;

    if (id) {
      const bookEntry = course.books.find((b) => b.bookId === id);
      const state = await readBookState(id, dataDir).catch(() => null);
      quiz = state?.quizzes[0] ?? null;

      // Locate the source.md for this unit
      for (const slug of slugs) {
        const absPath = path.join(resRoot, slug, "source.md");
        const payload = await readResourcePayload(id, absPath, dataDir).catch(() => null);
        if (payload && (payload.parsed.meta.title === bookEntry?.title || slug.includes(`unit-${String(i + 1).padStart(2, "0")}`))) {
          bodyMarkdown = await readFile(absPath, "utf8");
          citations = payload.citations;
          glances = payload.glances;
          break;
        }
      }
    }

    artifacts.push({
      unitIndex: i,
      title: unit.title,
      resourceId: id,
      bodyMarkdown,
      citations,
      glances,
      quiz,
    });
  }
  return artifacts;
};

describe("Course Quality Evaluator — Negative control & benchmark suite", () => {
  it("fails the exact broken courses produced before the fix (negative control)", () => {
    const brokenCourse: Course = {
      id: "broken-1",
      planId: null,
      name: "Https://huggingface.co/spaces/joelniklaus/harness-optimization",
      goal: "https://huggingface.co/spaces/joelniklaus/harness-optimization",
      level: "beginner",
      depth: "beginner",
      horizon: "sprint",
      sittingMinutes: 45,
      weeklyHours: 3.8,
      timeline: "2-4 hours",
      books: [],
      units: [
        {
          title: "Https://huggingface.co/spaces/joelniklaus/harness-optimization: Core Mental Model & Problem",
          concepts: ["Core mechanism", "Key trade-off", "Failure mode"],
          weeks: 0.5,
          readings: [],
          unitResourceId: "654754bb57e7f00ae15dcd6e16320d5f493851db" as BookId,
          predictionPrompt: 'Before reading, what problem do you think "Https://huggingface.co/spaces/joelniklaus/harness-optimization: Core Mental Model & Problem" is trying to solve?',
        },
        {
          title: "Https://huggingface.co/spaces/joelniklaus/harness-optimization: Architecture & Key Mechanics",
          concepts: ["Data flow", "Design constraints", "Edge cases"],
          weeks: 0.5,
          readings: [],
          unitResourceId: "654754bb57e7f00ae15dcd6e16320d5f493851db" as BookId,
          predictionPrompt: 'Before reading, what problem do you think "Https://huggingface.co/spaces/joelniklaus/harness-optimization: Architecture & Key Mechanics" is trying to solve?',
        },
      ],
      createdAt: "2026-12-11T00:00:00Z",
      updatedAt: "2026-12-11T00:00:00Z",
    };

    const brokenBody = [
      "# Unit 1: Https://huggingface.co/spaces/joelniklaus/harness-optimization",
      "## Core Concepts",
      "This Unit focuses on Core mechanism, Key trade-off, Failure mode. Read each concept carefully.",
      "## Key Takeaways",
      "- **Core mechanism:** Core concept required before moving to the next Unit.",
    ].join("\n\n");

    const report = evaluateCompiledCourse(brokenCourse, [
      {
        unitIndex: 0,
        title: brokenCourse.units[0].title,
        resourceId: brokenCourse.units[0].unitResourceId,
        bodyMarkdown: "> Learner depth: Advanced.\n" + brokenBody,
        citations: [],
        glances: { "core mechanism": "Kind: core\nCore concept in ... tested in the end-of-unit check." },
        quiz: { chapter: "Broken", questions: [], attempts: [], createdAt: "" },
      },
      {
        unitIndex: 1,
        title: brokenCourse.units[1].title,
        resourceId: brokenCourse.units[1].unitResourceId,
        bodyMarkdown: brokenBody,
        citations: [],
        glances: {},
        quiz: null,
      },
    ]);

    expect(report.passedAllGates).toBe(false);
    const failedIds = report.failedGates.map((g) => g.id);
    expect(failedIds).toContain("unique_unit_ids");
    expect(failedIds).toContain("clean_course_title");
    expect(failedIds).toContain("no_boilerplate_slop");
    expect(failedIds).toContain("substantive_word_floor");
    expect(failedIds).toContain("unit_distinctness");
    expect(failedIds).toContain("clean_lesson_copy");
    expect(failedIds).toContain("useful_glances");
    expect(failedIds).toContain("grounded_unit_quiz");
  });

  it("Benchmark 1: URL pasted directly into Goal box (HuggingFace Space) scrapes raw README and keeps a short article together", async () => {
    const dataDir = await makeTempDir("margo-eval-hf-");
    const hfReadme = [
      "---",
      'title: "Harness Optimization for Coding Agents"',
      'publishedAt: "2026-02-14"',
      "---",
      "",
      "# Harness Optimization for Coding Agents",
      "",
      "## Why Agent Harnesses Matter More Than Raw Model Swaps",
      "",
      "Coding agent benchmarks often attribute score jumps to base model releases, yet controlled ablations show that harness engineering frequently accounts for 10 to 25 percentage points of pass rate variance on SWE-bench tasks. The harness controls context compaction, tool schemas, edit formats, retry budgets, and test-runner feedback loops. When an agent loses track of modified files or receives truncated stack traces, even frontier models loop endlessly on the same syntax error. Optimizing the harness starts by instrumenting every failure trace and classifying whether the failure came from retrieval, edit application, verification latency, or context overflow. Teams that treat the harness as a measurable engineering system improve solve rates faster and at lower token cost than teams waiting for the next model checkpoint.",
      "",
      "## Tool Design, Edit Formats, and Verification Loops",
      "",
      "A clean edit tool dramatically lowers malformed patch rates compared to raw unified diffs. Search-and-replace blocks with exact surrounding context fail loudly instead of silently corrupting lines, allowing the agent to re-read the target file and recover in one turn. Pairing edits with fast targeted test execution turns open-loop generation into closed-loop control. Rather than running an entire 20-minute CI suite after every edit, the harness should expose a single-file test runner and surface only the failing assertion plus ten lines of stack context. Structured error parsing keeps the context window clean and prevents noisy build logs from crowding out the original task specification.",
      "",
      "## Context Compaction and Multi-Turn Failure Recovery",
      "",
      "Long-horizon tasks degrade when stale tool outputs accumulate in the prompt. Effective harnesses compact resolved file reads and old terminal logs into structured state summaries while preserving exact file paths, symbol names, and open failing assertions. When an agent repeats the same failed command twice, a loop detector should interrupt and inject a reflection prompt asking for a different hypothesis. Finally, evaluation harnesses must isolate workspaces per run, pin tool versions, and track both pass@1 and median token spend so every harness change is verified against a paired baseline rather than anecdotal cherry-picks.",
    ].join("\n");

    const mockFetch: typeof fetch = async (input) => {
      const url = typeof input === "string" ? input : input.toString();
      if (url.includes("huggingface.co/spaces/joelniklaus/harness-optimization/raw/main/README.md")) {
        return new Response(hfReadme, { status: 200, headers: { "content-type": "text/markdown" } });
      }
      return new Response("<html><body><div id='root'></div></body></html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      });
    };

    const draft = await draftCourseOutline(
      {
        goal: "https://huggingface.co/spaces/joelniklaus/harness-optimization",
        depth: "beginner",
        horizon: "sprint",
        sittingMinutes: 15,
      },
      { dataDir, booksDir: null, notesDir: null, fetchImpl: mockFetch, now: new Date("2026-04-01T10:00:00Z") },
    );

    const { course } = await createAndCompileCourse(draft, {
      dataDir,
      booksDir: null,
      notesDir: null,
      now: new Date("2026-04-01T10:05:00Z"),
    });

    expect(course.units).toHaveLength(1);
    const artifacts = await loadUnitArtifacts(course, dataDir);
    const report = evaluateCompiledCourse(course, artifacts, { requireSources: true });
    expect(report.failedGates, JSON.stringify(report.failedGates, null, 2)).toEqual([]);
    expect(report.passedAllGates).toBe(true);
    expect(report.score).toBe(100);
  });

  it("Benchmark 2: Topic with multi-section local resources skips copyright/frontmatter without padding a short article", async () => {
    const dataDir = await makeTempDir("margo-eval-llm-");

    await importResource(
      {
        title: "Practical LLM Evaluation for Production Systems",
        publishedAt: "2026-01-20",
        markdown: [
          "# Practical LLM Evaluation for Production Systems",
          "",
          "## Copyright",
          "",
          "Copyright 2026 Example Press. All rights reserved. ISBN 978-0-00-000000-0. No part of this book may be reproduced without permission.",
          "",
          "## Building Outcome-Based Evaluation Suites",
          "",
          "Production LLM applications fail silently when teams rely only on vibe checks or generic academic leaderboards. Outcome-based evaluation measures whether the system completed the user's actual job under real constraints: valid schema outputs, grounded citations, latency budgets, and zero unauthorized tool calls. Start by collecting 50 to 100 real production traces, including edge cases and user corrections, and turn each incident into a deterministic regression case. Separate hard safety gates from averaged quality scores so a polished explanation can never mask a missing artifact or hallucinated metric.",
          "",
          "## Calibrating LLM-as-a-Judge Against Human Labels",
          "",
          "When deterministic assertions cannot capture nuance such as tone or reasoning completeness, calibrated LLM judges bridge the gap. Never trust an uncalibrated judge prompt: score a held-out sample of 30 to 50 outputs with human domain experts first, then measure agreement using Cohen's kappa or precision/recall on failure slices. Binary pass/fail rubrics with concrete anchor examples outperform vague 1-to-5 Likert scales because judges drift less across model updates. Always blind the judge to model identity and swap pair order to neutralize position bias.",
          "",
          "## Online Monitoring, Drift Detection, and Regression Loops",
          "",
          "Offline evals only test what you already thought to measure. Production traffic shifts continuously as users discover new workflows or upstream model providers ship silent weight updates. Sample live traces daily, track refusal rates, tool-error rates, and user thumbs-down clusters, and route new failure modes back into your golden dataset every week. Pair every prompt or retrieval change with a controlled A/B comparison on the same frozen eval slice before shipping to 100 percent of users. Keep rollback triggers automated so any spike in citation errors or schema failures halts a canary rollout within minutes.",
        ].join("\n"),
      },
      { dataDir, indexForSearch: false },
    );

    const draft = await draftCourseOutline(
      {
        goal: "llm evaluation",
        depth: "intermediate",
        horizon: "sprint",
        sittingMinutes: 15,
      },
      { dataDir, booksDir: null, notesDir: null, now: new Date("2026-04-01T10:00:00Z") },
    );

    const { course } = await createAndCompileCourse(draft, {
      dataDir,
      booksDir: null,
      notesDir: null,
      now: new Date("2026-04-01T10:05:00Z"),
    });

    expect(course.units).toHaveLength(1);
    const artifacts = await loadUnitArtifacts(course, dataDir);
    const report = evaluateCompiledCourse(course, artifacts, { requireSources: true });
    expect(report.failedGates, JSON.stringify(report.failedGates, null, 2)).toEqual([]);
    expect(report.passedAllGates).toBe(true);
    expect(report.score).toBe(100);
  });

  it("Benchmark 3: Zero-source topic synthesized via AI provider produces rich, distinct, depth-calibrated units", async () => {
    const dataDir = await makeTempDir("margo-eval-ai-");

    const mockProvider: Provider = {
      id: "claude",
      label: "Mock Claude",
      probe: async () => ({ status: "ready", detail: "Mock", version: "1.0" }),
      async *run({ request, messages }: { system: string; messages: { role: string; content: string }[]; sessionId: string | null; model: string | null; request?: string }) {
        const prompt = request ?? messages[0]?.content ?? "";
        if (prompt.includes("COURSE_OUTLINE_TASK")) {
          yield {
            type: "text",
            delta: JSON.stringify({
              name: "PostgreSQL MVCC and Vacuum Internals",
              units: [
                {
                  title: "Tuple Visibility, Transaction IDs, and Snapshots",
                  concepts: ["xmin and xmax", "Snapshot isolation", "Tuple header"],
                  predictionPrompt: "When two transactions read the same row while one updates it, how does PostgreSQL avoid blocking readers?",
                  predictionAnswerHint: "Answered in Section 1: Tuple Headers and Snapshot Rules.",
                },
                {
                  title: "Dead Tuples, Autovacuum, and Transaction ID Wraparound",
                  concepts: ["Dead tuples", "Autovacuum worker", "Transaction ID wraparound"],
                  predictionPrompt: "What happens to table size and query speed if UPDATE-heavy tables are never vacuumed?",
                  predictionAnswerHint: "Answered in Section 1: Why Dead Tuples Accumulate.",
                },
              ],
            }),
          };
          return;
        }

        const isUnit2 = prompt.includes("Dead Tuples, Autovacuum");
        const unitJson = isUnit2
          ? {
              sections: [
                {
                  heading: "Why Dead Tuples Accumulate",
                  body: "Because PostgreSQL implements Multi-Version Concurrency Control by writing a new tuple version on every UPDATE rather than overwriting bytes in place, old row versions remain on heap pages until no active snapshot can possibly see them. Once every transaction older than a tuple's xmax has finished, that old version becomes a dead tuple. Without cleanup, sequential scans and index lookups must traverse bloated pages filled with obsolete versions, inflating disk I/O and evicting hot data from shared buffers. Autovacuum workers run in the background to scan visibility maps, reclaim dead space into the free space map, and update planner statistics so query plans stay accurate under write-heavy workloads.",
                },
                {
                  heading: "Freezing and Transaction ID Wraparound",
                  body: "PostgreSQL assigns every write transaction a 32-bit transaction identifier (XID), which wraps around after roughly two billion transactions. If an old committed row is never marked as frozen, wraparound would make its xmin appear to be in the future, causing the row to vanish from queries. Vacuum prevents this catastrophic data loss by freezing tuples older than vacuum_freeze_min_age and advancing the table's relfrozenxid horizon. Monitoring age(relfrozenxid) and tuning autovacuum_vacuum_cost_limit on high-churn tables prevents emergency anti-wraparound vacuums from saturating disk bandwidth during peak traffic.",
                },
              ],
              takeaways: [
                "UPDATE creates a new tuple version; old versions become dead tuples once no open snapshot needs them.",
                "Autovacuum reclaims dead tuple space into the free space map and updates planner statistics.",
                "Freezing advances relfrozenxid to prevent 32-bit transaction ID wraparound.",
              ],
              glances: [
                { term: "Dead tuples", kind: "core", meaning: "Obsolete row versions left by UPDATE or DELETE that are no longer visible to any active transaction snapshot." },
                { term: "Autovacuum worker", kind: "core", meaning: "Background PostgreSQL process that reclaims dead tuple space and freezes old transaction IDs." },
                { term: "Transaction ID wraparound", kind: "core", meaning: "The 32-bit XID overflow hazard where unfrozen past rows would appear to lie in the future." },
              ],
              quiz: [
                { kind: "recall", question: "Where does VACUUM record reclaimed heap space for future inserts?", answer: "VACUUM marks dead tuple space reusable in the table's Free Space Map (FSM).", quote: "reclaim dead space into the free space map" },
                { kind: "why", question: "Why must VACUUM freeze old tuples before 2 billion transactions elapse?", answer: "Because 32-bit transaction IDs wrap around, and unfrozen rows would appear to be in the future and disappear from snapshots.", quote: "wraparound would make its xmin appear to be in the future" },
                { kind: "recall", question: "Which system column tracks how close a table is to anti-wraparound freezing?", answer: "age(relfrozenxid) measures the age of the oldest unfrozen transaction ID in a table.", quote: "Monitoring age(relfrozenxid)" },
              ],
            }
          : {
              sections: [
                {
                  heading: "Tuple Headers and Snapshot Rules",
                  body: "PostgreSQL avoids read-write locks by keeping multiple physical versions of a row inside heap pages. Every tuple header stores two critical metadata fields: xmin, the transaction ID that inserted the version, and xmax, the transaction ID that deleted or superseded it via an UPDATE. When a query begins under READ COMMITTED or a transaction begins under REPEATABLE READ, PostgreSQL captures a lightweight snapshot listing the lowest active XID, the next unassigned XID, and the array of currently in-progress transaction IDs. For each tuple encountered on a page, visibility rules compare xmin and xmax against the snapshot and the commit log (CLOG) so readers always see a consistent point-in-time view without waiting on writers.",
                },
                {
                  heading: "Trade-Offs Between Readers, Writers, and Write Amplification",
                  body: "Non-blocking reads come at a real storage and indexing cost. Updating even a single non-indexed column writes a brand new tuple version, and unless Heap-Only Tuples (HOT) apply because no indexed column changed and free space exists on the same 8 KB page, every secondary index on the table must receive a new pointer to the updated tuple. This write amplification explains why fillfactor tuning and keeping secondary indexes lean matter so much on OLTP tables. Understanding snapshot visibility also clarifies why long-running idle-in-transaction sessions pin the global xmin horizon and block vacuum from reclaiming dead tuples across the entire database.",
                },
              ],
              takeaways: [
                "Each tuple header stores xmin and xmax so readers evaluate visibility against their snapshot without locking writers.",
                "Heap-Only Tuples (HOT) avoid secondary index updates when no indexed column changes and page space is available.",
                "Long-running idle-in-transaction sessions hold back the global xmin horizon and stall cleanup.",
              ],
              glances: [
                { term: "xmin and xmax", kind: "core", meaning: "Tuple header fields recording the transaction IDs that created and expired a specific row version." },
                { term: "Snapshot isolation", kind: "core", meaning: "Concurrency guarantee where each query or transaction reads a consistent point-in-time set of committed tuples." },
                { term: "Heap-Only Tuples", kind: "background", meaning: "Optimization that chains an updated tuple on the same heap page without adding new secondary index entries." },
              ],
              quiz: [
                { kind: "recall", question: "Which two tuple header fields determine row version visibility?", answer: "xmin (creating transaction ID) and xmax (deleting or updating transaction ID).", quote: "Every tuple header stores two critical metadata fields: xmin, the transaction ID that inserted the version, and xmax" },
                { kind: "why", question: "Why do long-running idle-in-transaction sessions degrade database health?", answer: "They pin the global xmin horizon, preventing vacuum from reclaiming dead tuples created after the session started.", quote: "long-running idle-in-transaction sessions pin the global xmin horizon" },
                { kind: "recall", question: "When can PostgreSQL use a Heap-Only Tuple (HOT) update?", answer: "When no indexed column changes and the same 8 KB heap page has free space for the new tuple.", quote: "no indexed column changed and free space exists on the same 8 KB page" },
              ],
            };
        yield { type: "text", delta: JSON.stringify(unitJson) };
      },
    };

    const draft = await draftCourseOutline(
      {
        goal: "PostgreSQL MVCC and vacuum internals",
        depth: "beginner",
        horizon: "sprint",
        sittingMinutes: 15,
      },
      { dataDir, booksDir: null, notesDir: null, synthesizeProvider: mockProvider, now: new Date("2026-04-01T10:00:00Z") },
    );

    const { course } = await createAndCompileCourse(draft, {
      dataDir,
      booksDir: null,
      notesDir: null,
      synthesizeProvider: mockProvider,
      now: new Date("2026-04-01T10:05:00Z"),
    });

    expect(course.units[1].unitResourceId).toBeUndefined();
    for (let i = 1; i < course.units.length; i++) {
      await openLesson(course.id, i, { dataDir, booksDir: null, notesDir: null, synthesizeProvider: mockProvider });
    }
    const [complete] = (await readCourses(dataDir)).courses;
    const artifacts = await loadUnitArtifacts(complete, dataDir);
    const report = evaluateCompiledCourse(complete, artifacts, { requireSources: false });
    expect(report.failedGates, JSON.stringify(report.failedGates, null, 2)).toEqual([]);
    expect(report.passedAllGates).toBe(true);
    expect(report.score).toBe(100);
  });
});
