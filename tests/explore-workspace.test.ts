// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import Workspace from "@/components/explore/Workspace";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("stops a frozen question without resubmitting or accepting a late answer", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const response = Promise.withResolvers<Response>();
  const send = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(() => response.promise);
  vi.stubGlobal("fetch", send);
  const click = (text: string) => act(() => {
    const button = Array.from(host.querySelectorAll("button")).find(b => b.textContent === text);
    expect(button).toBeDefined();
    button!.click();
  });
  try {
    act(() => root.render(createElement(Workspace, { scope: "stop-test" })));
    click("Simplify this");
    click("Ask");
    click("Stop");
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][1].signal?.aborted).toBe(true);
    await act(async () => response.resolve(Response.json({ answer: "Stale answer" })));
    expect(host.textContent).not.toContain("Stale answer");
    expect(host.querySelector("textarea")?.value).toBe("Simplify this");
    expect(host.querySelector("textarea")?.disabled).toBe(false);
  } finally {
    act(() => root.unmount());
    host.remove();
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});
