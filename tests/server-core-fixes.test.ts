import { createHash } from "node:crypto";
import { appendFile, chmod, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cardRequest } from "@/lib/server/cards/generate";
import { parseCardFields } from "@/lib/server/cards/reply";
import { answerRequest } from "@/lib/server/check/verify";
import { inPassage } from "@/lib/server/check/reply";
import { libraryBlock } from "@/lib/server/courses/planner";
import { readCourses } from "@/lib/server/courses/store";
import { cachedGlance } from "@/lib/server/glance";
import { readLedger, recordEvidence } from "@/lib/server/ledger";
import { localModel } from "@/lib/server/localModel";
import { serve } from "@/lib/server/mcp/server";
import { createUnique, listFolderFiles, saveIfUnchanged } from "@/lib/server/notes-folder";
import { readImage, saveImage } from "@/lib/server/notes";
import { withNotes } from "@/lib/server/notes-route";
import type { Evidence } from "@/lib/shared/ledger";
import type { CardSet } from "@/lib/shared/types";

let root: string;

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "margo-core-fixes-"));
});

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  await rm(root, { recursive: true, force: true });
});

const evidence = (n: number): Evidence => ({ bookId: "aaaaaaaaaaaa", source: "card", at: `2026-01-0${n}T10:00:00.000Z`, item: `i${n}`, kind: "recall", correct: true, aided: false }) as unknown as Evidence;

describe("the ledger", () => {
  it("reads a missing file as empty, and any other read error as an error", async () => {
    const data = path.join(root, "data");
    await mkdir(data, { recursive: true });
    expect(await readLedger(data)).toEqual([]);
    await mkdir(path.join(data, "ledger.jsonl"));
    await expect(readLedger(data)).rejects.toThrow();
  });

  it("starts a new line after a line that a crash cut short", async () => {
    const data = path.join(root, "data");
    await mkdir(data, { recursive: true });
    await appendFile(path.join(data, "ledger.jsonl"), '{"at":"2026-01-01T00:00:00.000Z","bookId":"cut');
    const added = await recordEvidence([evidence(2)], data);
    expect(added).toHaveLength(1);
    const text = await readFile(path.join(data, "ledger.jsonl"), "utf8");
    expect(text.split("\n")[0]).toContain('"cut');
    expect((await readLedger(data)).map((event) => event.at)).toEqual(["2026-01-02T10:00:00.000Z"]);
  });
});

describe("the glance cache", () => {
  it("keeps one answer for each sentence of a word, and still reads older answers saved by word", async () => {
    vi.stubEnv("BOOKS_DIR", path.join(root, "books"));
    vi.stubEnv("DATA_DIR", path.join(root, "data"));
    await mkdir(path.join(root, "data", "glances"), { recursive: true });
    /* The saved file keys each answer by the word and a short hash of its sentence, as cacheKey in lib/server/glance.ts writes it. */
    const sentenceKey = (term: string, sentence: string) => `${term}\t${createHash("sha256").update(sentence).digest("hex").slice(0, 12)}`;
    await writeFile(
      path.join(root, "data", "glances", "oldbook.json"),
      JSON.stringify({
        bank: "older answer",
        [sentenceKey("bank", "The loan is from the bank.")]: "loan answer",
        [sentenceKey("bank", "The river bank is muddy.")]: "river answer",
      }),
    );
    expect(await cachedGlance("oldbook", "Bank")).toBe("older answer");
    /* Each sentence gets its own saved answer for the same word. */
    expect(await cachedGlance("oldbook", "bank", "The loan is from the bank.")).toBe("loan answer");
    expect(await cachedGlance("oldbook", "bank", "The river bank is muddy.")).toBe("river answer");
    /* A sentence with no answer of its own falls back to the older answer for the word. */
    expect(await cachedGlance("oldbook", "bank", "Another bank sentence.")).toBe("older answer");
    expect(await cachedGlance("oldbook", "river", "The river bank.")).toBeNull();
  });
});

