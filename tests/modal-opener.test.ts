// @vitest-environment jsdom
import { createElement as h, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { ModalDialog } from "@/components/ui/dialog";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* jsdom has no showModal. This stand-in opens the dialog. */
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.setAttribute("open", "");
};

let root: Root | null = null;
let host: HTMLDivElement | null = null;
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
  root = null;
  host = null;
});

describe("ModalDialog opener", () => {
  it("gives focus back to the given opener, not to the field that held focus when the dialog first rendered", async () => {
    host = document.createElement("div");
    document.body.append(host);
    const button = document.createElement("button");
    host.append(button);
    /* The field is outside the dialog and holds focus before the dialog first renders. Without the `opener` prop, the dialog would read it as its opener. */
    const field = document.createElement("input");
    host.append(field);
    field.focus();
    expect(document.activeElement).toBe(field);
    const mount = document.createElement("div");
    host.append(mount);
    root = createRoot(mount);
    await act(async () => root!.render(h(ModalDialog, { opener: button, onClose() {} }, h("p", null, "Body"))));
    /* The field goes away, as the plain search box does when the real dialog replaces it. Then the dialog closes. */
    field.remove();
    await act(async () => root!.render(null));
    await act(async () => void (await Promise.resolve()));
    expect(document.activeElement).toBe(button);
  });
});
