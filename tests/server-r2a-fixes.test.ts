import { mkdir, mkdtemp, readFile, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as quizzes } from "@/app/api/books/[bookId]/quizzes/route";
import { cachedGlance } from "@/lib/server/glance";
import { libraryEntriesAfterIndex } from "@/lib/server/courses/planner";
import {
  readSettings,
  saveSettings,
  settingsRecovered,
} from "@/lib/server/settings";
import { mayWriteSummary, writeSummary } from "@/lib/server/tutor/compact";
import { bookText, searchFile, searchLibrary } from "@/lib/server/search";
import { scanLibrary } from "@/lib/server/library";
import type { Provider } from "@/lib/server/tutor/types";
import type { Thread } from "@/lib/shared/types";
import { makeEpub } from "./fixtures/books";

const waitFor = async (check: () => Promise<boolean>) => {
  for (let i = 0; i < 100; i++) {
    if (await check()) return;
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  throw new Error("Timed out.");
};

describe("search files of the older version", () => {
  it("serves a v1 file at once and rebuilds it as v2 in the background", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "margo-v1-"));
    const dataDir = path.join(root, "data");
    await mkdir(path.join(dataDir, "search"), { recursive: true });
    await writeFile(
      path.join(root, "Rivers.epub"),
      makeEpub([{ title: "Deltas", paragraphs: ["Silt builds a delta."] }]),
    );
    const [book] = await scanLibrary(root, dataDir);
    await searchLibrary("", { root, dataDir });
    await waitFor(async () =>
      (
        await readFile(searchFile(dataDir, book.id), "utf8").catch(() => "")
      ).includes('"version":2'),
    );
    /* Make the stored file look like one written by the older version, with text only the old file has. */
    const stored = JSON.parse(
      await readFile(searchFile(dataDir, book.id), "utf8"),
    );
    stored.version = 1;
    stored.blocks = stored.blocks.map((block: { t: string }) => ({
      ...block,
      t: "Legacyword marker",
    }));
    await writeFile(searchFile(dataDir, book.id), JSON.stringify(stored));

    const text = await bookText(book.id, { extract: false, root, dataDir });
    expect(text?.blocks[0]?.text).toBe("Legacyword marker");
    const found = await searchLibrary("legacyword", { root, dataDir });
    expect(found.books.length).toBe(1);
    await found.building;
    await waitFor(
      async () =>
        JSON.parse(await readFile(searchFile(dataDir, book.id), "utf8"))
          .version === 2,
    );
    expect(
      JSON.stringify(
        (await bookText(book.id, { extract: false, root, dataDir }))?.blocks,
      ),
    ).not.toContain("Legacyword");
  });
});

describe("the planner wait", () => {
  it("returns the entries as they are when no book lacks chapters", async () => {
    const entries = [
      { id: "a".repeat(40), title: "T", author: null, chapters: ["One"] },
    ] as never;
    expect(await libraryEntriesAfterIndex(entries, 10)).toBe(entries);
  });
});

describe("glance cache", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "margo-glance-r2a-"));
    vi.stubEnv("BOOKS_DIR", dir);
    vi.stubEnv("DATA_DIR", path.join(dir, "data"));
    await mkdir(path.join(dir, "data", "glances"), { recursive: true });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("falls back to the answer saved for the term alone", async () => {
    await writeFile(
      path.join(dir, "data", "glances", "book-a.json"),
      JSON.stringify({ attention: "old answer" }),
    );
    expect(await cachedGlance("book-a", "Attention", "Some sentence.")).toBe(
      "old answer",
    );
    expect(await cachedGlance("book-a", "Other", "Some sentence.")).toBeNull();
  });

  it("does not read an unreadable file as empty, and does not save over it", async () => {
    const file = path.join(dir, "data", "glances", "book-b.json");
    await writeFile(file, "{broken");
    expect(await cachedGlance("book-b", "x", "s")).toBeNull();
    expect(await readFile(file, "utf8")).toBe("{broken");
  });
});

describe("quiz labels", () => {
  it("does not refuse a chapter with more than 200 labels", async () => {
    const source = await readFile(
      path.join(process.cwd(), "app/api/books/[bookId]/quizzes/route.ts"),
      "utf8",
    );
    expect(source).toContain(".slice(0, 200)");
    expect(source).not.toContain("at most 200 labels");
    expect(typeof quizzes).toBe("function");
  });
});

describe("a failed summary", () => {
  const thread = {
    id: "t-r2a",
    messages: [{ role: "user", content: "Hi", createdAt: "" }],
    compaction: null,
  } as unknown as Thread;
  const failing: Provider = {
    id: "api",
    label: "Fake",
    probe: async () => ({ status: "ready", detail: null, version: null }),
    async *run() {
      yield { type: "error", message: "no" };
    },
  };

  it("holds off a retry, unless the thread is near the window or has grown", async () => {
    await writeSummary(
      failing,
      { title: "B", author: null },
      thread,
      1,
      null,
      new AbortController().signal,
      new Map(),
      160_000,
    );
    expect(mayWriteSummary(thread.id)).toBe(false);
    expect(mayWriteSummary(thread.id, 165_000)).toBe(false);
    expect(mayWriteSummary(thread.id, 185_000)).toBe(true);
    expect(mayWriteSummary(thread.id, 205_000)).toBe(true);
  });
});

describe("a corrupt settings file twice", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "margo-settings-r2a-"));
    await mkdir(path.join(dir, "data"));
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.stubEnv("BOOKS_DIR", dir);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("keeps the first .bad file and flags the reset", async () => {
    const file = path.join(dir, "data", "settings.json");
    await writeFile(file, "{first");
    await readSettings();
    await writeFile(file, "{second");
    await saveSettings({ panelTab: "notes" });
    expect(await readFile(`${file}.bad`, "utf8")).toBe("{first");
    const names = await readdir(path.join(dir, "data"));
    expect(names.filter((name) => name.endsWith(".bad")).length).toBe(2);
    expect(settingsRecovered()).toBe(true);
  });
});
