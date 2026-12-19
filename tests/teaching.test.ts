import { describe, expect, it } from "vitest";
import {
  parseLessonPlan, parseWrittenSection, planLesson, reviewLesson, writeSection,
  type LessonContext, type LessonPlan, type WrittenSection,
} from "@/lib/server/courses/teaching";
import type { TutorTurn } from "@/lib/server/tutor/types";

const plan: LessonPlan = {
  caseStudy: "A coat costs 100, falls to 80, then returns to 100.",
  sections: [
    { heading: "The moving base", purpose: "Explain the comparison quantity.", role: "explain" },
    { heading: "Repricing a coat", purpose: "Calculate the increase and check it.", role: "worked" },
    { heading: "A portfolio loss", purpose: "Apply the reasoning to a steeper loss.", role: "transfer" },
  ],
};
const sections: WrittenSection[] = [
  { body: "A percentage compares a change against its starting amount.\n\nAfter a loss, the base for recovery is smaller.", glances: [] },
  { body: "The drop from 100 to 80 is 20%.\n\nRaising 80 by 20% reaches 96. Restoring 20 requires 20 / 80, or 25%.", glances: [] },
  { body: "A portfolio falls by half. What gain would restore its value?\n\nIt must double. Replacing 50 on a base of 50 requires a 100% gain.", glances: [] },
];

const mock = (...answers: unknown[]) => {
  const turns: TutorTurn[] = [];
  const ctx: LessonContext = {
    index: 0, excerpts: [], signal: new AbortController().signal, model: "test",
    course: {
      id: "internal", planId: null, name: "Percentage change", goal: "Explain recovery gains to a beginner",
      level: "beginner", depth: "beginner", weeklyHours: null, timeline: null, books: [], createdAt: "", updatedAt: "",
      units: [{
        title: "Undo a loss", concepts: ["base"], objectives: ["Choose the base for recovery."],
        mastery: "Compute a recovery gain for a new loss.", weeks: null, readings: [], predictionGuess: "private guess",
      }],
    },
    provider: {
      id: "claude", label: "Mock", probe: async () => ({ status: "ready", detail: null, version: null }),
      async *run(turn, signal) {
        expect(signal).toBe(ctx.signal);
        turns.push(turn);
        const answer = answers.shift();
        if (!answer) throw new Error("Unexpected request");
        yield { type: "text", delta: typeof answer === "string" ? answer : JSON.stringify(answer) };
      },
    },
  };
  return { ctx, turns };
};

