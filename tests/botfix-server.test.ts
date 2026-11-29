import { chmod, mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { serve } from "@/lib/server/mcp/server";
import { fitBlocks } from "@/lib/server/quiz/generate";
import { readSettings, saveSettings } from "@/lib/server/settings";
import { fileBookId } from "@/lib/server/vault";

describe("fitBlocks", () => {
  it("skips a later long block that would break the budget", () => {
    const blocks = [{ text: "a" }, ...Array.from({ length: 50 }, () => ({ text: "b".repeat(10) })), { text: "c".repeat(100_000) }];
    const size = fitBlocks(blocks, 1_000).reduce((sum, block) => sum + block.text.length, 0);
    expect(size).toBeLessThanOrEqual(1_000);
  });
});

describe("the MCP server", () => {
  it("refuses a message with no jsonrpc field", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    let text = "";
    output.on("data", (chunk) => (text += chunk));
    const served = serve(input, output);
    input.end(`${JSON.stringify({ id: 4, method: "ping" })}\n`);
    await served;
    expect(JSON.parse(text.trim())).toMatchObject({ id: 4, error: { code: -32600 } });
  });
});

describe("fileBookId", () => {
  it("finds the marker past a very long title", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "margo-botfix-vault-"));
    const id = "b".repeat(40);
    await writeFile(path.join(dir, "long.md"), `---\nbookId: ${id}\ntitle: "${"t".repeat(20_000)}"\ngenerated: "x"\n---\n`);
    await writeFile(path.join(dir, "mine.md"), `---\nbookId: ${id}\ntitle: "${"t".repeat(20_000)}"\n---\n`);
    expect(await fileBookId(path.join(dir, "long.md"))).toBe(id);
    expect(await fileBookId(path.join(dir, "mine.md"))).toBeNull();
  });
});

describe("settings set aside", () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "margo-botfix-settings-"));
    await mkdir(path.join(dir, "data"));
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.stubEnv("BOOKS_DIR", dir);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("keeps a good update that races with the move of a bad file", async () => {
    const file = path.join(dir, "data", "settings.json");
    await writeFile(file, "{not json");
    await Promise.all([readSettings(), saveSettings({ panelTab: "notes" })]);
    expect((await readSettings()).panelTab).toBe("notes");
    expect(await readFile(`${file}.bad`, "utf8")).toBe("{not json");
  });
});

describe("codex with no MCP list", () => {
  it("does not start a turn when the list cannot be read", async () => {
    const bin = await mkdtemp(path.join(tmpdir(), "margo-botfix-cli-"));
    await writeFile(path.join(bin, "codex"), "#!/bin/sh\nexit 1\n");
    await chmod(path.join(bin, "codex"), 0o755);
    vi.stubEnv("PATH", `${bin}${path.delimiter}${process.env.PATH}`);
    vi.resetModules();
    const { codex } = await import("@/lib/server/tutor/codex");
    const events = [];
    for await (const event of codex.run({ system: "s", messages: [{ role: "user", content: "hi", images: [] }], sessionId: null, model: null }, new AbortController().signal)) events.push(event);
    vi.unstubAllEnvs();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ type: "error" });
  });
});
