import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PATCH } from "@/app/api/settings/route";
import { bookText } from "@/lib/server/search";
import { fitBlocks } from "@/lib/server/quiz/generate";
import { readSettings, saveSettings } from "@/lib/server/settings";
import { mayWriteSummary, writeSummary } from "@/lib/server/tutor/compact";
import type { Provider, TutorEvent } from "@/lib/server/tutor/types";
import { fileBookId } from "@/lib/server/vault";
import { scanLibrary } from "@/lib/server/library";
import type { Thread } from "@/lib/shared/types";
import { makeEpub } from "./fixtures/books";

describe("fitBlocks", () => {
  it("keeps the first block, so one long block is not dropped", () => {
    expect(fitBlocks([{ text: "x".repeat(60_001) }], 60_000)).toHaveLength(1);
  });

  it("thins by length, so blocks of mixed sizes stay near the limit", () => {
    const blocks = Array.from({ length: 100 }, (_, i) => ({ text: "x".repeat(i % 2 ? 10 : 990) }));
    const kept = fitBlocks(blocks, 10_000);
    const size = kept.reduce((sum, block) => sum + block.text.length, 0);
    expect(size).toBeLessThanOrEqual(10_000 + 990);
    /* It must not drop most of the text: a kept set near the limit is at least the limit less one long block. */
    expect(size).toBeGreaterThanOrEqual(10_000 - 990);
    expect(kept[0]).toBe(blocks[0]);
  });
});

describe("a summary that fails", () => {
  const thread = { id: "t-summary", messages: [{ role: "user", content: "Hi", createdAt: "" }], compaction: null } as unknown as Thread;
  const provider = (events: TutorEvent[]): Provider => ({
    id: "api",
    label: "Fake",
    probe: async () => ({ status: "ready", detail: null, version: null }),
    async *run() {
      yield* events;
    },
  });
  const usage = { provider: "api", model: "m", scope: "turn", costScope: "turn", sessionId: null, inputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 1, contextTokens: 2, contextWindow: null, costUsd: 0.1, costBasis: "api" } as const;

  it("keeps the usage that was billed and holds off a retry", async () => {
    const written = await writeSummary(provider([{ type: "usage", usage }, { type: "error", message: "no" }]), { title: "B", author: null }, thread, 1, null, new AbortController().signal);
    expect(written.summary).toBeNull();
    expect(written.usage).toEqual(usage);
    expect(mayWriteSummary(thread.id)).toBe(false);
  });
});

describe("settings", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "margo-settings-tail-"));
    await mkdir(path.join(dir, "data"));
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.stubEnv("BOOKS_DIR", dir);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("keeps both changes when a model and the daily load are saved at once", async () => {
    const patch = (body: unknown) => PATCH(new Request("http://x/api/settings", { method: "PATCH", body: JSON.stringify(body) }));
    await Promise.all([patch({ models: { claude: "claude-sonnet-5-5" } }), patch({ dailyLoad: { newPerDay: 5 } })]);
    const saved = await readSettings();
    expect(saved.models.claude).toBe("claude-sonnet-5-5");
    expect(saved.dailyLoad.newPerDay).toBe(5);
  });

  it("sets a corrupt settings file aside and starts from the defaults", async () => {
    const file = path.join(dir, "data", "settings.json");
    await writeFile(file, "{not json");
    expect((await readSettings()).panelTab).toBe("chat");
    await saveSettings({ panelTab: "notes" });
    expect((await readSettings()).panelTab).toBe("notes");
    expect(await readFile(`${file}.bad`, "utf8")).toBe("{not json");
  });
});

describe("fileBookId", () => {
  it("accepts only the app's own files", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "margo-vault-tail-"));
    const id = "a".repeat(40);
    await writeFile(path.join(dir, "own.md"), `---\nbookId: ${id}\ntitle: T\ngenerated: "x"\n---\n`);
    await writeFile(path.join(dir, "mine.md"), `---\nbookId: ${id}\ntitle: T\n---\n`);
    await writeFile(path.join(dir, "short.md"), `---\nbookId: 123\ngenerated: "x"\n---\n`);
    expect(await fileBookId(path.join(dir, "own.md"))).toBe(id);
    expect(await fileBookId(path.join(dir, "mine.md"))).toBeNull();
    expect(await fileBookId(path.join(dir, "short.md"))).toBeNull();
  });
});

describe("bookText", () => {
  it("shares one extraction between callers and parses the stored file once", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "margo-booktext-"));
    const dataDir = path.join(root, "data");
    await mkdir(dataDir);
    await writeFile(path.join(root, "Rivers.epub"), makeEpub([{ title: "Deltas", paragraphs: ["Silt builds a delta."] }]));
    const [book] = await scanLibrary(root, dataDir);
    const [a, b] = await Promise.all([bookText(book.id, { extract: true, root, dataDir }), bookText(book.id, { extract: true, root, dataDir })]);
    expect(a?.blocks.length).toBeGreaterThan(0);
    expect(b?.blocks).toEqual(a?.blocks);
    const first = await bookText(book.id, { extract: false, root, dataDir });
    const second = await bookText(book.id, { extract: false, root, dataDir });
    expect(second).toBe(first);
  });
});
