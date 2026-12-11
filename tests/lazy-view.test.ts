// @vitest-environment jsdom
import { createElement as h, useLayoutEffect, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLoader, useLoader } from "@/components/ui/lazyLoad";
import { deferTrigger, lazyView, shellHandlers, type ShellProps } from "@/components/ui/lazyView";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* Every mount, so that each is cleaned up, also when a test mounts twice. */
const mounted: { root: ReturnType<typeof createRoot>; container: HTMLDivElement }[] = [];
const mount = async (element: ReturnType<typeof h>) => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted.push({ root, container });
  await act(async () => root.render(element));
  return { root, container };
};
afterEach(() => {
  /* Unmounting takes the loaders off the shared idle list. */
  for (const { root, container } of mounted.splice(0)) {
    act(() => root.unmount());
    container.remove();
  }
  vi.useRealTimers();
});

const press = (target: HTMLElement, type: "pointerdown" | "pointerup") => target.dispatchEvent(new MouseEvent(type, { bubbles: true, button: 0 }));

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

  it("keeps the plain trigger through a press, so the code that arrives inside it ends open", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () => press(container.querySelector<HTMLElement>("#trigger")!, "pointerdown"));
    await act(async () => gate.resolve(Full));
    /* The code is in, but the press is not over: the click must still land on the plain trigger. */
    expect(container.querySelector("[data-shell]")).not.toBeNull();
    await act(async () => {
      press(container.querySelector<HTMLElement>("#trigger")!, "pointerup");
      container.querySelector<HTMLElement>("#trigger")!.click();
    });
    await vi.waitFor(() => expect(container.querySelector("[data-shell]")).toBeNull());
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("true");
  });

  it("opens the popup once when the whole press and click came before the code did", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    const trigger = container.querySelector<HTMLElement>("#trigger")!;
    await act(async () => {
      press(trigger, "pointerdown");
      press(trigger, "pointerup");
      trigger.click();
    });
    /* The code is not in yet: the plain trigger stays. */
    expect(container.querySelector("[data-shell]")).not.toBeNull();
    await act(async () => gate.resolve(Full));
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 10))));
    expect(container.querySelector("[data-shell]")).toBeNull();
    /* The popup is open once. It did not toggle closed. */
    expect(container.querySelectorAll("#trigger")).toHaveLength(1);
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("true");
  });

  it("swaps when a press ends with no click, such as a drag away", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () => press(container.querySelector<HTMLElement>("#trigger")!, "pointerdown"));
    await act(async () => gate.resolve(Full));
    await act(async () => press(document.body, "pointerup"));
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 10))));
    expect(container.querySelector("[data-shell]")).toBeNull();
  });

  it("tells the plain trigger when the load failed", async () => {
    const seen: boolean[] = [];
    const Watching: ComponentType<Props & ShellProps> = (props) => (seen.push(props.failed), h(Shell, props));
    const Trigger = deferTrigger(createLoader<typeof Full>(async () => Promise.reject(new Error("offline"))), Watching);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () => container.querySelector<HTMLElement>("#trigger")!.click());
    expect(seen.at(-1)).toBe(true);
  });

  it("ignores a press with another button, and a press on the real trigger", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    await act(async () =>
      void container.querySelector<HTMLElement>("#trigger")!.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 2 })),
    );
    await act(async () => press(document.body, "pointerup"));
    await act(async () => gate.resolve(Full));
    await vi.waitFor(() => expect(container.querySelector("[data-shell]")).toBeNull());
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("false");
    const real = container.querySelector<HTMLElement>("#trigger")!;
    expect(real.hasAttribute("data-shell")).toBe(false);
    await act(async () => void real.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 })));
    expect(container.querySelector("#trigger")?.getAttribute("data-open")).toBe("false");
  });

  it("holds the plain trigger while a press lasts, then opens the popup once after the click", async () => {
    const gate = deferred<typeof Full>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    const trigger = container.querySelector<HTMLElement>("#trigger")!;
    await act(async () => void trigger.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 })));
    /* The code arrives inside the press: the plain trigger stays, so the click lands on it. */
    await act(async () => gate.resolve(Full));
    expect(container.querySelector("[data-shell]")).not.toBeNull();
    await act(async () => {
      press(trigger, "pointerup");
      trigger.click();
    });
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 10))));
    expect(container.querySelector("[data-shell]")).toBeNull();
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

  it("leaves focus where the real view placed it when it opened on mount", async () => {
    const FullWithField: ComponentType<Props & { defaultOpen?: boolean }> = ({ label, defaultOpen }) => {
      useLayoutEffect(() => {
        if (defaultOpen) document.querySelector<HTMLElement>("#pop-field")?.focus();
      }, [defaultOpen]);
      return h("div", null, h("button", { id: "trigger", type: "button" }, label), defaultOpen ? h("input", { id: "pop-field" }) : null);
    };
    const gate = deferred<typeof FullWithField>();
    const Trigger = deferTrigger(createLoader(() => gate.promise), Shell);
    const { container } = await mount(h(Trigger, { label: "Aa" }));
    const button = container.querySelector<HTMLElement>("#trigger")!;
    button.focus();
    await act(async () => button.click());
    await act(async () => gate.resolve(FullWithField));
    expect(document.activeElement).toBe(container.querySelector("#pop-field"));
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

describe("useLoader after an earlier failure", () => {
  it("does not show the old failure to a view that mounts and retries", async () => {
    const loader = createLoader<ComponentType<Props>>(async () => Promise.reject(new Error("offline")));
    await loader.load().catch(() => {});
    expect(loader.state().failed).toBe(true);
    const seen: boolean[] = [];
    const View = () => {
      seen.push(useLoader(loader).failed);
      return null;
    };
    /* A new mount starts its retry, and that retry fails again. */
    await mount(h(View));
    /* The first render, before the retry started, is not a failure. */
    expect(seen[0]).toBe(false);
    await vi.waitFor(() => expect(seen.at(-1)).toBe(true));
  });
});
