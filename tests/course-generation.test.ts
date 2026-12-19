import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createAndCompileCourse, draftCourseOutline } from "@/lib/server/course-compiler";
import { readCourses } from "@/lib/server/courses/store";
import type { Provider } from "@/lib/server/tutor/types";
import type { LessonPreviewEvent } from "@/lib/shared/lesson-build";

let dataDir: string;
beforeEach(async () => { dataDir = await mkdtemp(path.join(tmpdir(), "margo-retry-")); });
afterEach(async () => { await rm(dataDir, { recursive: true, force: true }); });

const input = { goal: "How does a change of base affect a percentage?", depth: "beginner", horizon: "focused", sittingMinutes: 30 } as const;
const outline = {
  name: "Percentage change", depth: "beginner",
  units: [{ title: "A changing base", concepts: ["Base"], objectives: ["Calculate the increase"],
    prerequisites: [], misconception: "The base is fixed.", mastery: "Undo a loss using the new base." }],
};
const plan = {
  caseStudy: "An item loses half its value.",
  sections: ["explain", "worked", "transfer"].map((role) => ({ role, heading: role, purpose: role + " the change" })),
};

function setup(opening?: unknown, acceptedWrite = 4) {
  const calls: string[] = [];
  const writes = [0, 0, 0];
  const feedback: string[] = [];
  const tutor: Provider = {
    id: "codex", label: "Test", probe: async () => ({ status: "ready", version: null, detail: null }),
    async *run({ messages }) {
      const [task, json] = messages[0].content.split("\n");
      calls.push(task);
      let reply: unknown;
      if (task === "COURSE_OUTLINE_TASK") reply = outline;
      else if (task === "LESSON_PLAN_TASK") reply = { ...plan, opening };
      else if (task === "LESSON_SECTION_TASK") {
        const { sectionIndex, feedback: note } = JSON.parse(json);
        writes[sectionIndex]++;
        if (note) feedback.push(note);
        reply = { body: `Section ${sectionIndex} draft ${writes[sectionIndex]}.\n\nThe smaller base changes the gain required.`, glances: [] };
      } else if (task === "LESSON_REVIEW_TASK") {
        reply = { repairs: writes[1] < acceptedWrite ? [{ index: 1, feedback: "Check base " + writes[1] }] : [] };
      } else throw new Error("Unexpected request");
      yield { type: "text", delta: JSON.stringify(reply) };
    },
  };
  const options = { dataDir, booksDir: null, notesDir: null, synthesizeProvider: tutor };
  const run = async (onPreview?: (event: LessonPreviewEvent) => void) =>
    createAndCompileCourse(await draftCourseOutline(input, options), { ...options, onPreview });
  return { calls, writes, feedback, tutor, run };
}

