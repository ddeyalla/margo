import { describe, expect, it, vi } from "vitest";
import { experiment, frames } from "@/components/explore/model";
import { fresh, restore } from "@/components/explore/session";
import { validFrames } from "@/lib/shared/explore";
import { POST } from "@/app/api/explore/route";

const { run, probe } = vi.hoisted(() => ({
  run: vi.fn(), probe: vi.fn(async () => [{ id: "codex", status: "ready" }]),
}));
vi.mock("@/lib/server/settings", () => ({ readSettings: async () => ({ provider: "codex", models: {} }) }));
vi.mock("@/lib/server/tutor/providers", () => ({
  probeProviders: probe, modelFor: () => "test-model", PROVIDERS: { codex: { run } },
}));

describe("local token experiment", () => {
  it("uses cl100k_base and counts only within-sentence successors", () => {
    const sky = experiment("The sky is");
    expect(sky.tokens.map(t => t.id)).toEqual([791, 13180, 374]);
    expect(sky.options.map(o => [o.text, o.probability])).toEqual([[" blue", 2/3], [" clear", 1/3]]);
    expect(experiment("The sea is").options).toEqual(sky.options);
    expect(experiment("The sky is blue").total).toBe(0);
    expect(experiment("").options).toEqual([]);
  });

  it.each(["नमस्ते", "आकाश🌸", "<|endoftext|>", " cat  "])("preserves literal input %s", input => {
    expect(experiment(input).tokens.map(t => t.text).join("")).toBe(input);
  });
});

const turn = { step: 1, input: "The sea is", question: "Why?", answer: "Look at the last token." };
it("restores a draft and the example behind a question, rejecting damaged sessions", () => {
  const state = { ...fresh(), step: 2, draft: "What if", turns: [turn], frames };
  expect(restore(JSON.stringify(state))).toEqual(state);
  expect(restore(JSON.stringify({ ...state, step: 8 }))).toEqual(fresh());
  expect(restore("{")).toEqual(fresh());
  expect(validFrames([{ ...frames[0], nodes: [{}] }, frames[1]])).toBe(false);
});

const send = (body: unknown) => POST(new Request("http://localhost/api/explore", { method: "POST", body: JSON.stringify(body) }));

describe("teaching requests", () => {
  it("rejects invalid actions, oversized bodies and malformed transcripts before probing", async () => {
    expect((await send({ action: "run", topic: "x" })).status).toBe(400);
    expect((await send({ action: "ask", question: "?", topic: "x", frame: "x", history: [null] })).status).toBe(400);
    expect((await send({ topic: "x".repeat(260000) })).status).toBe(413);
    expect(probe).not.toHaveBeenCalled();
  });

  it("repairs malformed diagrams once and supplies the selected frame to the teacher", async () => {
    run.mockReturnValueOnce([{ type: "text", delta: "bad" }])
      .mockReturnValueOnce([{ type: "text", delta: JSON.stringify({ frames }) }])
      .mockReturnValueOnce([{ type: "text", delta: "A concrete example" }]);
    expect(await (await send({ action: "guide", topic: "Language models" })).json()).toEqual({ frames });
    const answer = await send({ action: "ask", topic: "Language models", question: "Why?", frame: "The sky is", history: [turn] });
    expect(await answer.json()).toEqual({ answer: "A concrete example" });
    expect(run).toHaveBeenCalledTimes(3);
    const request = run.mock.calls[2][0];
    expect(request.model).toBe("test-model");
    expect(JSON.parse(request.messages[0].content)).toMatchObject({ frame: "The sky is", history: [turn] });
  });

  it("fails closed when the chosen tutor isn't available", async () => {
    probe.mockResolvedValueOnce([{ id: "claude", status: "ready" }]);
    expect((await send({ action: "guide", topic: "Optics" })).status).toBe(503);
  });
});
