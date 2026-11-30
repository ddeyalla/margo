// @vitest-environment jsdom
import { createElement as h, act, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lazyReader } from "@/components/book/LazyReader";
import { createLoader } from "@/components/ui/lazyLoad";
import type { ReaderProps } from "@/components/reader/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  container?.remove();
  container = null;
});

describe("lazyReader", () => {
  it("shows the reader when a new mount retries after a failed load, with no error", async () => {
    let calls = 0;
    let finish!: (view: ComponentType<ReaderProps>) => void;
    const loader = createLoader<ComponentType<ReaderProps>>(async () => {
      if (++calls === 1) throw new Error("offline");
      return new Promise((resolve) => (finish = resolve));
    });
    const Reader = lazyReader<ReaderProps>(loader);
    const onError = vi.fn();
    const props = { onError } as unknown as ReaderProps;
    const mount = async () => {
      container = document.createElement("div");
      document.body.append(container);
      const root = createRoot(container);
      roots.push(root);
      await act(async () => root.render(h(Reader, props)));
      return root;
    };

    const first = await mount();
    expect(onError).toHaveBeenCalledTimes(1);
    await act(async () => first.unmount());
    container!.remove();
    onError.mockClear();

    await mount();
    expect(onError).not.toHaveBeenCalled();
    await act(async () => finish(() => h("b", { id: "reader" })));
    expect(container!.querySelector("#reader")).not.toBeNull();
    expect(onError).not.toHaveBeenCalled();
  });

  it("says the reader is there when its code arrives after the first render, and not when it was there at once", async () => {
    let finish!: (view: ComponentType<ReaderProps>) => void;
    const loader = createLoader<ComponentType<ReaderProps>>(() => new Promise((resolve) => (finish = resolve)));
    const Reader = lazyReader<ReaderProps>(loader);
    const onAttach = vi.fn();
    container = document.createElement("div");
    document.body.append(container);
    const root = createRoot(container);
    roots.push(root);
    await act(async () => root.render(h(Reader, { onAttach, onError: vi.fn() } as unknown as ReaderProps)));
    expect(onAttach).not.toHaveBeenCalled();
    await act(async () => finish(() => h("b", { id: "reader" })));
    expect(onAttach).toHaveBeenCalledTimes(1);
    expect(container.querySelector("#reader")).not.toBeNull();
    /* A reader mounted after the loader finished is there at once: it says nothing. */
    const second = vi.fn();
    const other = document.createElement("div");
    document.body.append(other);
    const otherRoot = createRoot(other);
    roots.push(otherRoot);
    await act(async () => otherRoot.render(h(Reader, { onAttach: second, onError: vi.fn() } as unknown as ReaderProps)));
    expect(other.querySelector("#reader")).not.toBeNull();
    expect(second).not.toHaveBeenCalled();
    other.remove();
  });
});