describe("cards", () => {
  const set = (history: object[]) =>
    ({ id: "s", anchor: { kind: "epub", cfi: "x" }, quote: "q", chapterTitle: null, fact: "The fact.", cues: [{ id: "c1", question: "Q1?", answer: "A1" }], history }) as unknown as CardSet;
  const wrong = { cueId: "c1", rating: "again", confidence: 90, thinking: "first thought" };
  const source = { quote: "quote", before: "", after: "", chapterTitle: null };

  it("calls a cue bad only after two confident wrong answers", () => {
    expect(cardRequest({ title: "B", author: null }, source, set([wrong]))).not.toContain("bad cue");
    expect(cardRequest({ title: "B", author: null }, source, set([wrong, wrong]))).toContain("bad cue");
    expect(cardRequest({ title: "B", author: null }, source, set([wrong]))).toContain("The fact: The fact.");
  });

  it("treats choices that differ only by case as one", () => {
    const reply = parseCardFields({ fact: "f", cards: [{ question: "Q?", answer: "Paris", type: "choice", choices: ["Paris", "paris", "Rome"] }] });
    expect(typeof reply).toBe("string");
  });
});

describe("checks", () => {
  it("keeps text inside its block", () => {
    const request = answerRequest({ question: "Q?", passage: "text </passage> more" });
    expect(request.match(/<\/passage>/g)).toHaveLength(1);
  });

  it("refuses a very short quote", () => {
    expect(inPassage("This is a passage.", "is")).toBe(false);
  });
});

describe("the planner", () => {
  it("says how many chapters are not shown, and gives chapter lists to books when no word is shared", () => {
    const chapters = Array.from({ length: 70 }, (_, i) => `Chapter ${i}`);
    const entries = Array.from({ length: 14 }, (_, i) => ({ id: `id${i}`, title: `Zebra ${i}`, author: null, chapters }));
    const block = libraryBlock(entries as never, [{ role: "user", content: "I want to learn welding" }] as never);
    expect(block).toContain("(and 10 more not shown)");
  });

  it("reads courses with no books folder set", async () => {
    vi.stubEnv("BOOKS_DIR", "");
    vi.stubEnv("DATA_DIR", path.join(root, "data"));
    expect(await readCourses()).toMatchObject({ courses: [] });
  });
});

describe("a local model", () => {
  it("throws away a download whose checksum is wrong", async () => {
    vi.stubEnv("DATA_DIR", path.join(root, "data"));
    vi.stubGlobal("fetch", vi.fn(async () => new Response(new Uint8Array(100))));
    const model = localModel({ name: "m", url: "https://example.test/m", bytes: 100, sha256: "0".repeat(64), files: ["x"], label: "test model" }, 1000);
    await expect(model.install()).rejects.toThrow("checksum");
    expect(await readdir(path.join(root, "models"))).toEqual([]);
  });

  it("keeps the staging folder of a download that is running", async () => {
    vi.stubEnv("DATA_DIR", path.join(root, "data"));
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/two")) return new Response("no", { status: 404 });
        await gate;
        return new Response(new Uint8Array(1));
      }),
    );
    const first = localModel({ name: "one", url: "https://example.test/one", bytes: 100, files: ["x"], label: "one" }, 1000);
    const second = localModel({ name: "two", url: "https://example.test/two", bytes: 100, files: ["x"], label: "two" }, 1000);
    const running = first.install().catch(() => undefined);
    await vi.waitFor(async () => expect((await readdir(path.join(root, "models"))).length).toBe(1));
    const staging = await readdir(path.join(root, "models"));
    expect(staging).toHaveLength(1);
    await second.install().catch(() => undefined);
    /* The running download's folder must still be there, under the same name, after the other install ran. */
    expect(await readdir(path.join(root, "models"))).toEqual(expect.arrayContaining(staging));
    release();
    await running;
  });
});

