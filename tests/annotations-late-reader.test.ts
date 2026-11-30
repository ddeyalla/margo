// @vitest-environment jsdom
import { createElement as h, act, useRef } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAnnotations } from "@/components/annotations/useAnnotations";
import type { ReaderHandle } from "@/components/reader/types";
import type { Annotations, BookId } from "@/lib/shared/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const highlight = { id: "h1", anchor: { kind: "pdf", page: 1, start: 0, end: 5 }, quote: "q", chapterTitle: "c", color: "amber", createdAt: "2026-03-10T09:00:00Z" };
const initial = { highlights: [highlight], notes: [] } as unknown as Annotations;

const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
});

describe("saved highlights when the reader arrives late", () => {
  it("draws them when the reader sets its handle after the first effects, and draws each once", async () => {
    const handle = { showHighlight: vi.fn(), removeHighlight: vi.fn() } as unknown as ReaderHandle;
    let reader!: { current: ReaderHandle | null };
    const Probe = ({ attached }: { attached: number }) => {
      reader = useRef<ReaderHandle | null>(null);
      useAnnotations("b1" as BookId, initial, reader, attached);
      return null;
    };
    const root = createRoot(document.createElement("div"));
    roots.push(root);
    await act(async () => root.render(h(Probe, { attached: 0 })));
    expect(handle.showHighlight).not.toHaveBeenCalled();
    /* The reader mounts: its handle is set, and the page is told. */
    reader.current = handle;
    await act(async () => root.render(h(Probe, { attached: 1 })));
    expect(handle.showHighlight).toHaveBeenCalledTimes(1);
    /* Saved highlights are not new ones, so the second argument is false. */
    expect(handle.showHighlight).toHaveBeenCalledWith(highlight, false);
    await act(async () => root.render(h(Probe, { attached: 2 })));
    expect(handle.showHighlight).toHaveBeenCalledTimes(1);
  });
});
