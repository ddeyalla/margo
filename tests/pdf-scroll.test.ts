// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { PdfReader } from "@/components/reader/PdfReader";
import * as pdf from "@/components/reader/pdf";
import type { BookId } from "@/lib/shared/types";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("scrolls prose without drawing the PDF, and remembers a collapsed preview after eviction", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  let intersect: (visible: boolean) => void;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private callback: (entries: unknown[]) => void) {}
      observe(target: Element) {
        intersect = (isIntersecting) => this.callback([{ target, isIntersecting }]);
        intersect(true);
      }
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const render = vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() }));
  const page = {
    render,
    cleanup: vi.fn(),
    getViewport: ({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale, scale }),
    getTextContent: async () => ({
      items: ["One line", "and the next."].map((str, i) => ({
        str,
        width: 80,
        height: 10,
        transform: [10, 0, 0, 10, 40, 720 - 12 * i],
        hasEOL: true,
      })),
    }),
  };
  const doc = { numPages: 1, getPage: async () => page, getMetadata: async () => null, getOutline: async () => [] };
  vi.spyOn(pdf, "loadPdfJs").mockResolvedValue({
    getDocument: () => ({ promise: Promise.resolve(doc), destroy: vi.fn() }),
  } as unknown as Awaited<ReturnType<typeof pdf.loadPdfJs>>);
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    await act(async () =>
      root.render(
        createElement(PdfReader, {
          bookId: "book" as BookId,
          mode: "scroll",
          ref: null,
          initialPosition: null,
          onReady: vi.fn(),
          onError: vi.fn(),
          onSelectionChange: vi.fn(),
          onPositionChange: vi.fn(),
          onHighlightClick: vi.fn(),
        }),
      ),
    );
    expect(host.querySelector(".pdf-prose")?.textContent).toContain("One line");
    expect(render).not.toHaveBeenCalled();
    const details = host.querySelector("details")!;
    details.open = true;
    details.dispatchEvent(new Event("toggle"));
    expect(render).toHaveBeenCalledOnce();
    expect(details.querySelector("canvas")?.parentElement?.style.aspectRatio).toBe("0.75");
    details.open = false;
    intersect!(false);
    intersect!(true);
    await vi.waitFor(() => expect(host.querySelector(".pdf-prose")).toBeTruthy());
    expect(host.querySelector("details")?.open).toBe(false);
    expect(render).toHaveBeenCalledOnce();
  } finally {
    act(() => root.unmount());
  }
});
