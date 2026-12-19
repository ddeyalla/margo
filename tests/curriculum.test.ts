import { describe, expect, it, vi } from "vitest";
import { designCurriculum, parseCurriculum, type CurriculumInput } from "@/lib/server/courses/curriculum";
import type { Provider, TutorTurn } from "@/lib/server/tutor/types";

const input: CurriculumInput = {
  goal: "I'm new to design. Why does text become hard to read over a photo?",
  depth: "intermediate", horizon: "focused", sittingMinutes: 30,
  sources: [], sourceDigest: "",
};
const lesson = {
  title: "Contrast across a photograph",
  concepts: ["Luminance", "Foreground contrast"],
  objectives: ["Find the area where a caption has the least contrast."],
  prerequisites: [],
  misconception: "Average image brightness predicts legibility.",
  mastery: "Choose a caption treatment for a new photo and justify it using the worst contrasting region.",
};
const outline = { name: "Readable captions", depth: "beginner", units: [lesson] };

const tutor = (...replies: unknown[]) => {
  const turns: TutorTurn[] = [];
  const provider: Provider = {
    id: "claude", label: "Test tutor",
    probe: async () => ({ status: "ready", detail: null, version: null }),
    async *run(turn) {
      turns.push(turn);
      yield { type: "text", delta: JSON.stringify(replies.shift()) };
    },
  };
  return { provider, model: "test", turns };
};

describe("Design a curriculum for the learner's goal", () => {
  it("validates lesson approaches and keeps the shared project for later chapters", () => {
    const unit = { ...lesson, approach: "project" };
    const project = "Build and test a readable poster.";
    expect(parseCurriculum(JSON.stringify({ ...outline, units: [unit] }), input)).toMatch(/brief/);
    expect(parseCurriculum(JSON.stringify({ ...outline, project, units: [unit] }), input))
      .toMatchObject({ project, units: [{ approach: "project" }] });
    expect(parseCurriculum(JSON.stringify({ ...outline, units: [{ ...lesson, approach: "invalid" }] }), input))
      .toMatch(/approach/);
  });

  it("keeps a single question together and honors an explicit starting level", async () => {
    const model = tutor(outline);
    const result = await designCurriculum(input, model, new AbortController().signal);
    expect(result.depth).toBe("beginner");
    expect(result.units).toEqual([{ ...lesson, weeks: null, readings: [], estimatedMinutes: 30, sources: [], status: "pending" }]);
    expect(model.turns).toHaveLength(1);
    expect(model.turns[0].messages[0].content).toContain(input.goal);
    expect(model.turns[0].messages[0].content).not.toContain("5 units");
  });

  it("keeps all distinct outcomes of a long plan without applying the sitting count", async () => {
    const skills = ["exposure", "framing", "lighting", "contrast", "type scale", "print proof", "publication"];
    const units = skills.map((skill, i) => ({
      title: `Poster ${skill}`, concepts: [skill], prerequisites: skills.slice(0, i),
      objectives: [`Evaluate ${skill} on a public poster.`],
      misconception: `The default ${skill} settings work for all media.`,
      mastery: `Diagnose a ${skill} mistake in a new poster and demonstrate a correction.`,
    }));
    const result = await designCurriculum({ ...input, goal: "Teach me poster design from photography to print." },
      tutor({ name: "Poster design", depth: "intermediate", units }), new AbortController().signal);
    expect(result.depth).toBe("intermediate");
    expect(result.units.map((unit) => unit.title)).toEqual(units.map((unit) => unit.title));
    expect(result.units.at(-1)?.prerequisites).toEqual(skills.slice(0, -1));
  });

  it("accepts a detailed capstone brief without a second outline call", async () => {
    const mastery = "Act as the product manager for an AI operations assistant using a case packet containing customer interviews, workflow samples, model evaluations, pricing, engineering constraints and pilot results. Produce a decision memo and release specification. Pass if the recommendation is traceable to evidence, reconciles quality with cost and risk, defines a testable scope and establishes explicit launch, rollback and learning criteria.";
    const model = tutor({ ...outline, units: [{ ...lesson, mastery }] });
    const result = await designCurriculum(input, model, new AbortController().signal);
    expect(result.units[0].mastery).toBe(mastery);
    expect(model.turns).toHaveLength(1);
    expect(parseCurriculum(JSON.stringify({ ...outline, units: [{ ...lesson, mastery: "x".repeat(601) }] }), input)).toMatch(/mastery.*600/);
  });

  it("repairs a repeated outcome once, then caches only revalidatable data", async () => {
    const model = tutor({ ...outline, units: [lesson, { ...lesson, title: "Again" }] }, outline);
    const cache = vi.fn();
    const result = await designCurriculum(input, model, new AbortController().signal, cache);
    expect(model.turns[1].messages.at(-1)?.content).toContain("repeats an earlier outcome");
    expect(cache).toHaveBeenCalledExactlyOnceWith(JSON.stringify(outline));
    expect(parseCurriculum(cache.mock.calls[0][0], input)).toEqual(result);
  });

  it("resolves references only by valid source number and ignores provider-injected ready state", async () => {
    const auto = { title: "Photos", publishedAt: "2025", resourceId: null, url: "https://example.org/photos" };
    const explicit = { ...auto, title: "Posters", url: "https://example.org/posters" };
    const request = { ...input, sources: [auto, explicit], requiredSources: [explicit] };
    const unit = { ...lesson, sourceIndices: [2], status: "ready", sources: [auto], unitResourceId: "forged" };
    const { units } = await designCurriculum(request, tutor({ ...outline, units: [unit] }), new AbortController().signal);
    expect(units[0].sources).toEqual([explicit]);
    expect(units[0].status).toBe("pending");
    expect(units[0].unitResourceId).toBeUndefined();
    for (const sourceIndices of [[], [1], [2, 2], [0], [3], ["2"], [1.5]]) {
      expect(parseCurriculum(JSON.stringify({ ...outline, units: [{ ...unit, sourceIndices }] }), request)).toMatch(/source/i);
    }
  });

  it("rejects empty, excessive, repeated or malformed outline fields", () => {
    for (const units of [
      [], Array(41).fill(lesson), [lesson, { ...lesson, title: lesson.title.toUpperCase() }],
      [{ ...lesson, title: "https://example.org" }], [{ ...lesson, mastery: " " }],
      [{ ...lesson, objectives: [] }], [{ ...lesson, prerequisites: "none" }],
      [{ ...lesson, misconception: "a".repeat(301) }],
    ]) expect(parseCurriculum(JSON.stringify({ ...outline, units }), input)).toBeTypeOf("string");
    expect(parseCurriculum(JSON.stringify({ ...outline, depth: "expert" }), input)).toBeTypeOf("string");
    expect(parseCurriculum(JSON.stringify({ ...outline, depth: undefined }), input)).toMatch(/depth/);
  });

  it("does not call the tutor after cancellation", async () => {
    const model = tutor(outline);
    await expect(designCurriculum(input, model, AbortSignal.abort())).rejects.toMatchObject({ name: "AbortError" });
    expect(model.turns).toHaveLength(0);
  });

  it("never sends an oversized reply back for repair or caches it", async () => {
    const model = tutor({ ...outline, extra: "x".repeat(100_000) });
    const cache = vi.fn();
    await expect(designCurriculum(input, model, new AbortController().signal, cache)).rejects.toThrow("Could not design");
    expect(model.turns).toHaveLength(1);
    expect(cache).not.toHaveBeenCalled();
  });
});
