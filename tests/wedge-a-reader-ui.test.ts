// @vitest-environment jsdom
import { act, createElement as h, createRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StartLearningBox } from "@/components/courses/StartLearningBox";
import { GlanceCard, type GlanceAsk } from "@/components/book/GlanceCard";
import { MarkdownReader } from "@/components/reader/MarkdownReader";
import type { ReaderHandle } from "@/components/reader/types";
import { parseMarkdownResource } from "@/lib/shared/markdown-resource";
import type { BookId } from "@/lib/shared/types";

const pushMock = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
const roots: ReturnType<typeof createRoot>[] = [];

beforeEach(() => {
  pushMock.mockReset();
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  container?.remove();
  container = null;
  vi.restoreAllMocks();
});

const mount = async (element: ReturnType<typeof h>) => {
  container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => root.render(element));
  return container;
};

describe("Learning companion", () => {
  it("opens the first lesson directly and keeps the topic on failure", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ error: "Check your tutor" }, { status: 422 }))
      .mockResolvedValueOnce(Response.json({ resourceId: "abc" }));
    const dom = await mount(h(StartLearningBox));
    const form = dom.querySelector("form")!;
    const input = dom.querySelector("input")!;
    expect(dom.querySelectorAll("input")).toHaveLength(1);
    input.value = "How does attention work?";
    await act(async () => form.requestSubmit());
    expect(fetcher).toHaveBeenCalledWith("/api/courses/compile", expect.objectContaining({
      body: JSON.stringify({ goal: input.value }),
    }));
    expect(dom.textContent).toContain("Check your tutor");
    expect(input.value).toBe("How does attention work?");
    expect(pushMock).not.toHaveBeenCalled();
    await act(async () => form.requestSubmit());
    expect(pushMock).toHaveBeenCalledWith("/book/abc");
  });

  it("reveals core and background definitions immediately", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok", { status: 200 }));
    const rect = { top: 40, left: 40, width: 60, height: 18 };

    const bgAsk: GlanceAsk = {
      term: "KV cache",
      sentence: "The KV cache stores attention keys and values.",
      rect,
      cachedText:
        "Saved key and value tensors from prior tokens so decoding avoids recomputation.\nExample: Caching prompt tokens during chat generation.\nKind: background",
    };
    const bgDom = await mount(h(GlanceCard, { bookId: "a".repeat(40), ask: bgAsk }));
    expect(bgDom.textContent).toContain("Saved key and value tensors");
    expect(bgDom.textContent).not.toContain("Predict its meaning first");

    const coreAsk: GlanceAsk = {
      term: "PagedAttention",
      sentence: "PagedAttention divides KV memory into non-contiguous blocks.",
      rect,
      cachedText:
        "An attention algorithm that stores KV cache in fixed-size virtual memory blocks.\nExample: Mapping logical token blocks to physical GPU pages.\nKind: core",
    };
    const coreDom = await mount(h(GlanceCard, { bookId: "a".repeat(40), ask: coreAsk }));
    expect(coreDom.textContent).not.toContain("Predict its meaning first");
    expect(coreDom.textContent).toContain("fixed-size virtual memory blocks");
  });

  it("renders dotted Glance terms, Option-hover Glance trigger, Control-hover CitationCard, and click routing", async () => {
    const bookId = "b".repeat(40) as BookId;
    const snapshotId = "c".repeat(40) as BookId;
    const md = [
      "---",
      'title: "Inference Optimization Unit"',
      'author: "Margo Compiler"',
      "---",
      "",
      "## Continuous Batching",
      "",
      "Continuous batching schedules requests at iteration boundaries using the KV cache [1] and local notes [2].",
    ].join("\n");
    const parsed = parseMarkdownResource(md);

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          parsed,
          citations: [
            {
              number: 1,
              title: "Orca Serving Paper",
              author: "Gyeong-In Yu",
              publishedAt: "2022-08",
              url: "https://www.usenix.org/conference/osdi22/presentation/yu",
              resourceId: snapshotId,
              anchor: { kind: "md", heading: "Iteration Scheduling", block: 2, start: 0, end: 20 },
              quote: "Iteration-level scheduling replenishes finished sequences immediately.",
              verifiedSnapshot: true,
            },
            {
              number: 2,
              title: "Local Architecture Snapshot",
              author: null,
              publishedAt: null,
              url: null,
              resourceId: snapshotId,
              anchor: { kind: "md", heading: "Notes", block: 0, start: 0, end: 10 },
              quote: "Local verified snapshot excerpt.",
              verifiedSnapshot: true,
            },
          ],
          glanceTerms: ["KV cache"],
          glances: {
            "kv cache":
              "Stored key-value tensors across decoding steps.\nExample: Keeping prompt states in GPU HBM.\nKind: background",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    const onReady = vi.fn();
    const onGlance = vi.fn();
    const readerRef = createRef<ReaderHandle>();

    const dom = await mount(
      h(MarkdownReader, {
        ref: readerRef,
        bookId,
        initialPosition: null,
        mode: "scroll",
        onReady,
        onSelectionChange: vi.fn(),
        onPositionChange: vi.fn(),
        onError: vi.fn(),
        onHighlightClick: vi.fn(),
        onGlance,
      }),
    );

    /* Wait for the async resource payload fetch to settle. */
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(onReady).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Inference Optimization Unit",
        toc: [{ label: "Continuous Batching", depth: 0, target: { kind: "md", block: 0 } }],
      }),
    );

    /* 1. Dotted underline on pre-generated Glance term + instant Option-hover payload. */
    const dotted = dom.querySelector<HTMLElement>('[data-glance-term="KV cache"]');
    expect(dotted).not.toBeNull();
    expect(dotted?.textContent).toBe("KV cache");

    await act(async () => {
      dotted!.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, altKey: true, clientX: 25, clientY: 25 }));
    });
    expect(onGlance).toHaveBeenCalledWith(
      expect.objectContaining({
        term: "KV cache",
        cachedText: expect.stringContaining("Stored key-value tensors"),
      }),
    );

    /* 2. Control + hover on citation [1] opens CitationCard with verified snapshot + quote. */
    const cite1 = dom.querySelector<HTMLButtonElement>('[data-citation-number="1"]');
    const cite2 = dom.querySelector<HTMLButtonElement>('[data-citation-number="2"]');
    expect(cite1).not.toBeNull();
    expect(cite2).not.toBeNull();

    await act(async () => {
      cite1!.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true, ctrlKey: true }));
      cite1!.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, ctrlKey: true }));
    });

    const card = dom.querySelector('[data-citation-card="1"]');
    expect(card).not.toBeNull();
    expect(card?.textContent).toContain("Orca Serving Paper");
    expect(card?.textContent).toContain("Verified snapshot");
    expect(card?.textContent).toContain("Iteration-level scheduling replenishes finished sequences immediately.");

    /* Clicking "Open local snapshot" inside CitationCard navigates to /book/<snapshotId>?at=... */
    const snapshotBtn = Array.from(card!.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Open local snapshot"),
    );
    expect(snapshotBtn).not.toBeUndefined();
    await act(async () => {
      snapshotBtn!.click();
    });
    expect(pushMock).toHaveBeenCalledWith(expect.stringContaining(`/book/${snapshotId}?at=`));

    /* 3. Clicking external web citation [1] directly opens URL in new browser tab. */
    await act(async () => {
      cite1!.click();
    });
    expect(openSpy).toHaveBeenCalledWith(
      "https://www.usenix.org/conference/osdi22/presentation/yu",
      "_blank",
      "noopener,noreferrer",
    );

    /* 4. Clicking local-only citation [2] navigates inside Margo to /book/<snapshotId>?at=... */
    pushMock.mockClear();
    await act(async () => {
      cite2!.click();
    });
    expect(pushMock).toHaveBeenCalledWith(expect.stringContaining(`/book/${snapshotId}?at=`));
  });
});
