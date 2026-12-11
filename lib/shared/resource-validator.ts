import { splitMarkdownBlocks } from "./markdown-resource";

export type ValidationFailureReason =
  | "invalid_url"
  | "paywall_or_login"
  | "too_short"
  | "unbalanced_code_fence"
  | "malformed_table"
  | "unbalanced_math"
  | "abrupt_cutoff"
  | "missing_headings";

export interface ValidationInput {
  canonicalUrl?: string | null;
  publishedAt?: string | null;
  rawHtmlBytes?: number;
  minWords?: number;
  expectedHeadings?: number;
}

export interface ValidationResult {
  ok: boolean;
  reasons: ValidationFailureReason[];
  wordCount: number;
  headingCount: number;
  publishedAt: string;
  /** True when the failure looks like a JS-locked shell or paywall/truncation that Path 4 fallback may recover. */
  retryWithFallback: boolean;
}

const PAYWALL_PATTERNS: readonly RegExp[] = [
  /\bsubscribe to continue\b/i,
  /\bsign in to read\b/i,
  /\blog in to continue\b/i,
  /\bcreate a free account to (?:read|continue)\b/i,
  /\benable javascript and cookies\b/i,
  /\bplease enable javascript to view\b/i,
  /\bverify you are human\b/i,
  /\baccess to this page has been denied\b/i,
  /\bmembers-only story\b/i,
  /\bthis post is for paid subscribers\b/i,
];

const ABRUPT_END_PATTERNS: readonly RegExp[] = [
  /(?:,\s*|\b(?:and|or|but|with|for|the|of|to|in|that|which|because)\s*)$/i,
  /(?:\.\.\.|…)\s*(?:read more|continue reading|show more)?\s*$/i,
  /\b(?:read more|continue reading)\s*$/i,
];

const countWords = (text: string): number => text.match(/\S+/g)?.length ?? 0;

/** Normalizes a publication date string into `YYYY-MM-DD`, `YYYY-MM`, `YYYY`, or `"unknown"`. */
export const normalizePublishedAt = (raw: string | null | undefined): string => {
  if (!raw || !raw.trim()) return "unknown";
  const trimmed = raw.trim();
  const iso = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?/.exec(trimmed);
  if (iso) {
    const year = Number(iso[1]);
    if (year >= 1950 && year <= 2100) {
      if (iso[2] && iso[3]) return `${iso[1]}-${iso[2]}-${iso[3]}`;
      if (iso[2]) return `${iso[1]}-${iso[2]}`;
      return iso[1];
    }
  }
  const parsed = Date.parse(trimmed);
  if (Number.isFinite(parsed)) {
    const date = new Date(parsed);
    const year = date.getUTCFullYear();
    if (year >= 1950 && year <= 2100) {
      return date.toISOString().slice(0, 10);
    }
  }
  return "unknown";
};

/** Checks that every fenced code block (` ``` ` or `~~~`) opens and closes cleanly. */
const hasBalancedCodeFences = (body: string): boolean => {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  let open: { marker: string; len: number } | null = null;
  for (const line of lines) {
    if (!open) {
      const match = /^ {0,3}(`{3,}|~{3,})/.exec(line);
      if (match) open = { marker: match[1][0]!, len: match[1].length };
    } else {
      const close = new RegExp(`^ {0,3}${open.marker}{${open.len},}[ \\t]*$`);
      if (close.test(line)) open = null;
    }
  }
  return open === null;
};

/** Checks that display math delimiters (`$$`) are balanced outside code fences. */
const hasBalancedDisplayMath = (body: string): boolean => {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  let inFence: { marker: string; len: number } | null = null;
  let inMath = false;
  for (const line of lines) {
    if (!inFence) {
      const fence = /^ {0,3}(`{3,}|~{3,})/.exec(line);
      if (fence) {
        inFence = { marker: fence[1][0]!, len: fence[1].length };
        continue;
      }
    } else {
      const close = new RegExp(`^ {0,3}${inFence.marker}{${inFence.len},}[ \\t]*$`);
      if (close.test(line)) inFence = null;
      continue;
    }
    const trimmed = line.trim();
    if (trimmed === "$$") {
      inMath = !inMath;
    } else if (trimmed.startsWith("$$")) {
      const rest = trimmed.slice(2);
      if (!rest.includes("$$")) inMath = !inMath;
    } else if (trimmed.endsWith("$$") && inMath) {
      inMath = false;
    }
  }
  return !inMath;
};