describe("Resumable lesson publication", () => {
  it("previews a validated opening before writers finish and reviews it with the other sections", async () => {
    const opening = { body: "An item loses half its value.\n\nThe original price is twice what remains.", glances: [] };
    const { run, tutor, writes } = setup(opening);
    const preview: LessonPreviewEvent[] = [];
    const original = tutor.run;
    const pending = Promise.withResolvers<void>();
    const later = Promise.withResolvers<void>();
    let reviewed = false;
    tutor.run = async function* (turn, signal) {
      const [task, json] = turn.messages[0].content.split("\n");
      if (task === "LESSON_SECTION_TASK" && JSON.parse(json).sectionIndex === 1) await pending.promise;
      if (task === "LESSON_REVIEW_TASK") {
        const request = JSON.parse(json);
        expect(request.plan).toEqual(plan);
        expect(request.sections[0]).toEqual(opening);
        reviewed = true;
        yield { type: "text", delta: '{"repairs":[]}' };
        return;
      }
      yield* original(turn, signal);
    };
    const done = run((event) => {
      preview.push(event);
      if ("section" in event && event.section.index === 2) later.resolve();
    });
    await later.promise;
    try {
      expect(preview).toEqual([
        { outline: { course: outline.name, lessons: ["A changing base"], index: 0, objectives: ["Calculate the increase"] } },
        { headings: ["explain", "worked", "transfer"] },
        { section: { index: 0, body: opening.body } },
        { section: { index: 2, body: expect.stringContaining("Section 2") } },
      ]);
      expect(reviewed).toBe(false);
      expect((await readCourses(dataDir)).courses).toEqual([]);
      expect(await readdir(dataDir)).not.toContain("resources");
    } finally {
      pending.resolve();
    }
    const result = await done;
    expect(reviewed).toBe(true);
    expect(writes).toEqual([0, 1, 1]);
    expect(result.course.units[0].status).toBe("ready");
  });

  it("falls back to a normal writer when the planning call returns a malformed opening", async () => {
    const { run, writes } = setup({ body: "Just a stub.", glances: [] });
    const events: LessonPreviewEvent[] = [];
    await expect(run((event) => events.push(event))).rejects.toThrow("Could not pass");
    expect(writes[0]).toBe(1);
    expect(events).toContainEqual({ section: { index: 0, body: expect.stringContaining("Section 0 draft 1") } });
    expect(JSON.stringify(events)).not.toContain("Just a stub.");
  });

  it("finishes one remaining correction automatically and checks it before publishing", async () => {
    const { run, writes, calls } = setup(undefined, 3);
    const { course } = await run();
    expect(course.units[0].status).toBe("ready");
    expect(writes).toEqual([1, 3, 1]);
    expect(calls.filter((s) => s === "LESSON_REVIEW_TASK")).toHaveLength(3);
  });

  it("keeps a rejected first lesson private and resumes with the outstanding correction before review", async () => {
    const { run, calls, writes, feedback } = setup();
    const preview: LessonPreviewEvent[] = [];
    await expect(run((event) => preview.push(event))).rejects.toThrow("Could not pass");
    expect(preview.slice(-3)).toEqual([
      { revising: [1] },
      { section: { index: 1, body: expect.stringContaining("draft 3") } },
      { revising: [1] },
    ]);
    expect(writes).toEqual([1, 3, 1]);
    expect((await readCourses(dataDir)).courses).toEqual([]);
    expect(await readdir(dataDir)).not.toContain("resources");
    const replay: LessonPreviewEvent[] = [];
    const { course } = await run((event) => replay.push(event));
    expect(replay.slice(2)).toEqual([
      { revising: [1] },
      { section: { index: 0, body: expect.stringContaining("draft 1") } },
      { section: { index: 2, body: expect.stringContaining("draft 1") } },
      { section: { index: 1, body: expect.stringContaining("draft 4") } },
    ]);
    expect(course.units[0].lessonKind).toBe("generated");
    expect(writes).toEqual([1, 4, 1]);
    expect(feedback).toEqual(["Check base 1", "Check base 2", "Check base 3"]);
    expect(calls.filter((s) => s === "COURSE_OUTLINE_TASK")).toHaveLength(1);
    expect(calls.filter((s) => s === "LESSON_PLAN_TASK")).toHaveLength(1);
    expect(calls.filter((s) => s === "LESSON_REVIEW_TASK")).toHaveLength(4);
    expect(await readdir(path.join(dataDir, "course-drafts"))).toEqual([]);
  });

  it("drains an aborted sibling and leaves completed sections resumable", async () => {
    const { run, tutor, writes } = setup();
    const original = tutor.run;
    let drained = false;
    const { promise, resolve } = Promise.withResolvers<void>();
    tutor.run = async function* (turn, signal) {
      const [task, json] = turn.messages[0].content.split("\n");
      if (task === "LESSON_SECTION_TASK") {
        const { sectionIndex } = JSON.parse(json);
        if (sectionIndex === 1) {
          await promise;
          yield { type: "error", message: "Tutor unavailable" };
          return;
        }
        if (sectionIndex === 2) {
          await new Promise<void>((done) => signal.addEventListener("abort", () => done(), { once: true }));
          await new Promise((done) => setTimeout(done, 5));
          drained = true;
          return;
        }
      }
      yield* original(turn, signal);
      if (task === "LESSON_SECTION_TASK") setImmediate(resolve);
    };
    await expect(run()).rejects.toThrow("Tutor unavailable");
    expect(drained).toBe(true);
    expect((await readCourses(dataDir)).courses).toEqual([]);
    tutor.run = original;
    await expect(run()).rejects.toThrow("Could not pass");
    expect(writes).toEqual([1, 3, 1]);
  });
});
