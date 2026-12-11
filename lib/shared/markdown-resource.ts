import type { Anchor, BookId } from "./types";

export type ResourceKind = "snapshot" | "unit" | "article" | "doc" | "paper" | "video";

export interface ResourceCitation {
  number: number;
  title: string;
  author: string | null;
  publishedAt: string | null;
  /** External web or video URL (opened in browser on click). */
  url: string | null;
  /** Local Margo Book or Snapshot id (opened in Margo on click or via "Open local snapshot"). */
  resourceId: BookId | null;
  /** Optional resource folder slug before server resolution to a 40-char BookId. */
  resourceSlug?: string | null;
  /** Exact location inside the local Book or Snapshot. */
  anchor: Anchor | null;
  /** Exact quoted passage from the source backing the cited claim. */
  quote: string;
  /** True when verified against an immutable local Snapshot in DATA_DIR/resources/. */
  verifiedSnapshot: boolean;
}

export interface ResourceFrontmatter {
  id: string | null;
  kind: ResourceKind | null;
  title: string | null;
  author: string | null;
  folder: string | null;
  canonicalUrl: string | null;
  publishedAt: string | null;
  fetchedAt: string | null;
  sha256: string | null;
  wordCount: number | null;
  citations: ResourceCitation[];
}

export type MarkdownBlockKind =
  | "heading"
  | "paragraph"
  | "code"
  | "blockquote"
  | "list"
  | "table"
  | "math"
  | "hr";

export interface MarkdownBlock {
  index: number;
  kind: MarkdownBlockKind;
  raw: string;
  text: string;
  /** Active section heading (h1-h3) at this block, or null before the first heading. */
  heading: string | null;
  /** Present on heading blocks (1-6). */
  headingLevel?: number;
  /** Present on h1-h3 heading blocks, normalized so the shallowest heading in the document is 0. */
  tocDepth?: number;
}

export interface ParsedMarkdownResource {
  meta: ResourceFrontmatter;
  body: string;
  blocks: MarkdownBlock[];
  chapters: string[];
}

const RESOURCE_KINDS = new Set<ResourceKind>(["snapshot", "unit", "article", "doc", "paper", "video"]);

const unquote = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.length >= 2 && ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")))) {
    return trimmed
      .slice(1, -1)
      .replace(/\\n/g, "\n")
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, "\\");
  }
  return trimmed;
};

const cleanString = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
};

const parseCitationAnchor = (value: unknown): Anchor | null => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (record.kind === "epub" && typeof record.cfi === "string" && record.cfi.startsWith("epubcfi(")) {
    return { kind: "epub", cfi: record.cfi };
  }
  if (
    record.kind === "pdf" &&
    typeof record.page === "number" &&
    Number.isInteger(record.page) &&
    record.page >= 1 &&
    typeof record.start === "number" &&
    Number.isInteger(record.start) &&
    record.start >= 0 &&
    typeof record.end === "number" &&
    Number.isInteger(record.end) &&
    record.end >= record.start
  ) {
    return { kind: "pdf", page: record.page, start: record.start, end: record.end };
  }
  if (
    record.kind === "md" &&
    typeof record.block === "number" &&
    Number.isInteger(record.block) &&
    record.block >= 0 &&
    typeof record.start === "number" &&
    Number.isInteger(record.start) &&
    record.start >= 0 &&
    typeof record.end === "number" &&
    Number.isInteger(record.end) &&
    record.end >= record.start
  ) {
    return {
      kind: "md",
      heading: cleanString(record.heading),
      block: record.block,
      start: record.start,
      end: record.end,
    };
  }
  if (
    record.kind === "video" &&
    typeof record.startSec === "number" &&
    Number.isFinite(record.startSec) &&
    record.startSec >= 0 &&
    typeof record.endSec === "number" &&
    Number.isFinite(record.endSec) &&
    record.endSec >= record.startSec
  ) {
    return { kind: "video", startSec: record.startSec, endSec: record.endSec };
  }
  return null;
};

