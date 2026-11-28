import { mkdtemp, writeFile, chmod, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createUnique } from "@/lib/server/notes-folder";
import { listNotes } from "@/lib/server/notes";

describe("notes cache and temp files", () => {
  /* Root can read a file with mode 0o000, so the unreadable-file case only holds for other users. */
  it.skipIf(process.getuid?.() === 0)("does not keep a failed read", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "margo-notes-"));
    const file = path.join(dir, "a.md");
    await writeFile(file, "#tagone");
    await chmod(file, 0o000);
    try {
      expect((await listNotes(dir)).tags).toEqual([]);
      await chmod(file, 0o644);
      expect((await listNotes(dir)).tags).toEqual(["tagone"]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("leaves no temp file and does not replace a name", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "margo-notes-"));
    try {
      const one = await createUnique(dir, "n", ".md", "x");
      const two = await createUnique(dir, "n", ".md", "y");
      expect(path.basename(one)).toBe("n.md");
      expect(path.basename(two)).toBe("n 1.md");
      const { readdir } = await import("node:fs/promises");
      expect((await readdir(dir)).sort()).toEqual(["n 1.md", "n.md"]);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
