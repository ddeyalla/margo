// @vitest-environment jsdom
import { createElement as h, act, type ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* The first try to load the drawer code fails. The next one works. The stub drawer takes focus when it gets focusOnOpen. */
const state = vi.hoisted(() => ({ tries: 0 }));
vi.mock("@/components/book/TocDrawer", async () => {
  const react = await import("react");
  if (++state.tries === 1) throw new Error("offline");
  const TocDrawer = ({ focusOnOpen }: { focusOnOpen?: boolean }) => {
    const ref = react.useRef<HTMLElement>(null);
    react.useEffect(() => {
      if (focusOnOpen) ref.current?.focus();
    }, [focusOnOpen]);
    return react.createElement("nav", { ref, id: "drawer", tabIndex: -1 }, "drawer");
  };
  return { TocDrawer };
});

const { TocDrawer } = await import("@/components/book/lazyUi");

const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
});
const props = (docked: boolean) => ({ toc: null, format: "epub", shortcut: "", open: true, docked, onSelect: vi.fn(), onClose: vi.fn() }) as unknown as ComponentProps<typeof TocDrawer>;

describe("the chapters after a failed load and a retry", () => {
  it("gives focus to the floating drawer when the retry works", async () => {
    const container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    roots.push(root);
    await act(async () => root.render(h(TocDrawer, props(false))));
    await vi.waitFor(() => expect(container.textContent).toContain("did not load"));
    const retry = [...container.querySelectorAll("button")].find((button) => button.textContent === "Retry")!;
    await act(async () => retry.click());
    await vi.waitFor(() => expect(container.querySelector("#drawer")).not.toBeNull());
    expect(document.activeElement).toBe(container.querySelector("#drawer"));
  });
});
