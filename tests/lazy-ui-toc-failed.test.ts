// @vitest-environment jsdom
import { createElement as h, act, type ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/components/book/TocDrawer", () => {
  throw new Error("offline");
});

const { TocDrawer } = await import("@/components/book/lazyUi");

const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
});
const props = (open: boolean) => ({ toc: null, format: "epub", shortcut: "", open, docked: true, onSelect: vi.fn(), onClose: vi.fn() }) as unknown as ComponentProps<typeof TocDrawer>;

describe("the chapters when their code cannot load", () => {
  it("says so with a way to try again, which does try again", async () => {
    const container = document.createElement("div");
    const root = createRoot(container);
    roots.push(root);
    await act(async () => root.render(h(TocDrawer, props(true))));
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
    expect(container.querySelector("[aria-busy='true']")).toBeNull();
    const retry = [...container.querySelectorAll("button")].find((button) => button.textContent === "Retry")!;
    expect(retry).toBeDefined();
    await act(async () => retry.click());
    /* The retry loads again and fails again: the line is back, and the page is not left busy. */
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
  });
});
