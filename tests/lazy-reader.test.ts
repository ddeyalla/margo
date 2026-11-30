// @vitest-environment jsdom
import { createElement as h, act, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lazyReader } from "@/components/book/LazyReader";
import { createLoader } from "@/components/ui/lazyLoad";
import type { ReaderProps } from "@/components/reader/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
afterEach(() => {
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
});
