// @vitest-environment jsdom
import { act, createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WhatChangedCard } from "@/components/courses/WhatChangedCard";
import { WarmUpModal } from "@/components/reader/WarmUpModal";
import type { BookId } from "@/lib/shared/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// jsdom does not implement HTMLDialogElement.prototype.showModal/close natively
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute("open");
  };
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("Wedge A Slice A4 UI — WarmUpModal and WhatChangedCard", () => {
  it("renders veiled WarmUpModal with 1-click Start and Skip", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    const onStart = vi.fn();
    const onSkip = vi.fn();

    await act(async () => {
      root.render(
        h(WarmUpModal, {
          courseName: "LLM Inference",
          unitNumber: 2,
          dueCount: 3,
          onStart,
          onSkip,
        }),
      );
    });

    expect(container.textContent).toContain("60-second Warm-Up");
    expect(container.textContent).toContain("3 Earned Cards");

    const startBtn = Array.from(container.querySelectorAll("button")).find((b) => b.textContent?.includes("Start Warm-Up"));
    const skipBtn = Array.from(container.querySelectorAll("button")).find((b) => b.textContent?.trim() === "Skip");
    expect(startBtn).toBeTruthy();
    expect(skipBtn).toBeTruthy();

    await act(async () => {
      startBtn!.click();
    });
    expect(onStart).toHaveBeenCalledTimes(1);

    await act(async () => {
      skipBtn!.click();
    });
    expect(onSkip).toHaveBeenCalledTimes(1);

    await act(async () => {
      root.unmount();
    });
  });

  it("renders WhatChangedCard and resolves on Retire old & update card", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        h(WhatChangedCard, {
          updates: [
            {
              id: "upd-1",
              bookId: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" as BookId,
              cardSetId: "set-1",
              cueId: "cue-1",
              question: "How is KV cache memory allocated?",
              oldAnswer: "Contiguous buffers per sequence.",
              oldYear: "2022",
              newClaim: "PagedAttention allocates non-contiguous blocks on demand.",
              newSourceTitle: "PagedAttention 2025",
              newSourceId: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" as BookId,
              newSourceUrl: "https://example.com/paged",
              newPublishedAt: "2025-10-15",
            },
          ],
        }),
      );
    });

    expect(container.textContent).toContain("What Changed?");
    expect(container.textContent).toContain("Contiguous buffers per sequence.");
    expect(container.textContent).toContain("PagedAttention allocates non-contiguous blocks on demand.");

    const updateBtn = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Retire old"),
    );
    expect(updateBtn).toBeTruthy();

    await act(async () => {
      updateBtn!.click();
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/freshness/resolve",
      expect.objectContaining({ method: "POST" }),
    );
    expect(container.querySelector("[data-what-changed]")).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