export const normalizeCitation = (raw: unknown): ResourceCitation | null => {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
  const item = raw as Record<string, unknown>;
  const num = typeof item.number === "number" ? item.number : typeof item.number === "string" ? Number(item.number) : NaN;
  const title = cleanString(item.title);
  const quote = cleanString(item.quote) ?? "";
  if (!Number.isInteger(num) || num < 1 || !title) return null;
  const resourceId = cleanString(item.resourceId);
  const resourceSlug = cleanString(item.resourceSlug);
  return {
    number: num,
    title,
    author: cleanString(item.author),
    publishedAt: cleanString(item.publishedAt),
    url: cleanString(item.url) ?? cleanString(item.canonicalUrl),
    resourceId: resourceId && /^[0-9a-f]{40}$/.test(resourceId) ? (resourceId as BookId) : null,
    ...(resourceSlug ? { resourceSlug } : resourceId && !/^[0-9a-f]{40}$/.test(resourceId) ? { resourceSlug: resourceId } : {}),
    anchor: parseCitationAnchor(item.anchor),
    quote,
    verifiedSnapshot: item.verifiedSnapshot === true || Boolean(resourceId || resourceSlug),
  };
};

export const emptyFrontmatter = (): ResourceFrontmatter => ({
  id: null,
  kind: null,
  title: null,
  author: null,
  folder: null,
  canonicalUrl: null,
  publishedAt: null,
  fetchedAt: null,
  sha256: null,
  wordCount: null,
  citations: [],
});

