// @vitest-environment jsdom
import { act, createElement, createRef, StrictMode, type Ref } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLazyHandle, type MarkdownEditorHandle } from "@/components/notes/editor/lazyHandle";
import { MarkdownEditor } from "@/components/notes/editor/MarkdownEditor";
import type { EditorHost } from "@/components/notes/editor/host";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
/* jsdom has no layout. CodeMirror measures with these, so give them empty answers. */
Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect ??= () => new DOMRect();

const host = {} as EditorHost;
let root: Root | null = null;
let box: HTMLElement | null = null;

const mount = (props: { initialText: string; handle: Ref<MarkdownEditorHandle>; onChange?: (text: string) => void }, strict = false) => {
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  const editor = createElement(MarkdownEditor, { host, label: "Note", onChange: () => undefined, ...props });
  act(() => root!.render(strict ? createElement(StrictMode, null, editor) : editor));
};

afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
  root = null;
  box = null;
});

describe("the real editor with its handle", () => {
  it("has a view the moment the handle is given out: the editor DOM holds the note's text in that callback", () => {
    /* `getText` falls back to the initial text when there is no view, so it cannot tell. The rendered editor can. */
    const seen: string[] = [];
    const handle = (real: MarkdownEditorHandle | null) => {
      if (real) seen.push(box?.querySelector(".cm-content")?.textContent ?? "");
    };
    mount({ initialText: "old text", handle });
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((text) => text === "old text")).toBe(true);
  });

  it("applies a setText that was queued before mount, and reports no edit for it", () => {
    const { handle, attach } = createLazyHandle("old text");
    handle.setText("fresh from disk");
    expect(handle.getText()).toBe("fresh from disk");
    const onChange = vi.fn();
    mount({ initialText: "old text", handle: attach, onChange });
    expect(handle.getText()).toBe("fresh from disk");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("keeps a setText that was queued before mount when StrictMode builds the view twice", () => {
    const { handle, attach } = createLazyHandle("old text");
    handle.setText("fresh from disk");
    const onChange = vi.fn();
    mount({ initialText: "old text", handle: attach, onChange }, true);
    expect(handle.getText()).toBe("fresh from disk");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("works through a plain ref too", () => {
    const ref = createRef<MarkdownEditorHandle>();
    mount({ initialText: "abc", handle: ref });
    expect(ref.current?.getText()).toBe("abc");
    act(() => ref.current?.setText("xyz"));
    expect(ref.current?.getText()).toBe("xyz");
  });
});
