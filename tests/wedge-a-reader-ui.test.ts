// @vitest-environment jsdom
import { act, createElement as h, createRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStore } from "@/components/ui/store";
import type { ReadingSpot } from "@/components/book/place";
import { GenerateLesson, ReaderNextLesson, StartLearningBox } from "@/components/courses/StartLearningBox";
import { LessonBuildProvider } from "@/components/courses/LessonBuild";
import { LessonPreview } from "@/components/courses/LessonPreview";
import { GlanceCard, type GlanceAsk } from "@/components/book/GlanceCard";
import { MarkdownReader } from "@/components/reader/MarkdownReader";
import type { ReaderHandle } from "@/components/reader/types";
import { parseMarkdownResource } from "@/lib/shared/markdown-resource";
import type { BookId } from "@/lib/shared/types";

let pathname = "/learn";
const pushMock = vi.fn();
const replaceMock = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
const roots: ReturnType<typeof createRoot>[] = [];

beforeEach(() => {
  pathname = "/learn";
  pushMock.mockReset();
  replaceMock.mockReset();
  sessionStorage.clear();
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

const learning = (button: ReturnType<typeof h>) => h(LessonBuildProvider, { children: h("div", null, button, h(LessonPreview)) });

const buildLesson = async () => {
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const fetcher = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(readable, {
    headers: { "Content-Type": "application/x-ndjson" },
  }));
  const dom = await mount(learning(h(StartLearningBox, { initialGoal: "Forecast sales" })));
  await act(async () => dom.querySelector("form")!.requestSubmit());
  const send = async (...events: object[]) => act(async () => {
    for (const event of events) await writer.write(new TextEncoder().encode(JSON.stringify(event) + "\n"));
  });
  await send(
    { outline: { course: "Forecasting", index: 0, lessons: ["Seasonality", "Validation"], objectives: ["Find seasonal demand"] } },
    { headings: ["First", "Second", "Third"] },
    { section: { index: 0, body: "Winter coats sell in winter.\n\nConsider January." } },
  );
  return { dom, send, fetcher };
};

describe("Learning companion", () => {
  it("retains the opening on screen when the outline, continuation and full section plan arrive", async () => {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(readable, {
      headers: { "Content-Type": "application/x-ndjson" },
    }));
    const dom = await mount(learning(h(StartLearningBox, { initialGoal: "Forecast sales" })));
    const send = (line: object) => act(async () => writer.write(new TextEncoder().encode(JSON.stringify(line) + "\n")));
    await act(async () => dom.querySelector("form")!.requestSubmit());
    await send({ opening: { heading: "Winter", body: "Snow falls.\n\nDemand rises." } });
    const first = dom.querySelector("article p");
    expect(first?.textContent).toBe("Snow falls.");
    expect(dom.textContent).not.toContain("1 of 1 sections");
    await send({ opening: { heading: "Winter", body: "Snow falls.\n\nDemand rises.\n\nTry this." } });
    await send({ outline: { course: "Forecasting", index: 0, approach: "project", project: "Build a forecast.", lessons: ["Coats", "Validation"], objectives: [] } });
    expect(dom.textContent).toContain("Build a forecast.");
    expect(dom.querySelector("footer button")).toBeNull();
    await send({ headings: ["Winter", "Spring", "Summer"] });
    expect(dom.querySelector("article p")).toBe(first);
    expect(dom.querySelector("article")?.textContent).toContain("Try this.");
    expect(dom.querySelector("footer")?.textContent).toContain("Spring");
  });

  it("prepares only one lesson ahead after publication and promotes its running stream without another request", async () => {
    const { dom, send, fetcher } = await buildLesson();
    const node = dom.querySelector("article")!.closest("main")!.parentElement!;
    Object.defineProperties(node, { scrollHeight: { value: 1200 }, clientHeight: { value: 400 } });
    const scroll = (top: number) => act(async () => {
      node.scrollTop = top;
      node.dispatchEvent(new Event("scroll"));
    });
    await send({ section: { index: 1, body: "Check." } }, { section: { index: 2, body: "Try." } });
    await scroll(400);
    expect(fetcher).toHaveBeenCalledTimes(1);
    await scroll(199);
    await send({ courseId: "course", resourceId: "first" });
    expect(fetcher).toHaveBeenCalledTimes(1);
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    fetcher.mockResolvedValueOnce(new Response(readable, { headers: { "Content-Type": "application/x-ndjson" } }));
    await scroll(200);
    await scroll(500);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body))).toEqual({ courseId: "course", index: 1, preview: true });
    await act(async () => {
      for (const event of [
        { outline: { course: "Forecasting", lessons: ["Seasonality", "Validation", "Project"], index: 1, objectives: [] } },
        { headings: ["Compare", "Validate", "Try"] }, { section: { index: 0, body: "Use a holdout." } },
      ]) await writer.write(new TextEncoder().encode(JSON.stringify(event) + "\n"));
    });
    expect(dom.querySelector("article")?.textContent).toContain("Winter coats");
    expect(dom.textContent).not.toContain("Use a holdout.");
    expect(dom.querySelector("footer")?.textContent).toContain("Preparing next lesson");
    await act(async () => dom.querySelector<HTMLButtonElement>("footer > button:last-child")!.click());
    expect(dom.querySelector("article")?.textContent).toContain("Use a holdout.");
    expect(node.scrollTop).toBe(0);
    expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(false);
    await act(async () => writer.write(new TextEncoder().encode('{"resourceId":"second","courseId":"course"}\n')));
    expect(dom.textContent).toContain("Reviewed and saved");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(sessionStorage.getItem("margo.lesson-request")).toBeNull();
  });

  it.each(["pause", "leave", "fail", "ready"])("handles %s while preparing from the full reader", async (action) => {
    pathname = "/book/first";
    const spot = createStore<ReadingSpot | null>(null);
    const render = () => h(LessonBuildProvider, { children: h(ReaderNextLesson, {
      courseId: "c", index: 1, source: "first", spot, label: "Next lesson",
    }) });
    const fetcher = vi.spyOn(globalThis, "fetch").mockImplementationOnce((_, init) => {
      if (action === "ready") return Promise.resolve(Response.json({ resourceId: "second" }));
      if (action === "fail") return Promise.resolve(Response.json({ error: "Failed" }, { status: 500 }));
      return new Promise((_, reject) => init!.signal!.addEventListener("abort", () => reject(new Error("Stopped"))));
    });
    const dom = await mount(render());
    const move = (fraction: number) => act(async () => spot.set({
      position: { kind: "md", block: 3, offset: 0, fraction }, place: null,
    }));
    await move(0.2);
    expect(fetcher).not.toHaveBeenCalled();
    await move(0.25);
    expect(fetcher).toHaveBeenCalledOnce();
    expect(pushMock).not.toHaveBeenCalled();
    if (action === "pause") await act(async () => dom.querySelector<HTMLButtonElement>('[aria-label="Pause next lesson"]')!.click());
    if (action === "leave") {
      pathname = "/";
      await act(async () => roots.at(-1)!.render(render()));
    }
    await move(0.1);
    await move(0.99);
    expect(fetcher).toHaveBeenCalledOnce();
    if (action === "ready") expect(dom.querySelector("a")?.getAttribute("href")).toBe("/book/second");
    else if (action === "fail") expect(dom.textContent).toContain("Retry lesson");
    else {
      expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
      expect(dom.textContent).toContain("Resume lesson");
    }
  });

  it("reveals a contiguous prefix, withdraws rejected prose, and lets the learner open at the current block", async () => {
    const { dom, send } = await buildLesson();
    const article = dom.querySelector("article")!;
    expect(article.textContent).toContain("Winter coats");
    const opening = article.querySelector("p");
    await send({ section: { index: 2, body: "Later example." } });
    expect(article.textContent).not.toContain("Later example");
    expect(dom.querySelector("footer")?.textContent).toContain("Second");
    await send({ section: { index: 1, body: "Wrong calculation." } });
    expect(article.textContent).toContain("Later example");
    await send({ revising: [1] });
    expect(article.textContent).not.toContain("Wrong calculation");
    expect(article.textContent).toContain("Revising");
    await send({ section: { index: 1, body: "Fixed calculation." } }, { resourceId: "abc", courseId: "course" });
    expect(article.querySelector("p")).toBe(opening);
    expect(article.textContent).toContain("Fixed calculation");
    expect(replaceMock).not.toHaveBeenCalled();
    const visible = article.querySelector<HTMLElement>('[data-draft-block="5"]')!;
    vi.spyOn(visible, "getBoundingClientRect").mockReturnValue({ bottom: 50 } as DOMRect);
    await act(async () => dom.querySelector<HTMLButtonElement>("header button")!.click());
    expect(decodeURIComponent(replaceMock.mock.calls[0][0])).toContain('"block":5');
    expect(sessionStorage.getItem("margo.lesson-request")).toBeNull();
  });

  it("waits for publication before building the requested next lesson, and lets the reader return", async () => {
    const { dom, send, fetcher } = await buildLesson();
    await send({ section: { index: 1, body: "Work a case." } }, { section: { index: 2, body: "Try this." } });
    const next = () => dom.querySelector<HTMLButtonElement>("footer > button:last-child")!.click();
    await act(async () => next());
    expect(dom.querySelector("main")?.textContent).toContain("Finishing");
    expect(fetcher).toHaveBeenCalledTimes(1);
    await act(async () => dom.querySelector<HTMLButtonElement>("main button")!.click());
    expect(dom.querySelector("article")?.textContent).toContain("Try this.");
    await act(async () => next());
    fetcher.mockResolvedValueOnce(Response.json({ resourceId: "already-written" }));
    await send({ courseId: "course", resourceId: "first" });
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body))).toEqual({ courseId: "course", index: 1, preview: true });
    expect(replaceMock).toHaveBeenCalledWith("/book/already-written");
  });

  it("keeps building across navigation but requires explicit resume after a reload", async () => {
    const { dom, fetcher } = await buildLesson();
    await act(async () => roots.at(-1)!.render(h(LessonBuildProvider, { children: h(StartLearningBox) })));
    expect(dom.textContent).toContain("View lesson");
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(false);
    await act(async () => roots.pop()!.unmount());
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
    dom.remove();
    const restored = await mount(learning(h(StartLearningBox)));
    expect(restored.querySelector("main h1")?.textContent).toContain("Forecast sales");
    expect(fetcher).toHaveBeenCalledTimes(1);
    fetcher.mockResolvedValueOnce(Response.json({ resourceId: "done" }));
    await act(async () => restored.querySelector<HTMLButtonElement>("header button")!.click());
    expect(replaceMock).toHaveBeenCalledWith("/book/done");
  });

  it("opens a build immediately, keeps the topic on failure and opens a finished reading on retry", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ error: "Check your tutor" }, { status: 422 }))
      .mockResolvedValueOnce(Response.json({ resourceId: "abc" }));
    const dom = await mount(learning(h(StartLearningBox)));
    const form = dom.querySelector("form")!;
    const input = dom.querySelector("input")!;
    expect(dom.querySelectorAll("input")).toHaveLength(1);
    input.value = "How does attention work?";
    await act(async () => form.requestSubmit());
    expect(fetcher).toHaveBeenCalledWith("/api/courses/compile", expect.objectContaining({
      body: JSON.stringify({ goal: input.value, preview: true }),
    }));
    expect(dom.textContent).toContain("Check your tutor");
    expect(input.value).toBe("How does attention work?");
    expect(pushMock).toHaveBeenCalledWith("/learn");
    expect(replaceMock).not.toHaveBeenCalled();
    await act(async () => form.requestSubmit());
    expect(replaceMock).toHaveBeenCalledWith("/book/abc");
  });

  it("shows streamed progress across split chunks and only opens a finished lesson", async () => {
    const { readable, writable } = new TransformStream();
    const writer = writable.getWriter();
    const fetcher = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(readable, {
      headers: { "Content-Type": "application/x-ndjson; charset=utf-8" },
    }));
    const dom = await mount(learning(h(GenerateLesson, { courseId: "c", index: 1, label: "Next lesson" })));
    await act(async () => dom.querySelector("button")!.click());
    expect(fetcher).toHaveBeenCalledWith("/api/courses/compile", expect.objectContaining({
      headers: expect.objectContaining({ Accept: "application/x-ndjson" }),
      body: JSON.stringify({ courseId: "c", index: 1, preview: true }),
    }));
    await act(async () => {
      await writer.write(new TextEncoder().encode('{"progress":"Writ'));
      await writer.write(new TextEncoder().encode('ing"}\n{"progress":"Reviewing"}\n'));
    });
    expect(dom.querySelector('[role="status"]')?.textContent).toBe("Reviewing");
    expect(pushMock).toHaveBeenCalledWith("/learn");
    expect(replaceMock).not.toHaveBeenCalled();
    await act(async () => {
      await writer.write(new TextEncoder().encode('{"resourceId":"ready"}\n'));
      await writer.close();
    });
    expect(replaceMock).toHaveBeenCalledWith("/book/ready");
  });

  it("retains the goal on a broken stream and allows cancellation during a retry", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response('{"progress":"Writing"}\n', { headers: { "Content-Type": "application/x-ndjson" } }))
      .mockImplementationOnce((_, init) => new Promise((_, reject) => {
        init!.signal!.addEventListener("abort", () => reject(new Error("Cancelled")));
      }));
    const dom = await mount(learning(h(StartLearningBox)));
    const form = dom.querySelector("form")!;
    const input = dom.querySelector("input")!;
    input.value = "Explain photosynthesis";
    await act(async () => form.requestSubmit());
    expect(dom.querySelector('[role="alert"]')?.textContent).toContain("interrupted");
    await act(async () => form.requestSubmit());
    await act(async () => dom.querySelector<HTMLButtonElement>("header button")!.click());
    expect(fetcher.mock.calls[1][1]?.signal?.aborted).toBe(true);
    expect(input.value).toBe("Explain photosynthesis");
    expect(input.readOnly).toBe(false);
    expect(dom.querySelector('[role="alert"]')).toBeNull();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("ignores a late lesson result when the reader has left", async () => {
    const pending = Promise.withResolvers<Response>();
    const fetcher = vi.spyOn(globalThis, "fetch").mockReturnValue(pending.promise);
    const dom = await mount(learning(h(GenerateLesson, { courseId: "c", index: 2, label: "Next lesson" })));
    await act(async () => {
      const button = dom.querySelector("button")!;
      button.click();
      button.click();
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    await act(async () => roots.pop()!.unmount());
    expect(fetcher.mock.calls[0][1]?.signal?.aborted).toBe(true);
    await act(async () => pending.resolve(Response.json({ resourceId: "late" })));
    expect(replaceMock).not.toHaveBeenCalled();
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
