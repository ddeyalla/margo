// @vitest-environment jsdom
import { createElement as h, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLoader } from "@/components/ui/lazyLoad";
import { deferTrigger, lazyView, shellHandlers, type ShellProps } from "@/components/ui/lazyView";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement | null = null;
const mount = async (element: ReturnType<typeof h>) => {
  container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  await act(async () => root.render(element));
  return { root, container };
};
afterEach(() => {
  container?.remove();
  container = null;
  vi.useRealTimers();
});

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => ((resolve = res), (reject = rej)));
  return { promise, resolve, reject };
};

type Props = { label: string };
const Shell: ComponentType<Props & ShellProps> = (props) => h("button", { id: "trigger", "data-shell": "", ...shellHandlers(props) }, props.label);
const Full: ComponentType<Props & { defaultOpen?: boolean }> = (props) => h("button", { id: "trigger", "data-open": String(!!props.defaultOpen) }, props.label);

describe("deferTrigger", () => {
  it("shows the plain trigger until the code arrives, then the real one", async () => {
    vi.useFakeTimers();
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    expect(container.querySelector("[data-shell]")?.textContent).toBe("Aa");
    /* No idle callback here: the load starts after a short wait. */
    await act(async () => void vi.advanceTimersByTime(1000));
    await act(async () => gate.resolve(Full));
    expect(container.querySelector("[data-shell]")).toBeNull();
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("false");
  });

  it("opens the popup when a click came before the code did", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () => container.querySelector<HTMLElement>("#trigger")!.click());
    await act(async () => gate.resolve(Full));
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("true");
  });

  it("forgets a click that waited too long", async () => {
    vi.useFakeTimers();
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () => container.querySelector<HTMLElement>("#trigger")!.click());
    await act(async () => void vi.advanceTimersByTime(5000));
    await act(async () => gate.resolve(Full));
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("false");
  });

  it("keeps the plain trigger when the load fails, and loads again on the next click", async () => {
    let calls = 0;
    const loader = createLoader(async () => {
      if (++calls === 1) throw new Error("offline");
      return Full;
    });
    const Trigger = deferTrigger(loader, Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () => container.querySelector<HTMLElement>("#trigger")!.click());
    expect(container.querySelector("[data-shell]")).not.toBeNull();
    await act(async () => container.querySelector<HTMLElement>("#trigger")!.click());
    expect(container.querySelector("[data-shell]")).toBeNull();
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("true");
  });

  it("gives focus back to the trigger when it was focused during the swap", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    container.querySelector<HTMLElement>("#trigger")!.focus();
    await act(async () => gate.resolve(Full));
    expect(document.activeElement).toBe(container.querySelector("#trigger"));
  });
});

describe("lazyView", () => {
  it("shows the fallback, then the view, and keeps the fallback when the load fails", async () => {
    const gate = deferred<ComponentType<{ text: string }>>();
    const View = lazyView(createLoader(() => gate.promise), h("i", { id: "wait" }));
    const { container } = await mount(h(View, { text: "hello" }));
    expect(container.querySelector("#wait")).not.toBeNull();
    await act(async () => gate.resolve((props) => h("b", { id: "done" }, props.text)));
    expect(container.querySelector("#done")?.textContent).toBe("hello");

    const failing = deferred<ComponentType<{ text: string }>>();
    const Broken = lazyView(createLoader(() => failing.promise), h("i", { id: "wait2" }));
    const second = await mount(h(Broken, { text: "x" }));
    await act(async () => failing.reject(new Error("offline")));
    expect(second.container.querySelector("#wait2")).not.toBeNull();
  });
});