/** Checks that GFM table blocks have matching column counts between header, separator, and rows. */
const hasValidTables = (blocks: ReturnType<typeof splitMarkdownBlocks>["blocks"]): boolean => {
  const cellCount = (row: string) => {
    const trimmed = row.trim().replace(/^\|/, "").replace(/\|$/, "");
    return trimmed.split("|").length;
  };
  for (const block of blocks) {
    if (block.kind !== "table") continue;
    const rows = block.raw.split("\n").filter((r) => r.trim());
    if (rows.length < 2) return false;
    const expected = cellCount(rows[0]!);
    if (expected < 1) return false;
    for (let i = 1; i < rows.length; i += 1) {
      if (cellCount(rows[i]!) !== expected) return false;
    }
  }
  return true;
};

/**
 * Deterministic Gate 1 (authority/freshness) + Gate 2 (anti-cut-off & Markdown AST integrity) validator.
 * Runs in 0 LLM tokens before a scraped Snapshot enters a Course outline or `DATA_DIR/resources/`.
 */
export const validateMarkdownSnapshot = (body: string, input: ValidationInput = {}): ValidationResult => {
  const reasons: ValidationFailureReason[] = [];
  const publishedAt = normalizePublishedAt(input.publishedAt);

  if (input.canonicalUrl) {
    try {
      const parsed = new URL(input.canonicalUrl);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        reasons.push("invalid_url");
      }
    } catch {
      reasons.push("invalid_url");
    }
  }

  const { blocks } = splitMarkdownBlocks(body);
  const plain = blocks.map((b) => b.text).join(" ").trim();
  const wordCount = countWords(plain);
  const headingCount = blocks.filter((b) => b.kind === "heading").length;

  const isMultiKbHtml = (input.rawHtmlBytes ?? 0) >= 8_000;
  const minWords = input.minWords ?? (isMultiKbHtml ? 200 : 40);
  if (wordCount < minWords) {
    reasons.push("too_short");
  }

  const sampleForPaywall = `${plain.slice(0, 1200)}\n${plain.slice(-1200)}`;
  if (PAYWALL_PATTERNS.some((pattern) => pattern.test(sampleForPaywall)) && wordCount < 600) {
    reasons.push("paywall_or_login");
  }

  if (!hasBalancedCodeFences(body)) {
    reasons.push("unbalanced_code_fence");
  }

  if (!hasValidTables(blocks)) {
    reasons.push("malformed_table");
  }

  if (!hasBalancedDisplayMath(body)) {
    reasons.push("unbalanced_math");
  }

  const lastProse = [...blocks].reverse().find((b) => b.kind === "paragraph" || b.kind === "blockquote");
  if (lastProse && lastProse.text.length >= 20 && ABRUPT_END_PATTERNS.some((pattern) => pattern.test(lastProse.text))) {
    reasons.push("abrupt_cutoff");
  }

  if ((input.expectedHeadings ?? 0) >= 2 && headingCount === 0) {
    reasons.push("missing_headings");
  }

  const retryWithFallback =
    reasons.includes("too_short") ||
    reasons.includes("paywall_or_login") ||
    reasons.includes("abrupt_cutoff") ||
    reasons.includes("missing_headings");

  return {
    ok: reasons.length === 0,
    reasons,
    wordCount,
    headingCount,
    publishedAt,
    retryWithFallback,
  };
};

export interface MarkdownChunk {
  heading: string | null;
  startBlock: number;
  endBlock: number;
  wordCount: number;
  text: string;
}

/**
 * Chunks a Markdown body strictly on AST block boundaries (~`targetWords` per chunk),
 * never splitting inside a code fence, table, math block, or list.
 */
export const chunkMarkdownByAst = (body: string, targetWords = 300): MarkdownChunk[] => {
  const { blocks } = splitMarkdownBlocks(body);
  const chunks: MarkdownChunk[] = [];
  let current: { heading: string | null; startBlock: number; endBlock: number; wordCount: number; parts: string[] } | null = null;

  const flush = () => {
    if (!current || !current.parts.length) return;
    chunks.push({
      heading: current.heading,
      startBlock: current.startBlock,
      endBlock: current.endBlock,
      wordCount: current.wordCount,
      text: current.parts.join("\n\n"),
    });
    current = null;
  };

  for (const block of blocks) {
    const words = countWords(block.text);
    const majorHeading = block.kind === "heading" && (block.headingLevel ?? 99) <= 2;
    if (majorHeading && current && current.wordCount > 0) flush();
    if (!current) {
      current = {
        heading: block.heading,
        startBlock: block.index,
        endBlock: block.index,
        wordCount: words,
        parts: block.raw ? [block.raw] : [],
      };
    } else if (current.wordCount + words > targetWords && current.wordCount > 0) {
      flush();
      current = {
        heading: block.heading,
        startBlock: block.index,
        endBlock: block.index,
        wordCount: words,
        parts: block.raw ? [block.raw] : [],
      };
    } else {
      current.endBlock = block.index;
      current.wordCount += words;
      if (block.raw) current.parts.push(block.raw);
    }
  }
  flush();
  return chunks;
};
