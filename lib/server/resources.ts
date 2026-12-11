import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import {
  normalizeCitation,
  parseFrontmatter,
  parseMarkdownResource,
  type ParsedMarkdownResource,
  type ResourceCitation,
  type ResourceFrontmatter,
} from "@/lib/shared/markdown-resource";
import type { BookId, LibraryBook } from "@/lib/shared/types";
import { bookIdOf, isBookId, type LibraryIndex } from "./library-index";

export const RESOURCES_PREFIX = "resources/";

export const resourcesDir = (dataDir: string) => path.join(/*turbopackIgnore: true*/ dataDir, "resources");

/** Turns a resource folder slug (or an existing 40-hex BookId) into a canonical BookId. */
export const resourceIdOf = (slug: string): BookId => (isBookId(slug) ? slug : bookIdOf(`resource:${slug}`));

export const isResourceRelPath = (relPath: string): boolean =>
  relPath.startsWith(RESOURCES_PREFIX) && relPath.endsWith("/source.md");

const readJsonObject = async (file: string): Promise<Record<string, unknown> | null> => {
  try {
    const parsed: unknown = JSON.parse(await readFile(file, "utf8"));
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
};

const mergeMeta = (front: ResourceFrontmatter, sidecar: Record<string, unknown> | null): ResourceFrontmatter => {
  if (!sidecar) return front;
  const str = (key: string) => (typeof sidecar[key] === "string" && (sidecar[key] as string).trim() ? (sidecar[key] as string).trim() : null);
  const sideCitations = Array.isArray(sidecar.citations)
    ? sidecar.citations.map(normalizeCitation).filter((c): c is ResourceCitation => c !== null)
    : [];
  const merged = new Map<number, ResourceCitation>();
  for (const c of front.citations) merged.set(c.number, c);
  for (const c of sideCitations) merged.set(c.number, c);
  return {
    ...front,
    title: str("title") ?? front.title,
    author: str("author") ?? front.author,
    folder: str("folder") ?? front.folder,
    canonicalUrl: str("canonicalUrl") ?? front.canonicalUrl,
    publishedAt: str("publishedAt") ?? front.publishedAt,
    fetchedAt: str("fetchedAt") ?? front.fetchedAt,
    sha256: str("sha256") ?? front.sha256,
    citations: [...merged.values()].sort((a, b) => a.number - b.number),
  };
};

const resolveCitations = (citations: readonly ResourceCitation[]): ResourceCitation[] =>
  citations.map((citation) => ({
    ...citation,
    resourceId: citation.resourceId ?? (citation.resourceSlug ? resourceIdOf(citation.resourceSlug) : null),
  }));

export interface ScannedResources {
  books: LibraryBook[];
  index: LibraryIndex;
}

/**
 * Scans `DATA_DIR/resources/<slug>/source.md` for saved Snapshots and compiled Units so they appear in the
 * library, BM25 search, Today, and `/book/[bookId]` even when `booksDir` is unset.
 */
export const scanResources = async (dataDir: string): Promise<ScannedResources> => {
  const root = resourcesDir(dataDir);
  const entries = await readdir(root, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });

  const books: LibraryBook[] = [];
  const index: LibraryIndex = {};

  const sorted = entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .sort((a, b) => a.name.localeCompare(b.name));

  await Promise.all(
    sorted.map(async (entry) => {
      const slug = entry.name;
      const dir = path.join(/*turbopackIgnore: true*/ root, slug);
      const sourcePath = path.join(/*turbopackIgnore: true*/ dir, "source.md");
      const info = await stat(sourcePath, { bigint: true }).catch((error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return null;
        throw error;
      });
      if (!info || !info.isFile()) return;

      const [raw, sidecar] = await Promise.all([
        readFile(sourcePath, "utf8").catch(() => ""),
        readJsonObject(path.join(/*turbopackIgnore: true*/ dir, "meta.json")),
      ]);
      const parsed = raw ? parseMarkdownResource(raw) : { meta: parseFrontmatter("").meta };
      const meta = mergeMeta(parsed.meta, sidecar);
      const id = resourceIdOf(slug);
      const relPath = `resources/${slug}/source.md`;
      const size = Number(info.size);
      const mtimeMs = Number(info.mtimeMs);

      books.push({
        id,
        format: "md",
        relPath,
        folder: meta.folder ?? (meta.kind === "unit" ? "Units" : "Resources"),
        fileTitle: meta.title || slug,
        fileAuthor: meta.author,
        sizeBytes: size,
        modifiedAt: new Date(mtimeMs).toISOString(),
      });
      index[id] = {
        relPath,
        size,
        mtimeMs,
        ino: info.ino.toString(),
        dev: info.dev.toString(),
        sha256: meta.sha256,
        missingSince: null,
      };
    }),
  );

  books.sort((a, b) => a.relPath.localeCompare(b.relPath));
  return { books, index };
};

export interface ResourcePayload {
  parsed: ParsedMarkdownResource;
  citations: ResourceCitation[];
  /** Distinct pre-generated glance terms to mark with a subtle dotted underline. */
  glanceTerms: string[];
  /** Pre-generated glance entries keyed by `data/glances/<bookId>.json` keys (`term` or `term\thash`). */
  glances: Record<string, string>;
}

/** Reads a Markdown Resource, its resolved citations, and any pre-generated glances from `data/glances/<id>.json`. */
export const readResourcePayload = async (bookId: BookId, absPath: string, dataDir: string): Promise<ResourcePayload> => {
  const dir = path.dirname(absPath);
  const [raw, sidecar, rawGlances] = await Promise.all([
    readFile(absPath, "utf8"),
    readJsonObject(path.join(/*turbopackIgnore: true*/ dir, "meta.json")),
    readJsonObject(path.join(/*turbopackIgnore: true*/ dataDir, "glances", `${bookId}.json`)),
  ]);
  const parsed = parseMarkdownResource(raw);
  const meta = mergeMeta(parsed.meta, sidecar);
  const citations = resolveCitations(meta.citations);

  const glances: Record<string, string> = {};
  const terms = new Set<string>();
  if (rawGlances) {
    for (const [key, value] of Object.entries(rawGlances)) {
      if (typeof value !== "string" || !value.trim()) continue;
      glances[key] = value;
      const term = key.split("\t")[0]?.trim();
      if (term) terms.add(term);
    }
  }

  return {
    parsed: { ...parsed, meta: { ...meta, citations } },
    citations,
    glanceTerms: [...terms].sort((a, b) => b.length - a.length || a.localeCompare(b)),
    glances,
  };
};
