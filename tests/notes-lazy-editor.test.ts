import { describe, expect, it, vi } from "vitest";
import { createLazyHandle, type MarkdownEditorHandle } from "@/components/notes/editor/lazyHandle";
import { editNote, NoteSession, type NoteApi, type NoteEvents } from "@/components/notes/noteSession";

const fakeEditor = (): MarkdownEditorHandle & { calls: string[] } => {
  const calls: string[] = [];
  return { calls, setText: (t) => void calls.push(`set:${t}`), getText: () => "real", focus: () => void calls.push("focus") };
};

describe("lazy editor handle", () => {
  it("answers with the start text before the editor mounts, and never throws", () => {
    const { handle } = createLazyHandle("start");
    expect(handle.getText()).toBe("start");
    expect(() => handle.focus()).not.toThrow();
  });

  it("keeps the last setText and focus, and runs them once on attach", () => {
    const { handle, attach } = createLazyHandle("start");
    handle.setText("a");
    handle.setText("b");
    expect(handle.getText()).toBe("b");
    handle.focus();
    const editor = fakeEditor();
    attach(editor);
    expect(editor.calls).toEqual(["set:b", "focus"]);
    attach(null);
    attach(editor);
    expect(editor.calls).toEqual(["set:b", "focus"]);
  });

  it("forwards to the editor after attach", () => {
    const { handle, attach } = createLazyHandle("start");
    const editor = fakeEditor();
    attach(editor);
    handle.setText("c");
    expect(editor.calls).toEqual(["set:c"]);
    expect(handle.getText()).toBe("real");
  });
});

describe("saving before the editor mounts", () => {
  const setup = () => {
    const save = vi.fn(async () => ({ state: "saved" as const, hash: "h2" }));
    const api: NoteApi = { save, change: async () => undefined, open: async () => null };
    const events: NoteEvents = { replace: vi.fn(), status: vi.fn(), conflict: vi.fn(), gone: vi.fn() };
    const session = new NoteSession("a.md", { text: "hello", hash: "h1" }, api, events);
    return { save, session, events };
  };

  it("never saves a note nobody edited, even after flush", async () => {
    const { save, session } = setup();
    expect(session.dirty).toBe(false);
    expect(session.unsaved()).toBeNull();
    expect(await session.flush()).toBe(true);
    expect(save).not.toHaveBeenCalled();
  });

  it("ignores an edit from an editor of another note", async () => {
    const { save, session } = setup();
    editNote(session, "b.md", "text of b");
    expect(session.dirty).toBe(false);
    await session.flush();
    expect(save).not.toHaveBeenCalled();
    editNote(null, "a.md", "x");
  });

  it("takes an edit from the editor of its own note", async () => {
    const { save, session } = setup();
    editNote(session, "a.md", "hello!");
    await session.flush();
    expect(save).toHaveBeenCalledWith("a.md", "hello!", "h1");
  });
});
