import { markdown } from "@codemirror/lang-markdown";
import { ensureSyntaxTree } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { describe, expect, it } from "vitest";
import { livePreview } from "@/components/notes/editor/livePreview";

/* The live preview must not throw on odd Markdown. It runs on every key press. */

describe("live preview", () => {
  it("accepts a link with an empty label", () => {
    const state = EditorState.create({ doc: "see [](https://example.com) now", extensions: [markdown(), livePreview] });
    ensureSyntaxTree(state, state.doc.length, 1000);
    expect(() => state.update({ changes: { from: 0, insert: "a " } }).state.field(livePreview)).not.toThrow();
    expect(() => EditorState.create({ doc: "[](x)", extensions: [markdown(), livePreview] }).field(livePreview)).not.toThrow();
  });
});