describe("Lesson planning and writing", () => {
  it("repairs a plan missing the worked example and keeps the learner's private state out of prompts", async () => {
    const bad = { ...plan, sections: plan.sections.map((s, i) => i === 1 ? { ...s, role: "explain" } : s) };
    const { ctx, turns } = mock(bad, plan);
    expect(await planLesson(ctx)).toEqual(plan);
    expect(turns).toHaveLength(2);
    expect(turns[0].messages[0].content).toContain("Choose the base for recovery.");
    expect(turns[0].messages[0].content).not.toContain("private guess");
    expect(turns[1].messages.at(-1)?.content).toContain("worked");
  });

  it("rejects repeated headings, invalid roles and a transfer task preceding the explanation", () => {
    const [explain, worked, transfer] = plan.sections;
    for (const sections of [
      [explain, { ...worked, heading: "THE MOVING  BASE" }, transfer],
      [explain, { ...worked, role: "recap" }, transfer],
      [transfer, worked, explain],
    ]) expect(parseLessonPlan(JSON.stringify({ ...plan, sections }))).toBeTypeOf("string");
  });

  it("asks specifically for a plain text case before retrying an object-shaped response", async () => {
    const { ctx, turns } = mock({ ...plan, caseStudy: { balance: 100 } }, plan);
    expect(await planLesson(ctx)).toEqual(plan);
    expect(turns[1].messages.at(-1)?.content).toContain("JSON string");
  });

  it("uses the same citation bounds for the opening as for the writers", async () => {
    const opening = { ...sections[0], body: sections[0].body + " [Observed price](#cite-1)" };
    const { ctx } = mock({ ...plan, opening }, { ...plan, opening });
    expect(await planLesson(ctx)).toEqual(plan);
    ctx.excerpts = ["Observed price"];
    expect(await planLesson(ctx)).toEqual({ ...plan, opening });
  });

  it("repairs a stub and scopes the replacement to the requested section and shared case", async () => {
    const { ctx, turns } = mock({ body: "Use percentages.", glances: [] }, sections[1]);
    expect(await writeSection(ctx, plan, 1, "Explain the 20% trap.", sections[1])).toEqual(sections[1]);
    const request = turns[0].messages[0].content;
    expect(JSON.parse(request.split("\n")[1])).toMatchObject({
      sectionIndex: 1, feedback: "Explain the 20% trap.", plan, previous: sections[1],
    });
    expect(turns[1].messages.at(-1)?.content).toContain("paragraphs");
  });

  it("repairs exact passages in the original section and revalidates references and definitions", async () => {
    const previous: WrittenSection = {
      body: "A price fell.\n\nUse the old base.\n\nCheck the price.",
      glances: [{ term: "old base", kind: "core", meaning: "Starting amount" }],
    };
    const { ctx, turns } = mock({ edits: [
      { before: "A price", after: "The price" },
      { before: "old base", after: "remaining amount" },
    ] });
    expect(await writeSection(ctx, plan, 0, "Correct the base", previous)).toEqual({
      body: "The price fell.\n\nUse the remaining amount.\n\nCheck the price.", glances: [],
    });
    expect(turns).toHaveLength(1);
  });

  it.each([
    [{ before: "price", after: "amount" }],
    [{ before: "missing", after: "amount" }],
    [{ before: "A price fell.", after: "Changed." }, { before: "fell.", after: "rose." }],
    [{ before: "A price fell.", after: "New claim [source](#cite-1)" }],
    [{ before: "A price fell.", after: "A price fell." }],
  ])("falls back to a full response on an invalid repair %j", async (...edits) => {
    const { ctx, turns } = mock({ edits }, sections[1]);
    expect(await writeSection(ctx, plan, 0, "Correct the base", {
      body: "A price fell.\n\nCheck the price.", glances: [],
    })).toEqual(sections[1]);
    expect(turns).toHaveLength(2);
  });

  it("preserves a long explanation and rejects heading injection, duplicate paragraphs and unknown citations", () => {
    const parse = (body: string) => parseWrittenSection(JSON.stringify({ body, glances: [] }), 1);
    const long = Array.from({ length: 800 }, (_, i) => `Case ${i} has a different starting price.`).join("\n\n");
    expect(parse(long)).toEqual({ body: long, glances: [] });
    expect(parse("One point.\n\nOne point.")).toBeTypeOf("string");
    expect(parse("## Unplanned section\n\n" + sections[0].body)).toBeTypeOf("string");
    expect(parse(sections[0].body + "\n\n~~~sql\nselect 1")).toBeTypeOf("string");
    expect(parse(sections[0].body + "\n\n~~~sql\nselect 1\n~~~")).toHaveProperty("body");
    expect(parse(sections[0].body + "\n\n$$\nx = 2")).toBeTypeOf("string");
    expect(parse(sections[0].body + " [Unknown](#cite-2)")).toBeTypeOf("string");
    expect(parse(sections[0].body + " [Known](#cite-1)")).toHaveProperty("body");
  });

  it("never starts work on an aborted request", async () => {
    const { ctx, turns } = mock();
    ctx.signal = AbortSignal.abort();
    await expect(planLesson(ctx)).rejects.toThrow();
    expect(turns).toHaveLength(0);
  });

  it("does not retry a partial response after cancellation", async () => {
    const { ctx } = mock();
    const controller = new AbortController();
    ctx.signal = controller.signal;
    let calls = 0;
    ctx.provider.run = async function* () {
      calls++;
      yield { type: "text", delta: '{"body":' };
      controller.abort();
    };
    await expect(writeSection(ctx, plan, 0)).rejects.toThrow();
    expect(calls).toBe(1);
  });
});

describe("Chapter review", () => {
  it("requires support from each assigned source and accepts any relevant excerpt from that source", async () => {
    const { ctx } = mock({ repairs: [] }, { repairs: [] });
    ctx.excerpts = ["a", "b", "c"];
    ctx.sourceGroups = [[1, 2], [3]];
    const cited = sections.map((s) => ({ ...s }));
    cited[0].body += " [Starting price](#cite-2)";
    expect(await reviewLesson(ctx, plan, cited)).toEqual([{ index: 0, feedback: expect.stringContaining("#cite-3") }]);
    cited[1].body += " [Recovery price](#cite-3)";
    expect(await reviewLesson(ctx, plan, cited)).toEqual([]);
  });

  it("preserves the reviewer finding and adds mechanical repairs for missing evidence and repeated text", async () => {
    const { ctx } = mock({ repairs: [{ index: 0, feedback: "Name the base." }] });
    ctx.excerpts = ["[#cite-1] A percentage is relative to its starting value."];
    const repairs = await reviewLesson(ctx, plan, [sections[0], sections[0], sections[2]]);
    expect(repairs).toEqual([
      { index: 0, feedback: expect.stringMatching(/Name the base.*#cite-1/) },
      { index: 1, feedback: expect.stringContaining("duplicates") },
    ]);
  });

  it("rejects a malformed review and an out-of-bounds repair instead of treating either as approval", async () => {
    const { ctx } = mock('{"repairs":', { repairs: [{ index: 3, feedback: "Incorrect." }] });
    await expect(reviewLesson(ctx, plan, sections)).rejects.toThrow("Could not review");
  });

  it("accepts a fresh review of a corrected chapter", async () => {
    const { ctx, turns } = mock({ repairs: [] });
    expect(await reviewLesson(ctx, plan, sections)).toEqual([]);
    expect(turns[0].sessionId).toBeNull();
    expect(turns[0].messages[0].content).toContain("a 100% gain");
  });
});
