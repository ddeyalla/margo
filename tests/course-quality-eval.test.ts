import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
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
import { makeEpub } from "./fixtures/books";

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
  const artifacts: CompiledUnitArtifact[] = [];
  for (const [i, unit] of course.units.entries()) {
    const id = unit.unitResourceId;
    const state = id ? await readBookState(id, dataDir) : null;
    const absPath = state?.meta?.relPath ? path.join(dataDir, state.meta.relPath) : null;
    const payload = id && absPath ? await readResourcePayload(id, absPath, dataDir) : null;
    const bodyMarkdown = absPath ? await readFile(absPath, "utf8") : "";
    const citations = payload?.citations ?? [];
    const glances = payload?.glances ?? {};
    const quiz = state?.quizzes[0] ?? null;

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
    expect(failedIds).toContain("lesson_structure");
    expect(failedIds).toContain("unit_distinctness");
    expect(failedIds).toContain("clean_lesson_copy");
    expect(failedIds).toContain("useful_glances");
    expect(failedIds).toContain("grounded_unit_quiz");
  });

  it("scores structure independently of chapter length, catches copies and ignores headings in code", () => {
    const id = "a".repeat(40) as BookId;
    const course: Course = {
      id: "changes", name: "Recovery gains", goal: "Explain how to recover a loss.", planId: null,
      level: "beginner", weeklyHours: null, sittingMinutes: 15, timeline: null, books: [], createdAt: "", updatedAt: "",
      units: [{ title: "Changing bases", concepts: ["Base", "Gain"], weeks: null, readings: [], unitResourceId: id, lessonKind: "generated" }],
    };
    const score = (bodyMarkdown: string) => evaluateCompiledCourse(course, [{
      unitIndex: 0, title: course.units[0].title, resourceId: id, bodyMarkdown, citations: [], quiz: null,
      glances: { base: "Kind: core\nThe amount a percentage is applied to.", gain: "Kind: core\nThe increase relative to a starting amount." },
    }]);
    const explain = "A loss reduces the base.\n\nA matching percentage gain then adds a smaller amount.";
    const worked = "A 20% fall takes 100 to 80.\n\nRegaining 20 takes 20 / 80 = 25%. Adding 20% to 80 would stop at 96.";
    const transfer = "How can 50 recover to 100?\n\nThe gain must be 100% because the missing 50 equals the remaining base.";
    const chapter = `## Base\n\n${explain}\n\n## Loss\n\n${worked}\n\n## Recovery\n\n${transfer}`;
    const table = Array.from({ length: 1000 }, (_, i) => `| ${i + 1} | ${100 / (i + 1)}% |`).join("\n");
    expect(score(chapter).score).toBe(100);
    expect(score(chapter + "\n\n| Base | Gain to add one |\n|---|---|\n" + table).score).toBe(100);
    expect(score(chapter.replace(transfer, worked)).failedGates.map((g) => g.id)).toEqual(["distinct_sections"]);
    expect(score("~~~md\n" + chapter + "\n~~~").failedGates.map((g) => g.id)).toContain("lesson_structure");
    expect(evaluateCompiledCourse(course, []).passedAllGates).toBe(false);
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
    const mismatched = { ...artifacts[0], bodyMarkdown: artifacts[0].bodyMarkdown.replace("#cite-1", "#cite-999") };
    expect(evaluateCompiledCourse(course, [mismatched]).failedGates.map((g) => g.id)).toEqual(["real_source_grounding"]);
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

  it("keeps consecutive chapters and later paragraphs of a long book in the assigned lessons", async () => {
    const dataDir = await makeTempDir("margo-book-course-");
    const booksDir = await makeTempDir("margo-book-shelf-");
    const options = { dataDir, booksDir, notesDir: null, synthesizeProvider: null };
    const chapters = Array.from({ length: 30 }, (_, i) => ({
      title: `Watershed ${i + 1}`,
      paragraphs: Array.from({ length: 30 }, (_, j) =>
        `At station ${i + 1} on day ${j + 1}, the channel carried sediment downstream. The discharge increased after sustained rainfall over the upper basin, flooding the adjacent meadow.`),
    }));
    await writeFile(path.join(booksDir, "Hydrology.epub"), makeEpub(chapters));
    const draft = await draftCourseOutline({
      goal: "Hydrology", depth: "intermediate", horizon: "focused", sittingMinutes: 30,
    }, options);
    const { course } = await createAndCompileCourse(draft, options);
    expect(course.units).toHaveLength(5);
    await openLesson(course.id, 4, options);
    const [saved] = (await readCourses(dataDir)).courses;
    const lessons = await loadUnitArtifacts(saved, dataDir);
    expect(saved.units[4].lessonKind).toBe("reading");
    expect(lessons[0].bodyMarkdown).toContain("station 1 on day 25");
    expect(lessons[0].bodyMarkdown).toContain("station 6 on day 25");
    expect(lessons[0].bodyMarkdown).not.toContain("station 7 on day");
    expect(lessons[4].bodyMarkdown).toContain("station 30 on day 25");
    expect(lessons[4].citations).toHaveLength(6);
  });

  it("Benchmark 3: writes one chapter at a time and repairs only the example the reviewer flagged", async () => {
    const dataDir = await makeTempDir("margo-eval-ai-");
    const units = [
      {
        title: "Tuple visibility and snapshots", concepts: ["Snapshot", "Row version"],
        objectives: ["Predict which row version a reader sees after a concurrent commit."],
        prerequisites: [], misconception: "An update immediately replaces the value for every reader.",
        mastery: "Trace two SELECT statements across a commit and explain both results.",
      },
      {
        title: "Reclaiming obsolete tuples", concepts: ["Dead tuple", "Vacuum"],
        objectives: ["Determine which obsolete tuples are safe to reclaim."],
        prerequisites: ["Identify row versions visible to a snapshot."],
        misconception: "An updated tuple can always be removed at once.",
        mastery: "Identify the snapshot delaying vacuum and the event that releases it.",
      },
    ];
    const examples = [
      {
        caseStudy: "A writer changes an invoice from 10 to 12 during a READ COMMITTED scan.",
        headings: ["Statement snapshots", "A price changes", "Another sale"],
        bodies: [
          "A snapshot fixes what a statement can see when it begins. Each row version identifies the transaction that produced it.\n\nA concurrent update can leave two versions on disk. A normal read uses the snapshot to identify which one was committed in time.",
          "The invoice had a committed price of 10. While the scan runs, a writer commits a price of 12.\n\nThe scan still returns 10. Choosing 12 would make one statement mix two points in time. A second READ COMMITTED query after the commit sees 12.",
          "A stock count starts at 30. A sale commits a count of 28 between two READ COMMITTED queries. What are the results?\n\nThe first reads 30 and the second reads 28. Each statement takes its own snapshot, and only the second includes the sale.",
        ],
        terms: ["snapshot", "invoice", "stock count"],
        definitions: ["Visibility information used by a read.", "A record of the amount owed.", "The number of items in inventory."],
      },
      {
        caseStudy: "A reporting transaction keeps an old version visible to its snapshot.",
        headings: ["Storage after updates", "A report pins a version", "Two open reports"],
        bodies: [
          "An update leaves an older tuple behind. Vacuum can reclaim its space only once the version can no longer be visible to any active snapshot.\n\nThis delay preserves consistent reads. A dead tuple can eventually provide room for future inserts.",
          "A report keeps a snapshot while a later transaction updates a customer address and commits. The report can still need the old address.\n\nRemoving that version immediately would break the report. Once the report ends, a later vacuum may reclaim the space if no other visibility horizon holds it back.",
          "Two reports keep snapshots that predate a deletion. One finishes. Can vacuum remove the deleted version yet?\n\nNo. The second report can still read it. Even if the first finished hours ago, that second snapshot can hold back cleanup.",
        ],
        terms: ["vacuum", "report", "deletion"],
        definitions: ["A process that makes obsolete tuple space reusable.", "A query that summarizes stored records.", "Removing a row from future query results."],
      },
    ];
    const writes: number[][] = [[], []];
    let reviews = 0;
    const provider: Provider = {
      id: "claude", label: "Mock", probe: async () => ({ status: "ready", detail: null, version: null }),
      async *run({ messages }) {
        const [task, request] = messages[0].content.split("\n");
        if (task === "COURSE_OUTLINE_TASK") {
          yield { type: "text", delta: JSON.stringify({ name: "PostgreSQL versioning", depth: "beginner", units }) };
          return;
        }
        const { lessonIndex, sectionIndex, feedback } = JSON.parse(request);
        const lesson = examples[lessonIndex];
        if (task === "LESSON_PLAN_TASK") {
          yield { type: "text", delta: JSON.stringify({
            caseStudy: lesson.caseStudy,
            sections: lesson.headings.map((heading, i) => ({
              heading, purpose: ["Explain the mechanism", "Solve the case and diagnose a mistake", "Try a new case"][i],
              role: ["explain", "worked", "transfer"][i],
            })),
          }) };
        } else if (task === "LESSON_SECTION_TASK") {
          writes[lessonIndex].push(sectionIndex);
          const incorrect = lessonIndex === 0 && sectionIndex === 1 && !feedback;
          yield { type: "text", delta: JSON.stringify({
            body: incorrect
              ? "An invoice changes from 10 to 12 during the scan.\n\nThe reader sees 12 because the update has just committed."
              : lesson.bodies[sectionIndex],
            glances: [{ term: lesson.terms[sectionIndex], meaning: lesson.definitions[sectionIndex], kind: "core" }],
          }) };
        } else if (task === "LESSON_REVIEW_TASK") {
          reviews++;
          const repairs = request.includes("The reader sees 12")
            ? [{ index: 1, feedback: "Explain why the original statement snapshot still sees the invoice price of 10." }]
            : [];
          yield { type: "text", delta: JSON.stringify({ repairs }) };
        } else {
          throw new Error("Unexpected teaching task " + task);
        }
      },
    };
    const options = { dataDir, booksDir: null, notesDir: null, synthesizeProvider: provider };
    const draft = await draftCourseOutline({
      goal: "PostgreSQL MVCC and vacuum internals", depth: "beginner", horizon: "sprint", sittingMinutes: 15,
    }, options);
    const { course } = await createAndCompileCourse(draft, options);
    expect(course.units[0].lessonKind).toBe("generated");
    expect(course.units[1].unitResourceId).toBeUndefined();
    expect(writes[0].sort()).toEqual([0, 1, 1, 2]);
    expect(writes[1]).toEqual([]);
    expect(reviews).toBe(2);

    await openLesson(course.id, 1, options);
    const [complete] = (await readCourses(dataDir)).courses;
    const artifacts = await loadUnitArtifacts(complete, dataDir);
    expect(artifacts[0].bodyMarkdown).not.toContain("The reader sees 12");
    expect(artifacts[0].bodyMarkdown).toContain("The scan still returns 10");
    expect(artifacts[1].bodyMarkdown).toContain("The second report can still read it");
    expect(writes[1].sort()).toEqual([0, 1, 2]);
    expect(reviews).toBe(3);
    const report = evaluateCompiledCourse(complete, artifacts);
    expect(report.failedGates).toEqual([]);
    expect(report.score).toBe(100);
  });
});
