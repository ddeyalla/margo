import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bookHref } from "@/components/search/arrival";
import { findBook, readLibrary } from "@/lib/server/library";
import { missingIds } from "@/lib/server/missing-books";
import { readResourcePayload, resourceIdOf } from "@/lib/server/resources";
import { extractText } from "@/lib/server/search/extract";
import { bookText, searchLibrary } from "@/lib/server/search/index";
import { parseAnchor, parsePosition } from "@/lib/server/validate";
import {
  findGlanceSpans,
  linkifyCitations,
  parseMarkdownResource,
} from "@/lib/shared/markdown-resource";

describe("Wedge A Slice A1 — Markdown Resource parser and helpers", () => {
  it("parses frontmatter, headings, code fences, tables, and normalized TOC depth", () => {
    const sample = [
      "---",
      'title: "PagedAttention & KV Cache"',
      'author: "Woosuk Kwon"',
      'publishedAt: "2023-09-12"',
      'canonicalUrl: "https://arxiv.org/abs/2309.06180"',
      "citations:",
      "  - number: 1",
      '    title: "vLLM Paper"',
      '    url: "https://arxiv.org/abs/2309.06180"',
      '    resourceSlug: "vllm-paper"',
      '    quote: "PagedAttention partitions the KV cache into fixed-size blocks."',
      "---",
      "",
      "## Memory Fragmentation",
      "",
      "Standard LLM serving wastes memory in the KV cache [1].",
      "",
      "```python",
      "# [1] inside code stays untouched",
      "blocks = allocate_kv_blocks(16)",
      "```",
      "",
      "### Block Table Mapping",
      "",
      "| Logical | Physical |",
      "| --- | --- |",
      "| 0 | 7 |",
    ].join("\n");

    const parsed = parseMarkdownResource(sample);
    expect(parsed.meta.title).toBe("PagedAttention & KV Cache");
    expect(parsed.meta.author).toBe("Woosuk Kwon");
    expect(parsed.meta.citations).toHaveLength(1);
    expect(parsed.meta.citations[0]).toMatchObject({
      number: 1,
      title: "vLLM Paper",
      resourceSlug: "vllm-paper",
      verifiedSnapshot: true,
    });
    expect(parsed.chapters).toEqual(["Memory Fragmentation", "Block Table Mapping"]);

    const headings = parsed.blocks.filter((b) => b.kind === "heading");
    expect(headings.map((h) => ({ text: h.text, tocDepth: h.tocDepth }))).toEqual([
      { text: "Memory Fragmentation", tocDepth: 0 },
      { text: "Block Table Mapping", tocDepth: 1 },
    ]);
    expect(parsed.blocks.some((b) => b.kind === "code")).toBe(true);
    expect(parsed.blocks.some((b) => b.kind === "table")).toBe(true);
  });

  it("linkifies known bare [n] citations while leaving code and existing links untouched", () => {
    const raw = "Attention uses `[1]` in code, [existing](https://example.com), [2](#cite-2), and bare [1] plus unknown [9].";
    const linked = linkifyCitations(raw, new Set([1, 2]));
    expect(linked).toBe(
      "Attention uses `[1]` in code, [existing](https://example.com), [2](#cite-2), and bare [1](#cite-1) plus unknown [9].",
    );
  });

  it("matches longest pre-generated Glance phrases first on whole-word boundaries", () => {
    const text = "The KV cache reduces cache fragmentation without matching caching.";
    const spans = findGlanceSpans(text, ["cache", "KV cache"]);
    expect(spans.map((s) => ({ term: s.term, matched: text.slice(s.start, s.end) }))).toEqual([
      { term: "KV cache", matched: "KV cache" },
      { term: "cache", matched: "cache" },
    ]);
  });

  it("validates md and video anchors and positions, and encodes md arrival hrefs", () => {
    const id = resourceIdOf("kv-cache-unit");
    const mdAnchor = parseAnchor({ kind: "md", heading: "Intro", block: 3, start: 0, end: 24 }, "md");
    expect(mdAnchor).toEqual({ kind: "md", heading: "Intro", block: 3, start: 0, end: 24 });
    expect(parseAnchor({ kind: "video", startSec: 12.5, endSec: 40 }, "md")).toEqual({
      kind: "video",
      startSec: 12.5,
      endSec: 40,
    });
    expect(parsePosition({ kind: "md", block: 3, offset: 10, fraction: 0.5 }, "md")).toEqual({
      kind: "md",
      block: 3,
      offset: 10,
      fraction: 0.5,
    });
    expect(bookHref(id, mdAnchor!)).toContain(`/book/${id}?at=`);
  });
});

