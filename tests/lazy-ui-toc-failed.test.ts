// @vitest-environment jsdom
import { createElement as h, act, type ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* Counts the tries to load the drawer code. Each try fails. */
const tries = vi.hoisted(() => ({ count: 0 }));
vi.mock("@/components/book/TocDrawer", () => {
  tries.count++;
  throw new Error("offline");
});

const { TocDrawer } = await import("@/components/book/lazyUi");

const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
});
const props = (open: boolean, docked = true, onClose = vi.fn()) => ({ toc: null, format: "epub", shortcut: "", open, docked, onSelect: vi.fn(), onClose }) as unknown as ComponentProps<typeof TocDrawer>;
const mount = async (element: ReturnType<typeof h>) => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  roots.push(root);
  await act(async () => root.render(element));
  return { container, root };
};

describe("the chapters when their code cannot load", () => {
  it("says so with a way to try again, which does try again", async () => {
    const { container } = await mount(h(TocDrawer, props(true)));
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
    expect(container.querySelector("[aria-busy='true']")).toBeNull();
    const retry = [...container.querySelectorAll("button")].find((button) => button.textContent === "Retry")!;
    expect(retry).toBeDefined();
    const before = tries.count;
    await act(async () => retry.click());
    /* The retry loads again and fails again: the line is back, and the page is not left busy. */
    await vi.waitFor(() => expect(tries.count).toBe(before + 1));
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
  });

  it("tries again when the reader opens the chapters after a failed load", async () => {
    const { container, root } = await mount(h(TocDrawer, props(false)));
    await vi.waitFor(() => expect(tries.count).toBeGreaterThan(0));
    await new Promise((resolve) => setTimeout(resolve, 20));
    const before = tries.count;
    await act(async () => root.render(h(TocDrawer, props(true, false))));
    await vi.waitFor(() => expect(tries.count).toBe(before + 1));
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
  });

  it("closes the floating column by its button, by Escape and by a click outside, and puts focus on Retry", async () => {
    const onClose = vi.fn();
    const { container } = await mount(h(TocDrawer, props(true, false, onClose)));
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
    const retry = [...container.querySelectorAll("button")].find((button) => button.textContent === "Retry")!;
    expect(document.activeElement).toBe(retry);
    await act(async () => container.querySelector<HTMLButtonElement>("button[aria-label^='Close chapters']")!.click());
    expect(onClose).toHaveBeenCalledTimes(1);
    await act(async () => void retry.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })));
    expect(onClose).toHaveBeenCalledTimes(2);
    await act(async () => void document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
