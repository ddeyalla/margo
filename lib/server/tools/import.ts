import type { ResourceKind } from "@/lib/shared/markdown-resource";
import { importResource, ResourceImportError } from "../scrape";
import { ToolError } from "./schema";
import { defineTool } from "./tool";

const KINDS = new Set<ResourceKind>(["snapshot", "unit", "article", "doc", "paper", "video"]);

/**
 * Fetches or saves a Markdown Resource into `DATA_DIR/resources/<slug>/source.md` after running
 * deterministic Gate 1 (authority/freshness) and Gate 2 (anti-cut-off & AST) checks, then indexes it for BM25 search.
 */
export const importResourceTool = defineTool({
  name: "import_resource",
  description:
    "Fetches a web article, raw Markdown file, or arXiv paper (or saves verified Markdown directly) into Margo's local resources folder, runs deterministic anti-cut-off and AST validation, caches figures locally, and indexes the Snapshot for search.",
  effect: "write",
  input: {
    url: { type: "string", max: 2048, optional: true, description: "Canonical http/https URL to fetch and extract." },
    markdown: { type: "string", max: 500_000, optional: true, description: "Direct Markdown content to validate and store instead of fetching a URL." },
    title: { type: "string", max: 300, optional: true, description: "Override title for the Snapshot or Unit." },
    author: { type: "string", max: 200, optional: true, description: "Author or organization name." },
    publishedAt: { type: "string", max: 40, optional: true, description: "Publication date (ISO YYYY-MM-DD, YYYY-MM, or YYYY)." },
    kind: { type: "string", max: 32, optional: true, description: 'Resource kind: "snapshot", "unit", "article", "doc", "paper", or "video".' },
    folder: { type: "string", max: 120, optional: true, description: "Shelf folder name (defaults to Resources or Units)." },
  },
  run: async ({ url, markdown, title, author, publishedAt, kind, folder }) => {
    const parsedKind = kind && KINDS.has(kind as ResourceKind) ? (kind as ResourceKind) : undefined;
    try {
      const result = await importResource({
        url,
        markdown,
        title,
        author: author ?? undefined,
        publishedAt: publishedAt ?? undefined,
        kind: parsedKind,
        folder,
      });
      return {
        id: result.id,
        slug: result.slug,
        title: result.title,
        author: result.author,
        publishedAt: result.publishedAt,
        kind: result.kind,
        wordCount: result.wordCount,
        headingCount: result.headingCount,
        pathUsed: result.pathUsed,
      };
    } catch (error) {
      if (error instanceof ResourceImportError) {
        throw new ToolError(error.message);
      }
      throw error;
    }
  },
});