describe("Wedge A Slice A1 — Optional booksDir and DATA_DIR/resources discovery + BM25 search", () => {
  let dir: string;
  let dataDir: string;

  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), "margo-wedge-a1-"));
    dataDir = path.join(dir, "data");
    await mkdir(path.join(dataDir, "resources", "speculative-decoding"), { recursive: true });
    await mkdir(path.join(dataDir, "glances"), { recursive: true });
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.stubEnv("BOOKS_DIR", "");
    vi.stubEnv("NOTES_DIR", "");
    vi.stubEnv("DATA_DIR", dataDir);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("discovers, reads, extracts, and searches .md Resources when booksDir is null", async () => {
    const slug = "speculative-decoding";
    const id = resourceIdOf(slug);
    const mdPath = path.join(dataDir, "resources", slug, "source.md");

    await writeFile(
      mdPath,
      [
        "---",
        'title: "Speculative Decoding Explained"',
        'author: "Yaniv Leviathan"',
        "kind: unit",
        "---",
        "",
        "## Draft and Verify",
        "",
        "A small draft model proposes candidate tokens in parallel, and the target model verifies them in one forward pass [1].",
      ].join("\n"),
      "utf8",
    );

    await writeFile(
      path.join(dataDir, "resources", slug, "meta.json"),
      JSON.stringify({
        citations: [
          {
            number: 1,
            title: "Fast Inference from Transformers via Speculative Decoding",
            url: "https://arxiv.org/abs/2211.17192",
            resourceSlug: slug,
            anchor: { kind: "md", heading: "Draft and Verify", block: 1, start: 0, end: 32 },
            quote: "The target model verifies candidate tokens in one forward pass.",
            verifiedSnapshot: true,
          },
        ],
      }),
      "utf8",
    );

    await writeFile(
      path.join(dataDir, "glances", `${id}.json`),
      JSON.stringify({
        "draft model":
          "A smaller, faster language model that guesses upcoming tokens.\nExample: A 1B model drafting 4 tokens for a 70B model.\nKind: background",
      }),
      "utf8",
    );

    const library = await readLibrary(null, dataDir);
    expect(library.books).toHaveLength(1);
    expect(library.books[0]).toMatchObject({
      id,
      format: "md",
      fileTitle: "Speculative Decoding Explained",
      fileAuthor: "Yaniv Leviathan",
      folder: "Units",
    });
    expect(missingIds(library)).toEqual([]);

    const found = await findBook(id, null, dataDir);
    expect(found?.absPath).toBe(mdPath);

    const payload = await readResourcePayload(id, mdPath, dataDir);
    expect(payload.glanceTerms).toEqual(["draft model"]);
    expect(payload.citations[0]?.resourceId).toBe(id);

    const stored = await extractText(mdPath, "md", { size: 200, mtimeMs: 1000 });
    expect(stored.chapters).toEqual(["Draft and Verify"]);
    expect(stored.blocks.some((b) => b.a.kind === "md" && b.t.includes("candidate tokens"))).toBe(true);

    const firstSearch = await searchLibrary("candidate tokens", { root: null, dataDir });
    if (firstSearch.building) await firstSearch.building;
    const readySearch = await searchLibrary("candidate tokens", { root: null, dataDir });
    expect(readySearch.books).toHaveLength(1);
    expect(readySearch.books[0]?.id).toBe(id);
    expect(readySearch.books[0]?.chapters[0]?.hits[0]?.anchor.kind).toBe("md");

    const extracted = await bookText(id, { extract: true, root: null, dataDir });
    expect(extracted?.chapters).toEqual(["Draft and Verify"]);
  });
});
