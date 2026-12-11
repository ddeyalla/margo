import { mkdir, mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { searchLibrary } from "@/lib/server/search/index";
import {
  assertSafeUrl,
  extractFromUrl,
  htmlToMarkdown,
  importResource,
  ResourceImportError,
  rewriteRawMarkdownUrl,
} from "@/lib/server/scrape";
import { callTool } from "@/lib/server/tools";
import {
  chunkMarkdownByAst,
  normalizePublishedAt,
  validateMarkdownSnapshot,
} from "@/lib/shared/resource-validator";

const longProse = (sentences = 18) =>
  Array.from(
    { length: sentences },
    (_, i) =>
      `Sentence ${i + 1} explains how paged key-value cache blocks eliminate contiguous GPU memory fragmentation during autoregressive decoding.`,
  ).join(" ");

describe("Wedge A Slice A2 — Gate 1 & Gate 2 validator and AST chunker", () => {
  it("normalizes publication dates and labels missing dates unknown", () => {
    expect(normalizePublishedAt("2025-11-04T12:30:00Z")).toBe("2025-11-04");
    expect(normalizePublishedAt("2024-06")).toBe("2024-06");
    expect(normalizePublishedAt(null)).toBe("unknown");
    expect(normalizePublishedAt("not-a-date")).toBe("unknown");
  });

  it("rejects paywalls, unbalanced code fences, broken tables, unbalanced math, and abrupt cutoffs", () => {
    expect(
      validateMarkdownSnapshot("Short preview. Subscribe to continue reading this article.", { rawHtmlBytes: 24_000 }),
    ).toMatchObject({
      ok: false,
      retryWithFallback: true,
      reasons: expect.arrayContaining(["too_short", "paywall_or_login"]),
    });

    expect(
      validateMarkdownSnapshot(`${longProse(6)}\n\n\`\`\`python\nprint("unclosed")`),
    ).toMatchObject({
      ok: false,
      reasons: expect.arrayContaining(["unbalanced_code_fence"]),
    });

    expect(
      validateMarkdownSnapshot(`${longProse(6)}\n\n| A | B |\n| --- | --- |\n| only-one |`),
    ).toMatchObject({
      ok: false,
      reasons: expect.arrayContaining(["malformed_table"]),
    });

    expect(
      validateMarkdownSnapshot(`${longProse(6)}\n\n$$\nE = mc^2`),
    ).toMatchObject({
      ok: false,
      reasons: expect.arrayContaining(["unbalanced_math"]),
    });

    expect(
      validateMarkdownSnapshot(`${longProse(6)} And then the scheduler allocates blocks with`),
    ).toMatchObject({
      ok: false,
      reasons: expect.arrayContaining(["abrupt_cutoff"]),
    });
  });

  it("chunks Markdown strictly on AST block boundaries without splitting code fences or tables", () => {
    const md = [
      "## Section One",
      "",
      longProse(20),
      "",
      "```ts",
      "const a = 1;",
      "const b = 2;",
      "```",
      "",
      "## Section Two",
      "",
      "| Col1 | Col2 |",
      "| --- | --- |",
      "| 1 | 2 |",
    ].join("\n");

    const chunks = chunkMarkdownByAst(md, 120);
    expect(chunks.length).toBeGreaterThanOrEqual(2);
    for (const chunk of chunks) {
      const fenceCount = (chunk.text.match(/```/g) ?? []).length;
      expect(fenceCount % 2).toBe(0);
    }
  });
});

describe("Wedge A Slice A2 — 4-Path deterministic scraper, asset caching, and MCP import_resource", () => {
  let dir: string;
  let dataDir: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "margo-slice2-"));
    dataDir = path.join(dir, "data");
    await mkdir(dataDir, { recursive: true });
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.stubEnv("BOOKS_DIR", "");
    vi.stubEnv("NOTES_DIR", "");
    vi.stubEnv("DATA_DIR", dataDir);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("blocks private/loopback and non-http URLs against SSRF", () => {
    expect(() => assertSafeUrl("http://127.0.0.1:3000/secret")).toThrow(ResourceImportError);
    expect(() => assertSafeUrl("file:///etc/passwd")).toThrow(ResourceImportError);
    expect(rewriteRawMarkdownUrl(new URL("https://github.com/org/repo/blob/main/docs/guide.md"))?.toString()).toBe(
      "https://raw.githubusercontent.com/org/repo/main/docs/guide.md",
    );
  });

  it("extracts Path 1 raw Markdown, Path 2 arXiv HTML with TeX math, Path 3 static HTML + cached assets, and Path 4 fallback", async () => {
    /* Path 1: GitHub blob -> raw .md */
    const path1 = await extractFromUrl("https://github.com/acme/llm/blob/main/kv.md", {
      fetchFn: async (input) => {
        expect(String(input)).toBe("https://raw.githubusercontent.com/acme/llm/main/kv.md");
        return new Response(`# KV Cache\n\n${longProse(10)}`, {
          status: 200,
          headers: { "Content-Type": "text/markdown" },
        });
      },
    });
    expect(path1.pathUsed).toBe("raw-md");
    expect(path1.markdown).toContain("# KV Cache");

    /* Path 2: arXiv HTML preserving TeX math */
    const arxivHtml = `
      <html>
        <head>
          <meta name="citation_title" content="FlashAttention-3" />
          <meta name="citation_author" content="Jay Shah" />
          <meta name="citation_publication_date" content="2024-07-11" />
        </head>
        <body>
          <article>
            <h1>FlashAttention-3</h1>
            <p>${longProse(12)}</p>
            <math display="block"><annotation encoding="application/x-tex">\\text{Softmax}(QK^T / \\sqrt{d})V</annotation></math>
          </article>
        </body>
      </html>`;
    const path2 = await extractFromUrl("https://arxiv.org/abs/2407.08608", {
      fetchFn: async (input) => {
        expect(String(input)).toBe("https://arxiv.org/html/2407.08608");
        return new Response(arxivHtml, { status: 200, headers: { "Content-Type": "text/html" } });
      },
    });
    expect(path2.pathUsed).toBe("arxiv-html");
    expect(path2.kind).toBe("paper");
    expect(path2.publishedAt).toBe("2024-07-11");
    expect(path2.markdown).toContain("\\text{Softmax}(QK^T / \\sqrt{d})V");

    /* Path 3: Static HTML strips chrome, preserves code + table + caches PNG figure */
    const staticHtml = `
      <html>
        <head>
          <title>Serving Guide</title>
          <meta name="author" content="Ada Lovelace" />
          <meta property="article:published_time" content="2026-02-15" />
        </head>
        <body>
          <nav><a href="/">Home Nav Chrome</a></nav>
          <article>
            <h1>Continuous Batching</h1>
            <p>${longProse(14)}</p>
            <pre><code class="language-python">def step(batch): return batch</code></pre>
            <table><tr><th>Metric</th><th>Value</th></tr><tr><td>TPS</td><td>420</td></tr></table>
            <img src="/img/arch.png" alt="Architecture" />
          </article>
          <footer>Footer copyright noise</footer>
        </body>
      </html>`;

    const fakePng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const imported = await importResource(
      { url: "https://example.org/blog/serving" },
      {
        dataDir,
        fetchFn: async (input) => {
          const url = String(input);
          if (url.endsWith("/img/arch.png")) {
            return new Response(fakePng, { status: 200, headers: { "Content-Type": "image/png" } });
          }
          return new Response(staticHtml, { status: 200, headers: { "Content-Type": "text/html" } });
        },
      },
    );
    expect(imported.pathUsed).toBe("static-html");
    expect(imported.publishedAt).toBe("2026-02-15");
    expect(imported.validation.ok).toBe(true);

    const savedMd = await readFile(imported.absPath, "utf8");
    expect(savedMd).not.toContain("Home Nav Chrome");
    expect(savedMd).not.toContain("Footer copyright noise");
    expect(savedMd).toContain("```python");
    expect(savedMd).toContain("| Metric | Value |");
    expect(savedMd).toContain(`/api/books/${imported.id}/assets/`);

    const assetFiles = await readdir(path.join(path.dirname(imported.absPath), "assets"));
    expect(assetFiles).toHaveLength(1);
    expect(assetFiles[0]).toMatch(/^[0-9a-f]{16}\.png$/);

    /* Path 4: JS-locked shell auto-retries via fallbackFn */
    const jsShell = `<html><body><div id="root">Please enable JavaScript to view this page.${" ".repeat(9000)}</div></body></html>`;
    const path4 = await extractFromUrl("https://example.org/spa-doc", {
      fetchFn: async () => new Response(jsShell, { status: 200, headers: { "Content-Type": "text/html" } }),
      fallbackFn: async () => ({
        title: "Recovered SPA Doc",
        publishedAt: "2026-03-01",
        markdown: `# Recovered SPA Doc\n\n${longProse(14)}`,
      }),
    });
    expect(path4.pathUsed).toBe("fallback");
    expect(path4.title).toBe("Recovered SPA Doc");

    /* Path 4 (YouTube) */
    const yt = await extractFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ", {
      fallbackFn: async () => ({
        title: "LLM Inference Deep Dive",
        markdown: `[00:00] ${longProse(10)}`,
      }),
    });
    expect(yt.pathUsed).toBe("youtube");
    expect(yt.kind).toBe("video");
  });

  it("exposes import_resource via MCP tool registry and indexes it for BM25 search", async () => {
    const res = await callTool(
      "import_resource",
      {
        title: "Speculative Verification Notes",
        author: "Margo Test",
        publishedAt: "2026-04-01",
        markdown: `## Rejection Sampling\n\n${longProse(8)} Rejection sampling guarantees lossless output distribution.`,
      },
      "test-agent",
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const value = res.value as { id: string; title: string; publishedAt: string };
    expect(value.title).toBe("Speculative Verification Notes");
    expect(value.publishedAt).toBe("2026-04-01");

    const search = await searchLibrary("lossless output distribution", { root: null, dataDir });
    if (search.building) await search.building;
    const ready = await searchLibrary("lossless output distribution", { root: null, dataDir });
    expect(ready.books.some((b) => b.id === value.id)).toBe(true);
  });

  it("handles htmlToMarkdown directly with clean heading extraction", () => {
    const result = htmlToMarkdown("<html><body><main><h2>Alpha</h2><p>Beta gamma.</p></main></body></html>", "https://example.org/a");
    expect(result.expectedHeadings).toBe(1);
    expect(result.markdown).toContain("## Alpha");
    expect(result.markdown).toContain("Beta gamma.");
  });
});
