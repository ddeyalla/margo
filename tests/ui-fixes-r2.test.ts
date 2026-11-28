import { describe, expect, it } from "vitest";
import { LINE_START } from "@/components/notes/editor/completions";

describe("slash commands: what counts as the start of a line", () => {
  it.each(["", "  ", "- ", "* ", "1. ", "12. ", "> ", "- [ ] ", "- [x] ", "> - "])("accepts %j", (before) => {
    expect(LINE_START.test(before)).toBe(true);
  });
  it.each(["text ", "a - ", "-", "see 1. "])("rejects %j", (before) => {
    expect(LINE_START.test(before)).toBe(false);
  });
});