/** Extracts optional YAML frontmatter (`--- ... ---`) from the top of a Markdown document. */
export const parseFrontmatter = (input: string): { meta: ResourceFrontmatter; body: string } => {
  const normalized = input.replace(/\r\n?/g, "\n");
  const meta = emptyFrontmatter();
  if (!normalized.startsWith("---\n")) return { meta, body: normalized };
  const end = normalized.indexOf("\n---\n", 4);
  const eofEnd = end === -1 && normalized.endsWith("\n---") ? normalized.length - 4 : end;
  if (eofEnd === -1) return { meta, body: normalized };

  const yaml = normalized.slice(4, eofEnd);
  const body = normalized.slice(eofEnd + (end === -1 ? 4 : 5));
  const lines = yaml.split("\n");

  const yamlCitations: Record<string, unknown>[] = [];
  let inCitations = false;
  let currentCitation: Record<string, unknown> | null = null;

  for (const line of lines) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    if (inCitations) {
      const itemStart = /^  -\s+([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
      if (itemStart) {
        if (currentCitation) yamlCitations.push(currentCitation);
        currentCitation = { [itemStart[1]]: unquote(itemStart[2]) };
        continue;
      }
      const itemField = /^    ([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
      if (itemField && currentCitation) {
        const rawVal = itemField[2].trim();
        if (rawVal === "true" || rawVal === "false") currentCitation[itemField[1]] = rawVal === "true";
        else if (rawVal.startsWith("{") && rawVal.endsWith("}")) {
          try {
            currentCitation[itemField[1]] = JSON.parse(rawVal);
          } catch {
            currentCitation[itemField[1]] = unquote(rawVal);
          }
        } else currentCitation[itemField[1]] = unquote(rawVal);
        continue;
      }
      if (!line.startsWith(" ")) {
        if (currentCitation) yamlCitations.push(currentCitation);
        currentCitation = null;
        inCitations = false;
      } else {
        continue;
      }
    }

    const kv = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    const value = unquote(rawValue);
    switch (key) {
      case "id":
        meta.id = value || null;
        break;
      case "kind":
        meta.kind = RESOURCE_KINDS.has(value as ResourceKind) ? (value as ResourceKind) : null;
        break;
      case "title":
        meta.title = value || null;
        break;
      case "author":
        meta.author = value || null;
        break;
      case "folder":
        meta.folder = value || null;
        break;
      case "canonicalUrl":
        meta.canonicalUrl = value || null;
        break;
      case "publishedAt":
        meta.publishedAt = value || null;
        break;
      case "fetchedAt":
        meta.fetchedAt = value || null;
        break;
      case "sha256":
        meta.sha256 = value || null;
        break;
      case "wordCount": {
        const count = Number(value);
        meta.wordCount = Number.isFinite(count) && count >= 0 ? Math.round(count) : null;
        break;
      }
      case "citations":
        if (!rawValue.trim()) {
          inCitations = true;
        } else if (rawValue.trim().startsWith("[")) {
          try {
            const parsed: unknown = JSON.parse(rawValue.trim());
            if (Array.isArray(parsed)) {
              meta.citations = parsed.map(normalizeCitation).filter((c): c is ResourceCitation => c !== null);
            }
          } catch {}
        }
        break;
    }
  }
  if (currentCitation) yamlCitations.push(currentCitation);
  if (yamlCitations.length && !meta.citations.length) {
    meta.citations = yamlCitations.map(normalizeCitation).filter((c): c is ResourceCitation => c !== null);
  }
  return { meta, body };
};

/** Converts Markdown syntax in a block to readable plain text for search, word counts, and passage matching. */
export const stripMarkdownInline = (raw: string): string =>
  raw
    .replace(/^ {0,3}(?:`{3,}|~{3,})[^\n]*\n([\s\S]*?)(?:\n {0,3}(?:`{3,}|~{3,})[ \t]*)?$/gm, "$1")
    .replace(/^\$\$\n?([\s\S]*?)\n?\$\$$/gm, "$1")
    .replace(/^ {0,3}#{1,6}[ \t]+/gm, "")
    .replace(/^ {0,3}>\s?/gm, "")
    .replace(/^ {0,3}(?:[-*+]|\d+\.)[ \t]+/gm, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/^\|?(.*?)\|?$/gm, (line) => (line.includes("|") && /^[\s|:-]+$/.test(line) ? "" : line.replace(/\|/g, " ")))
    .replace(/\s+/g, " ")
    .trim();

const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})/;
const HEADING_LINE = /^ {0,3}(#{1,6})[ \t]+(.+?)[ \t]*#*$/;
const HR_LINE = /^ {0,3}(?:-\s*){3,}$|^ {0,3}(?:\*\s*){3,}$|^ {0,3}(?:_\s*){3,}$/;
const LIST_LINE = /^ {0,3}(?:[-*+]|\d+\.)[ \t]+/;
const BLOCKQUOTE_LINE = /^ {0,3}>/;
const TABLE_ROW = /^ {0,3}\|.*\|[ \t]*$|^ {0,3}[^|\s].*\|.*$/;
const TABLE_SEP = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)+(?:\|[ \t]*)?$/;

const isAtomicStart = (lines: readonly string[], at: number): boolean => {
  const line = lines[at] ?? "";
  if (!line.trim()) return true;
  if (FENCE_OPEN.test(line)) return true;
  if (line.trimStart().startsWith("$$")) return true;
  if (HEADING_LINE.test(line)) return true;
  if (HR_LINE.test(line)) return true;
  if (BLOCKQUOTE_LINE.test(line)) return true;
  if (LIST_LINE.test(line)) return true;
  if (TABLE_ROW.test(line) && at + 1 < lines.length && TABLE_SEP.test(lines[at + 1] ?? "")) return true;
  return false;
};

/** Splits a Markdown body into deterministic block anchors without breaking code fences, tables, math, or lists. */
export const splitMarkdownBlocks = (body: string): { blocks: MarkdownBlock[]; chapters: string[] } => {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const rawBlocks: Omit<MarkdownBlock, "tocDepth">[] = [];
  const chapters: string[] = [];
  let currentHeading: string | null = null;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (!line.trim()) {
      i += 1;
      continue;
    }

    const fence = FENCE_OPEN.exec(line);
    if (fence) {
      const marker = fence[1][0];
      const len = fence[1].length;
      const closeRe = new RegExp(`^ {0,3}${marker}{${len},}[ \\t]*$`);
      const start = i;
      i += 1;
      while (i < lines.length && !closeRe.test(lines[i] ?? "")) i += 1;
      if (i < lines.length) i += 1;
      const raw = lines.slice(start, i).join("\n");
      rawBlocks.push({ index: rawBlocks.length, kind: "code", raw, text: stripMarkdownInline(raw), heading: currentHeading });
      continue;
    }

    if (line.trimStart().startsWith("$$")) {
      const start = i;
      const trimmed = line.trim();
      if (trimmed === "$$" || !trimmed.slice(2).includes("$$")) {
        i += 1;
        while (i < lines.length && !(lines[i] ?? "").trim().endsWith("$$")) i += 1;
        if (i < lines.length) i += 1;
      } else {
        i += 1;
      }
      const raw = lines.slice(start, i).join("\n");
      rawBlocks.push({ index: rawBlocks.length, kind: "math", raw, text: stripMarkdownInline(raw), heading: currentHeading });
      continue;
    }

    const heading = HEADING_LINE.exec(line);
    if (heading) {
      const level = heading[1].length;
      const label = stripMarkdownInline(heading[2]);
      if (level <= 3 && label) {
        currentHeading = label;
        if (!chapters.includes(label)) chapters.push(label);
      }
      rawBlocks.push({
        index: rawBlocks.length,
        kind: "heading",
        raw: line,
        text: label,
        heading: currentHeading,
        headingLevel: level,
      });
      i += 1;
      continue;
    }

    if (HR_LINE.test(line)) {
      rawBlocks.push({ index: rawBlocks.length, kind: "hr", raw: line, text: "", heading: currentHeading });
      i += 1;
      continue;
    }

    if (TABLE_ROW.test(line) && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1] ?? "")) {
      const start = i;
      i += 2;
      while (i < lines.length && (lines[i] ?? "").trim() && TABLE_ROW.test(lines[i] ?? "")) i += 1;
      const raw = lines.slice(start, i).join("\n");
      rawBlocks.push({ index: rawBlocks.length, kind: "table", raw, text: stripMarkdownInline(raw), heading: currentHeading });
      continue;
    }

    if (BLOCKQUOTE_LINE.test(line)) {
      const start = i;
      i += 1;
      while (i < lines.length && (lines[i] ?? "").trim() && BLOCKQUOTE_LINE.test(lines[i] ?? "")) i += 1;
      const raw = lines.slice(start, i).join("\n");
      rawBlocks.push({ index: rawBlocks.length, kind: "blockquote", raw, text: stripMarkdownInline(raw), heading: currentHeading });
      continue;
    }

    if (LIST_LINE.test(line)) {
      const start = i;
      i += 1;
      while (i < lines.length) {
        const next = lines[i] ?? "";
        if (!next.trim()) {
          if (i + 1 < lines.length && (/^ {2,}|\t/.test(lines[i + 1] ?? "") || LIST_LINE.test(lines[i + 1] ?? ""))) {
            i += 1;
            continue;
          }
          break;
        }
        if (LIST_LINE.test(next) || /^ {2,}|\t/.test(next)) {
          i += 1;
          continue;
        }
        break;
      }
      const raw = lines.slice(start, i).join("\n");
      rawBlocks.push({ index: rawBlocks.length, kind: "list", raw, text: stripMarkdownInline(raw), heading: currentHeading });
      continue;
    }

    const start = i;
    i += 1;
    while (i < lines.length && !isAtomicStart(lines, i)) i += 1;
    const raw = lines.slice(start, i).join("\n");
    rawBlocks.push({ index: rawBlocks.length, kind: "paragraph", raw, text: stripMarkdownInline(raw), heading: currentHeading });
  }

  const tocLevels = rawBlocks
    .filter((b): b is Omit<MarkdownBlock, "tocDepth"> & { headingLevel: number } => b.kind === "heading" && (b.headingLevel ?? 99) <= 3 && b.text.length > 0)
    .map((b) => b.headingLevel);
  const minLevel = tocLevels.length ? Math.min(...tocLevels) : 1;

  const blocks: MarkdownBlock[] = rawBlocks.map((block) =>
    block.kind === "heading" && block.headingLevel && block.headingLevel <= 3 && block.text
      ? { ...block, tocDepth: block.headingLevel - minLevel }
      : block,
  );

  return { blocks, chapters };
};

