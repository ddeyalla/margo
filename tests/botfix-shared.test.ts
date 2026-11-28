import { describe, expect, it } from "vitest";
import { cleanStance, MAX_THINKING } from "@/lib/shared/confidence";
import { firstObject } from "@/lib/shared/json";
import type { ChapterQuiz } from "@/lib/shared/quiz";
import { recordSitting } from "@/lib/shared/sitting";
import { threadUsage } from "@/lib/shared/usage";
import type { ChatMessage, Thread, TurnUsage } from "@/lib/shared/types";
import { register } from "../scripts/mcp-setup-lib.mjs";

const quiz = (chapter: string, count: number, verified = true): ChapterQuiz => ({
  chapter,
  createdAt: "2026-01-01T00:00:00Z",
  attempts: [],
  questions: Array.from({ length: count }, (_, i) => ({ id: `${chapter}-${i}`, kind: "recall" as const, question: "?", answer: "a", anchor: { kind: "epub" as const, cfi: "c" }, quote: "q", ...(verified ? { verifiedAt: "x" } : {}) })),
});
const right = (id: string) => ({ questionId: id, correct: true, confidence: null, thinking: null });

describe("recordSitting asked ids", () => {
  const quizzes = [quiz("One", 5), quiz("Two", 6)];
  it("counts only the items the sitting selected", () => {
    const answers = [...Array.from({ length: 6 }, (_, i) => right(`Two-${i}`)), right("One-0"), right("One-1")];
    const saved = recordSitting(quizzes, { chapter: "Two", kind: "test", answers, asked: ["Two-0", "Two-1", "Two-2", "One-0"] }, new Date())!;
    expect(saved[1].attempts[0].of).toBe(4);
    expect(saved[0].attempts[0].answers.map((a) => a.questionId)).toEqual(["One-0"]);
  });
  it("does not let a crafted submission inflate a test", () => {
    const saved = recordSitting(quizzes, { chapter: "Two", kind: "test", answers: [right("Two-0"), right("Two-1")], asked: ["Two-0", "Two-1", "Two-2", "Two-3", "Two-4"] }, new Date())!;
    expect(saved[1].attempts[0].of).toBe(2);
    expect(saved[1].attempts[0].passed).toBe(false);
  });
  it("leaves out an unchecked question of the chapter when others are checked", () => {
    const mixed = quiz("Two", 2);
    delete mixed.questions[1].verifiedAt;
    const saved = recordSitting([mixed], { chapter: "Two", kind: "test", answers: [right("Two-0"), right("Two-1")] }, new Date())!;
    expect(saved[0].attempts[0].of).toBe(1);
  });
});

describe("cleanStance", () => {
  it("keeps the text when white space comes first", () => {
    expect(cleanStance(null, `${" \n".repeat(400)}short`).thinking).toBe("short");
  });
  it("caps the collapsed text", () => {
    expect([...(cleanStance(null, "ab ".repeat(600)).thinking ?? "")].length).toBeLessThanOrEqual(MAX_THINKING);
  });
});

describe("firstObject", () => {
  it("finds the object after a prose fragment that looks like an open key", () => {
    expect(firstObject('see {"oops and then {"a": 1} end')).toBe('{"a": 1}');
  });
  it("still refuses objects inside a cut-off object", () => {
    expect(firstObject('{"outer": {"inner": 1}, "more": ')).toBeNull();
  });
});

describe("threadUsage cost baseline", () => {
  const usage = (cost: number): TurnUsage => ({ provider: "claude", model: null, scope: "turn", sessionId: "s", costScope: "session", inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0, contextTokens: null, contextWindow: null, costUsd: cost, costBasis: "list" });
  const msg = (cost: number): ChatMessage => ({ role: "assistant", content: "A", createdAt: "", usage: usage(cost) });
  const thread = (messages: ChatMessage[]): Thread => ({ kind: "general", id: "t", anchor: null, chapterTitle: null, provider: "claude", sessionId: null, createdAt: "", messages }) as unknown as Thread;
  it("follows a lower total as the new baseline", () => {
    const { rows } = threadUsage(thread([msg(1), msg(0.2), msg(0.5)]));
    expect(rows.map((r) => r.costUsd)).toEqual([1, 0, expect.closeTo(0.3, 10)]);
  });
  it("ignores a zero total", () => {
    const { rows } = threadUsage(thread([msg(1), msg(0), msg(1.5)]));
    expect(rows.map((r) => r.costUsd)).toEqual([1, 0, 0.5]);
  });
});

describe("mcp setup register", () => {
  const names = { name: "margo", oldName: "old", trialName: "trial" };
  const make = (over: Record<string, unknown> = {}) => {
    const calls: string[][] = [];
    const entries = new Set<string>(["margo", "old"]);
    const failing = new Set<string>((over.failing as string[]) ?? []);
    const run = (_c: string, args: string[]) => {
      calls.push(args);
      const [verb, name] = [args[0], args[1]];
      if (failing.has(`${verb}:${name}`)) return { status: 1, stderr: "no" };
      if (verb === "add") entries.add(name);
      if (verb === "remove") entries.delete(name);
      return { status: 0 };
    };
    const restored = { count: 0 };
    const agent = {
      label: "A", command: "a",
      add: (n: string) => ["add", n], remove: (n: string) => ["remove", n],
      exists: (n: string) => entries.has(n),
      snapshot: () => (over.noSnapshot ? null : () => { restored.count++; entries.add("margo"); return true; }),
    };
    return { agent, run, calls, entries, restored };
  };
  it("replaces the entry and removes the old name", () => {
    const t = make();
    expect(register(t.agent, t.run, names).ok).toBe(true);
    expect([...t.entries].sort()).toEqual(["margo"]);
  });
  it("puts the earlier entry back when the add fails", () => {
    const t = make({ failing: ["add:margo"] });
    const result = register(t.agent, t.run, names);
    expect(result.ok).toBe(false);
    expect(t.restored.count).toBe(1);
    expect(t.entries.has("margo")).toBe(true);
  });
  it("leaves an entry it cannot save untouched", () => {
    const t = make({ noSnapshot: true });
    expect(register(t.agent, t.run, names).ok).toBe(false);
    expect(t.calls.some((c) => c[0] === "remove" && c[1] === "margo")).toBe(false);
  });
  it("fails when the old name cannot be removed", () => {
    const t = make({ failing: ["remove:old"] });
    const result = register(t.agent, t.run, names);
    expect(result.ok).toBe(false);
    expect(result.messages.join(" ")).toContain("old");
  });
});
