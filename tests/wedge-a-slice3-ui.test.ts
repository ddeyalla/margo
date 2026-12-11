// @vitest-environment jsdom
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoverageStrip } from "@/components/reader/CoverageStrip";
import { PredictionPromptCard } from "@/components/reader/PredictionPromptCard";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("Wedge A Slice A3 UI — CoverageStrip and PredictionPromptCard", () => {
  it("renders CoverageStrip counts and invokes onOpenCheck", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    const onOpenCheck = vi.fn();

    await act(async () => {
      root.render(
        h(CoverageStrip, {
          courseName: "LLM Inference",
          unitNumber: 1,
          unitCount: 3,
          coverage: { tested: 2, total: 5, held: 1, shaky: 1 },
          onOpenCheck,
        }),
      );
    });

    expect(container.textContent).toContain("LLM Inference · Unit 1/3");
    expect(container.textContent).toContain("Tested: 2/5 concepts · Held: 1 · Shaky: 1");

    const checkBtn = Array.from(container.querySelectorAll("button")).find((b) => b.textContent?.includes("Unit check"));
    expect(checkBtn).toBeTruthy();
    await act(async () => {
      checkBtn!.click();
    });
    expect(onOpenCheck).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it("commits a Prediction Prompt guess with zero penalty and supports 1-tap Just show me skip", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        h(PredictionPromptCard, {
          courseId: "course-1",
          unitIndex: 0,
          prompt: "Why does KV caching grow linearly with context length?",
          answerHint: "Answered in Section 1 of Unit 1.",
        }),
      );
    });

    const input = container.querySelector("input[type='text']") as HTMLInputElement | null;
    expect(input).toBeTruthy();

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
      setter.call(input, "Because every token stores a key and value vector.");
      input!.dispatchEvent(new Event("input", { bubbles: true }));
    });

    const form = container.querySelector("form")!;
    await act(async () => {
      form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });

    expect(container.textContent).toContain("Your guess:");
    expect(container.textContent).toContain("Answered in Section 1 of Unit 1.");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/courses/course-1/prediction",
      expect.objectContaining({ method: "POST" }),
    );

    // Also test 1-tap "Just show me" skip on a fresh instance
    await act(async () => {
      root.render(
        h(PredictionPromptCard, {
          key: "second",
          courseId: "course-2",
          unitIndex: 1,
          prompt: "What is speculative decoding?",
        }),
      );
    });

    const skipBtn = Array.from(container.querySelectorAll("button")).find((b) => b.textContent?.includes("Just show me"));
    expect(skipBtn).toBeTruthy();
    await act(async () => {
      skipBtn!.click();
    });

    expect(container.querySelector("[data-prediction-prompt]")).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
