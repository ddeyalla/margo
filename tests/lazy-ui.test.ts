// @vitest-environment jsdom
import { createElement as h, act, type ComponentProps } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const gate = vi.hoisted(() => {
  let open!: () => void;
  const opened = new Promise<void>((resolve) => (open = resolve));
  return { opened, open };
});

/* The chapters code waits for the gate. The opening notice code never loads. */
vi.mock("@/components/book/TocDrawer", async () => {
  await gate.opened;
  return { TocDrawer: (props: { open: boolean; focusOnOpen?: boolean }) => h("i", { id: "toc", "data-open": String(props.open), "data-focus": String(!!props.focusOnOpen) }) };
});
vi.mock("@/components/book/OpeningNotice", () => {
  throw new Error("offline");
});

const { TocDrawer, OpeningNotice } = await import("@/components/book/lazyUi");

const roots: ReturnType<typeof createRoot>[] = [];
const mount = async (element: ReturnType<typeof h>) => {
  const container = document.createElement("div");
  const root = createRoot(container);
  roots.push(root);
  await act(async () => root.render(element));
  return { root, container };
};
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
});

const tocProps = (open: boolean) => ({ toc: null, format: "epub", shortcut: "", open, docked: true, onSelect: vi.fn(), onClose: vi.fn() }) as unknown as ComponentProps<typeof TocDrawer>;

describe("the opening notice when its code cannot load", () => {
  it("closes itself, and then ends its exit, so nothing stays held", async () => {
    const onClose = vi.fn();
    const onLeft = vi.fn();
    const base = { notice: { resume: null, due: 1 }, tutorReady: true, onRecap: vi.fn(), onReview: vi.fn(), onClose, onLeft };
    const { root } = await mount(h(OpeningNotice, { ...base, leaving: false }));
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onLeft).not.toHaveBeenCalled();
    await act(async () => root.render(h(OpeningNotice, { ...base, leaving: true })));
    expect(onLeft).toHaveBeenCalled();
  });
});

describe("the chapters while their code loads", () => {
  it("passes on an open request made during the load, and not a column restored open", async () => {
    const restored = await mount(h(TocDrawer, tocProps(true)));
    const asked = await mount(h(TocDrawer, tocProps(false)));
    await act(async () => asked.root.render(h(TocDrawer, tocProps(true))));
    expect(asked.container.querySelector("[aria-busy='true']")).not.toBeNull();
    await act(async () => gate.open());
    await vi.waitFor(() => expect(asked.container.querySelector("#toc")).not.toBeNull());
    expect(asked.container.querySelector("#toc")?.getAttribute("data-focus")).toBe("true");
    expect(restored.container.querySelector("#toc")?.getAttribute("data-focus")).toBe("false");
  });
});
