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
  it("gives focus back to the given opener when a field inside it had focus first", async () => {
    host = document.createElement("div");
    document.body.append(host);
    const button = document.createElement("button");
    host.append(button);
    const mount = document.createElement("div");
    host.append(mount);
    button.focus();
    root = createRoot(mount);
    /* The input takes focus as it mounts, so the first render sees it and not the button. */
    const Field = () => h("input", { ref: (node: HTMLInputElement | null) => node?.focus() });
    await act(async () => root!.render(h(ModalDialog, { opener: button, onClose() {} }, h(Field))));
    await act(async () => root!.render(null));
    await act(async () => void (await Promise.resolve()));
    expect(document.activeElement).toBe(button);
  });
});
