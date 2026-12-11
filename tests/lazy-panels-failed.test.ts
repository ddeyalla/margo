// @vitest-environment jsdom
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.setAttribute("open", "");
};

const state = vi.hoisted(() => ({ failSheet: true, failTab: true }));

vi.mock("@/components/book/FocusRecap", () => {
  if (state.failSheet) throw new Error("offline");
  return { FocusRecap: () => h("div", { id: "real-recap" }, "Recap") };
});
vi.mock("@/components/chat/ChatTab", () => {
  if (state.failTab) throw new Error("offline");
  return { ChatTab: () => h("div", { id: "real-chat" }, "Chat") };
});

const { FocusRecap, ChatTab } = await import("@/components/book/lazyPanels");

const roots: ReturnType<typeof createRoot>[] = [];
const hosts: HTMLElement[] = [];
const mount = async (element: ReturnType<typeof h>) => {
  const host = document.createElement("div");
  document.body.append(host);
  hosts.push(host);
  const root = createRoot(host);
  roots.push(root);
  await act(async () => root.render(element));
  return { root, host };
};

afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  for (const host of hosts.splice(0)) host.remove();
});

describe("lazy sheets and tabs when loading fails", () => {
  it("shows a failure notice with Retry on a lazy sheet and loads on retry", async () => {
    const { host } = await mount(
      h(FocusRecap, { minutes: 10, early: false, askBlocked: null, onAsk: vi.fn(), onSkip: vi.fn() }),
    );
    await vi.waitFor(() => expect(host.querySelector("[role='status']")?.textContent).toContain("Could not load"));
    const retry = Array.from(host.querySelectorAll("button")).find((button) => button.textContent === "Retry");
    expect(retry).toBeDefined();
    state.failSheet = false;
    await act(async () => retry!.click());
    await vi.waitFor(() => expect(host.querySelector("#real-recap")).not.toBeNull());
  });

  it("shows a failure notice with Retry on a lazy panel tab and loads on retry", async () => {
    const { host } = await mount(h(ChatTab, {} as never));
    await vi.waitFor(() => expect(host.querySelector("[role='status']")?.textContent).toContain("Could not load"));
    const retry = Array.from(host.querySelectorAll("button")).find((button) => button.textContent === "Retry");
    expect(retry).toBeDefined();
    state.failTab = false;
    await act(async () => retry!.click());
    await vi.waitFor(() => expect(host.querySelector("#real-chat")).not.toBeNull());
  });
});