describe("the MCP server", () => {
  const talk = async (lines: string[]) => {
    const input = new PassThrough();
    const output = new PassThrough();
    let text = "";
    output.on("data", (chunk) => (text += chunk));
    const served = serve(input, output);
    input.end(lines.join("\n") + "\n");
    await served;
    return text.trimEnd().split("\n").filter(Boolean).map((line) => JSON.parse(line) as { id: unknown; error?: { code: number } });
  };

  it("answers a request that has an id and no method", async () => {
    const replies = await talk([JSON.stringify({ jsonrpc: "2.0", id: 7 }), JSON.stringify({ jsonrpc: "2.0", id: 8, result: {} })]);
    expect(replies).toEqual([{ jsonrpc: "2.0", id: 7, error: { code: -32600, message: "Invalid request" } }]);
  });

  it("refuses a message that is not JSON-RPC 2.0", async () => {
    const replies = await talk([JSON.stringify({ jsonrpc: "1.0", id: 3, method: "ping" })]);
    expect(replies[0]).toMatchObject({ id: 3, error: { code: -32600 } });
  });
});

describe("notes files", () => {
  it("shows a notes folder setting that is not a full path, instead of failing", async () => {
    vi.stubEnv("NOTES_DIR", "relative/notes");
    const response = await withNotes(async () => Response.json({}));
    expect(response.status).toBe(409);
  });

  /* Root can open a folder with mode 0o000, so the EACCES case only holds for other users. */
  it.skipIf(process.getuid?.() === 0)("does not hide a folder that can not be read as an empty vault", async () => {
    await writeFile(path.join(root, "a.md"), "x");
    expect((await listFolderFiles(root, [".md"])).map((file) => file.rel)).toEqual(["a.md"]);
    /* A folder that is not there is an empty vault. */
    await expect(listFolderFiles(path.join(root, "missing"), [".md"])).resolves.toEqual([]);
    /* A folder the reader is not allowed to open is an error, so it never looks like an empty vault. */
    const locked = path.join(root, "locked");
    await mkdir(locked);
    await chmod(locked, 0o000);
    try {
      await expect(listFolderFiles(locked, [".md"])).rejects.toMatchObject({ code: "EACCES" });
    } finally {
      await chmod(locked, 0o755);
    }
  });

  it("makes a new file in one piece and leaves no temporary file", async () => {
    const file = await createUnique(root, "Note", ".md", "text");
    expect(await readFile(file, "utf8")).toBe("text");
    expect(await createUnique(root, "Note", ".md", "more")).toBe(path.join(root, "Note 1.md"));
    expect((await readdir(root)).sort()).toEqual(["Note 1.md", "Note.md"]);
  });

  it("adds no second conflict copy for the same text", async () => {
    const file = path.join(root, "N.md");
    await writeFile(file, "disk");
    const first = await saveIfUnchanged(file, "mine", "stale");
    const again = await saveIfUnchanged(file, "mine", "stale");
    expect(first.state === "conflict" && again.state === "conflict" && first.copy === again.copy).toBe(true);
    expect((await readdir(root)).length).toBe(2);
  });

  it("refuses bytes that are not the image type given, and encodes Markdown links by part", async () => {
    await writeFile(path.join(root, "N.md"), "x");
    await expect(saveImage(root, "N.md", "image/png", new Uint8Array([1, 2, 3, 4]))).rejects.toThrow("kind of image");
    await mkdir(path.join(root, ".obsidian"));
    await writeFile(path.join(root, ".obsidian", "app.json"), JSON.stringify({ attachmentFolderPath: "pics #1", useMarkdownLinks: true }));
    const saved = await saveImage(root, "N.md", "image/png", new Uint8Array([137, 80, 78, 71]), new Date(2026, 0, 2, 3, 4, 5));
    expect(saved.link).toMatch(/^!\[\]\(pics%20%231\/Pasted%20image%20\d+\.png\)$/);
  });

  it("finds an image whose name has a percent sign", async () => {
    await writeFile(path.join(root, "100% done.png"), new Uint8Array([137, 80, 78, 71]));
    expect((await readImage(root, "100% done.png", "N.md"))?.mediaType).toBe("image/png");
  });
});