export const parseMarkdownResource = (raw: string): ParsedMarkdownResource => {
  const { meta, body } = parseFrontmatter(raw);
  const { blocks, chapters } = splitMarkdownBlocks(body);
  if (!meta.title) {
    const h1 = blocks.find((block) => block.kind === "heading" && block.headingLevel === 1 && block.text);
    if (h1) meta.title = h1.text;
  }
  return { meta, body, blocks, chapters };
};

/**
 * Turns bare `[n]` citation markers (outside code fences, inline code, math, and existing Markdown links)
 * into `[n](#cite-n)` when citation `n` exists in `knownNumbers`, so ReactMarkdown renders every citation
 * through the same interactive badge component.
 */
export const linkifyCitations = (raw: string, knownNumbers: ReadonlySet<number>): string => {
  if (knownNumbers.size === 0) return raw;
  /* Preserve fenced code, inline code, display math, and existing Markdown links untouched. */
  return raw.replace(
    /(^ {0,3}(?:`{3,}|~{3,})[\s\S]*?$|`[^`\n]*`|\$\$[\s\S]*?\$\$|!?\[[^\]]*\]\([^)]*\))|\[(\d+)\](?!\(|\[|:)/gm,
    (whole, protectedToken: string | undefined, digits: string | undefined) => {
      if (protectedToken !== undefined) return protectedToken;
      const num = Number(digits);
      return knownNumbers.has(num) ? `[${num}](#cite-${num})` : whole;
    },
  );
};

export interface GlanceSpan {
  start: number;
  end: number;
  /** The canonical term key from pre-generated glances. */
  term: string;
}

const WORD_CHAR = /[\p{L}\p{N}_-]/u;

/**
 * Finds non-overlapping whole-word or whole-phrase occurrences of pre-generated Glance terms inside plain text.
 * Longest terms match first so multi-word technical phrases ("KV cache") win over single words ("cache").
 */
export const findGlanceSpans = (text: string, terms: readonly string[]): GlanceSpan[] => {
  if (!text || terms.length === 0) return [];
  const normalized = [...new Set(terms.map((t) => t.trim()).filter((t) => t.length >= 2))].sort((a, b) => b.length - a.length);
  if (!normalized.length) return [];

  const lower = text.toLowerCase();
  const candidates: GlanceSpan[] = [];

  for (const term of normalized) {
    const target = term.toLowerCase();
    let from = 0;
    while (from <= lower.length - target.length) {
      const idx = lower.indexOf(target, from);
      if (idx === -1) break;
      const end = idx + target.length;
      const beforeOk = idx === 0 || !WORD_CHAR.test(text[idx - 1]!);
      const afterOk = end === text.length || !WORD_CHAR.test(text[end]!);
      if (beforeOk && afterOk) {
        candidates.push({ start: idx, end, term });
      }
      from = idx + 1;
    }
  }

  if (!candidates.length) return [];
  /* Keep longest match first when spans overlap; then return in reading order. */
  candidates.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const kept: GlanceSpan[] = [];
  for (const span of candidates) {
    if (kept.some((existing) => span.start < existing.end && span.end > existing.start)) continue;
    kept.push(span);
  }
  return kept.sort((a, b) => a.start - b.start);
};
