import { createHash } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { DOMParser, type Document as XmlDocument, type Element as XmlElement, type Node as XmlNode } from "@xmldom/xmldom";
import { parseFrontmatter, type ResourceCitation, type ResourceKind } from "@/lib/shared/markdown-resource";
import {
  normalizePublishedAt,
  validateMarkdownSnapshot,
  type ValidationResult,
} from "@/lib/shared/resource-validator";
import type { BookId } from "@/lib/shared/types";
import { getConfig } from "./config";
import { resourceIdOf, resourcesDir } from "./resources";
import { pdfBlocks } from "./search/book-text";
import { bookText } from "./search/index";
import { serialized, writeFileAtomic } from "./store";

export type ExtractionPath = "raw-md" | "arxiv-html" | "arxiv-pdf" | "static-html" | "fallback" | "youtube" | "direct";

export interface ExtractedSource {
  title: string;
  author: string | null;
  publishedAt: string;
  canonicalUrl: string | null;
  kind: ResourceKind;
  markdown: string;
  rawHtmlBytes: number;
  expectedHeadings: number;
  pathUsed: ExtractionPath;
}

export interface ScrapeOptions {
  fetchFn?: typeof fetch;
  fallbackFn?: (url: string) => Promise<Partial<ExtractedSource> | null>;
  dataDir?: string;
  allowPrivateHosts?: boolean;
  cacheAssets?: boolean;
  indexForSearch?: boolean;
}

export interface ImportResourceInput {
  url?: string;
  markdown?: string;
  title?: string;
  author?: string | null;
  publishedAt?: string | null;
  canonicalUrl?: string | null;
  kind?: ResourceKind;
  folder?: string;
  slug?: string;
  citations?: ResourceCitation[];
  glances?: Record<string, string>;
}

export interface ImportedResource {
  id: BookId;
  slug: string;
  relPath: string;
  absPath: string;
  title: string;
  author: string | null;
  publishedAt: string;
  canonicalUrl: string | null;
  kind: ResourceKind;
  wordCount: number;
  headingCount: number;
  sha256: string;
  pathUsed: ExtractionPath;
  validation: ValidationResult;
}

export class ResourceImportError extends Error {
  override name = "ResourceImportError";
  constructor(
    message: string,
    readonly status: number,
    readonly validation?: ValidationResult,
  ) {
    super(message);
  }
}

const PRIVATE_HOST = /^(?:localhost|127\.\d+\.\d+\.\d+|0\.0\.0\.0|::1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|169\.254\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)$/i;

export const assertSafeUrl = (raw: string, allowPrivateHosts = false): URL => {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new ResourceImportError("The URL is not valid.", 400);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ResourceImportError("Only http and https URLs can be imported.", 400);
  }
  if (!allowPrivateHosts && PRIVATE_HOST.test(parsed.hostname)) {
    throw new ResourceImportError("Private or local network URLs cannot be imported.", 400);
  }
  return parsed;
};

const slugify = (input: string): string => {
  const clean = input
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return clean || "resource";
};

const uniqueSlug = (base: string, seed: string): string => {
  const short = createHash("sha256").update(seed).digest("hex").slice(0, 8);
  return `${slugify(base)}-${short}`;
};

const isYouTubeUrl = (url: URL): boolean =>
  /(?:^|\.)youtube\.com$/i.test(url.hostname) || /(?:^|\.)youtu\.be$/i.test(url.hostname);

const extractYouTubeId = (url: URL): string | null => {
  if (/(?:^|\.)youtu\.be$/i.test(url.hostname)) return url.pathname.replace(/^\/+/, "").split("/")[0] || null;
  const v = url.searchParams.get("v");
  if (v) return v;
  const embed = /^\/(?:embed|shorts|live)\/([^/?]+)/.exec(url.pathname);
  return embed?.[1] ?? null;
};

const extractArxivId = (url: URL): string | null => {
  if (!/(?:^|\.)(?:arxiv\.org|ar5iv\.labs\.arxiv\.org)$/i.test(url.hostname)) return null;
  const match = /^\/(?:abs|pdf|html)\/([^/?#]+?)(?:\.pdf)?$/i.exec(url.pathname);
  return match?.[1] ?? null;
};

/** Rewrites GitHub & HuggingFace URLs to direct raw Markdown (`README.md` / `blob`) for Path 1 direct fetch. */
export const rewriteRawMarkdownUrl = (url: URL): URL | null => {
  if (/^raw\.githubusercontent\.com$/i.test(url.hostname) && /\.(?:md|mdx|txt)$/i.test(url.pathname)) {
    return url;
  }
  if (/^(?:www\.)?github\.com$/i.test(url.hostname)) {
    const blob = /^\/([^/]+)\/([^/]+)\/blob\/(.+\.(?:md|mdx))$/i.exec(url.pathname);
    if (blob) {
      return new URL(`https://raw.githubusercontent.com/${blob[1]}/${blob[2]}/${blob[3]}`);
    }
    const repo = /^\/([^/]+)\/([^/]+)\/?$/i.exec(url.pathname);
    if (repo && !["topics", "explore", "settings", "orgs", "marketplace"].includes(repo[1].toLowerCase())) {
      return new URL(`https://raw.githubusercontent.com/${repo[1]}/${repo[2]}/HEAD/README.md`);
    }
  }
  if (/^(?:www\.)?huggingface\.co$/i.test(url.hostname)) {
    const space = /^\/spaces\/([^/]+)\/([^/]+)\/?$/i.exec(url.pathname);
    if (space) {
      return new URL(`https://huggingface.co/spaces/${space[1]}/${space[2]}/raw/main/README.md`);
    }
    const repo = /^\/([^/]+)\/([^/]+)\/?$/i.exec(url.pathname);
    if (repo && !["spaces", "datasets", "models", "docs", "blog", "papers", "posts"].includes(repo[1].toLowerCase())) {
      return new URL(`https://huggingface.co/${repo[1]}/${repo[2]}/raw/main/README.md`);
    }
  }
  if (/(?:\/llms(?:-full)?\.txt|\.(?:md|mdx))$/i.test(url.pathname)) {
    return url;
  }
  return null;
};

const isElement = (node: XmlNode): node is XmlElement => node.nodeType === 1;
const isText = (node: XmlNode) => node.nodeType === 3 || node.nodeType === 4;
const childNodesOf = (node: XmlNode): XmlNode[] => Array.from((node.childNodes ?? []) as ArrayLike<XmlNode>);
const childElements = (node: XmlNode): XmlElement[] => childNodesOf(node).filter(isElement);

const findElements = (root: XmlNode, predicate: (el: XmlElement) => boolean): XmlElement[] => {
  const out: XmlElement[] = [];
  const visit = (node: XmlNode) => {
    for (const el of childElements(node)) {
      if (predicate(el)) out.push(el);
      visit(el);
    }
  };
  visit(root);
  return out;
};

const SKIP_TAGS = new Set([
  "script",
  "style",
  "noscript",
  "template",
  "svg",
  "iframe",
  "nav",
  "footer",
  "aside",
  "form",
  "button",
  "input",
  "select",
  "textarea",
  "dialog",
]);

const CHROME_CLASS_RE = /\b(?:cookie|consent|banner|sidebar|navbar|nav-bar|breadcrumb|share-buttons|newsletter|comments|related-posts|footer|menu)\b/i;

const isChromeElement = (el: XmlElement): boolean => {
  const tag = (el.localName ?? el.nodeName).toLowerCase();
  if (SKIP_TAGS.has(tag)) return true;
  const role = (el.getAttribute("role") ?? "").toLowerCase();
  if (role === "navigation" || role === "banner" || role === "contentinfo" || role === "complementary") return true;
  const cls = `${el.getAttribute("class") ?? ""} ${el.getAttribute("id") ?? ""}`;
  if (CHROME_CLASS_RE.test(cls) && tag !== "article" && tag !== "main" && tag !== "body") return true;
  return false;
};

const collapseWs = (text: string): string => text.replace(/\u00a0/g, " ").replace(/[ \t\r\n]+/g, " ");

const resolveUrl = (href: string, baseUrl: string | null): string => {
  if (!href.trim()) return "";
  if (!baseUrl) return href.trim();
  try {
    return new URL(href.trim(), baseUrl).toString();
  } catch {
    return href.trim();
  }
};

const extractTexAnnotation = (mathEl: XmlElement): string | null => {
  const annotations = findElements(mathEl, (el) => (el.localName ?? el.nodeName).toLowerCase() === "annotation");
  const tex = annotations.find((a) => /tex/i.test(a.getAttribute("encoding") ?? "")) ?? annotations[0];
  const value = (tex?.textContent ?? mathEl.getAttribute("alttext") ?? "").trim();
  return value || null;
};

const codeLanguageOf = (el: XmlElement): string => {
  const cls = `${el.getAttribute("class") ?? ""} ${el.getAttribute("data-lang") ?? ""}`;
  const match = /\b(?:language|lang)-([a-z0-9_+#.-]+)/i.exec(cls);
  return match?.[1]?.toLowerCase() ?? "";
};

const serializeInline = (node: XmlNode, baseUrl: string | null): string => {
  if (isText(node)) return collapseWs(node.nodeValue ?? "");
  if (!isElement(node)) return "";
  if (isChromeElement(node)) return "";
  const tag = (node.localName ?? node.nodeName).toLowerCase();

  if (tag === "br") return "  \n";
  if (tag === "code") {
    const raw = (node.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!raw) return "";
    return raw.includes("`") ? `\`\` ${raw} \`\`` : `\`${raw}\``;
  }
  if (tag === "math") {
    const tex = extractTexAnnotation(node);
    if (!tex) return collapseWs(node.textContent ?? "").trim();
    const display = (node.getAttribute("display") ?? "").toLowerCase() === "block";
    return display ? `\n\n$$\n${tex}\n$$\n\n` : `$${tex}$`;
  }
  if (tag === "strong" || tag === "b") {
    const inner = childNodesOf(node).map((c) => serializeInline(c, baseUrl)).join("").trim();
    return inner ? `**${inner}**` : "";
  }
  if (tag === "em" || tag === "i") {
    const inner = childNodesOf(node).map((c) => serializeInline(c, baseUrl)).join("").trim();
    return inner ? `*${inner}*` : "";
  }
  if (tag === "img") {
    const src = resolveUrl(node.getAttribute("src") ?? "", baseUrl);
    if (!src || src.startsWith("data:")) return "";
    const alt = (node.getAttribute("alt") ?? "").replace(/[\[\]]/g, "").trim();
    return `![${alt}](${src})`;
  }
  if (tag === "a") {
    const href = resolveUrl(node.getAttribute("href") ?? "", baseUrl);
    const label = childNodesOf(node).map((c) => serializeInline(c, baseUrl)).join("").trim();
    if (!label) return "";
    if (!href || href.startsWith("javascript:")) return label;
    return `[${label}](${href})`;
  }

  return childNodesOf(node).map((c) => serializeInline(c, baseUrl)).join("");
};

const serializeTable = (tableEl: XmlElement, baseUrl: string | null): string => {
  const trs = findElements(tableEl, (el) => (el.localName ?? el.nodeName).toLowerCase() === "tr");
  if (!trs.length) return "";
  const rows = trs
    .map((tr) =>
      childElements(tr)
        .filter((cell) => {
          const t = (cell.localName ?? cell.nodeName).toLowerCase();
          return t === "th" || t === "td";
        })
        .map((cell) => serializeInline(cell, baseUrl).replace(/\|/g, "\\|").replace(/\n+/g, " ").trim()),
    )
    .filter((row) => row.length > 0);
  if (!rows.length) return "";
  const cols = Math.max(...rows.map((r) => r.length));
  const pad = (row: string[]) => Array.from({ length: cols }, (_, i) => row[i] ?? "");
  const header = pad(rows[0]!);
  const sep = Array.from({ length: cols }, () => "---");
  const body = rows.slice(1).map(pad);
  return [`| ${header.join(" | ")} |`, `| ${sep.join(" | ")} |`, ...body.map((r) => `| ${r.join(" | ")} |`)].join("\n");
};

const serializeBlocks = (node: XmlNode, baseUrl: string | null): string[] => {
  const blocks: string[] = [];
  for (const child of childNodesOf(node)) {
    if (isText(child)) {
      const text = collapseWs(child.nodeValue ?? "").trim();
      if (text) blocks.push(text);
      continue;
    }
    if (!isElement(child) || isChromeElement(child)) continue;
    const tag = (child.localName ?? child.nodeName).toLowerCase();

    if (/^h[1-6]$/.test(tag)) {
      const level = Number(tag[1]);
      const text = serializeInline(child, baseUrl).replace(/\n+/g, " ").trim();
      if (text) blocks.push(`${"#".repeat(level)} ${text}`);
      continue;
    }
    if (tag === "pre") {
      const codeEl = childElements(child).find((el) => (el.localName ?? el.nodeName).toLowerCase() === "code");
      const lang = codeLanguageOf(codeEl ?? child);
      const raw = (codeEl?.textContent ?? child.textContent ?? "").replace(/\r\n?/g, "\n").replace(/\n+$/, "");
      if (raw.trim()) {
        const fence = raw.includes("```") ? "~~~" : "```";
        blocks.push(`${fence}${lang}\n${raw}\n${fence}`);
      }
      continue;
    }
    if (tag === "math") {
      const tex = extractTexAnnotation(child);
      if (tex) blocks.push(`$$\n${tex}\n$$`);
      continue;
    }
    if (tag === "table") {
      const md = serializeTable(child, baseUrl);
      if (md) blocks.push(md);
      continue;
    }
    if (tag === "blockquote") {
      const inner = serializeBlocks(child, baseUrl).join("\n\n").trim();
      if (inner) blocks.push(inner.split("\n").map((l) => `> ${l}`).join("\n"));
      continue;
    }
    if (tag === "ul" || tag === "ol") {
      const items = childElements(child).filter((el) => (el.localName ?? el.nodeName).toLowerCase() === "li");
      const lines = items
        .map((li, idx) => {
          const text = serializeInline(li, baseUrl).replace(/\n+/g, " ").trim();
          return text ? `${tag === "ol" ? `${idx + 1}.` : "-"} ${text}` : "";
        })
        .filter(Boolean);
      if (lines.length) blocks.push(lines.join("\n"));
      continue;
    }
    if (tag === "p" || tag === "figcaption") {
      const text = serializeInline(child, baseUrl).trim();
      if (text) blocks.push(text);
      continue;
    }
    if (tag === "hr") {
      blocks.push("---");
      continue;
    }
    if (tag === "img") {
      const md = serializeInline(child, baseUrl).trim();
      if (md) blocks.push(md);
      continue;
    }

    blocks.push(...serializeBlocks(child, baseUrl));
  }
  return blocks;
};

const parseHtmlDocument = (html: string): XmlDocument => {
  /* Strip doctype and self-closing void tags that strict XML parsers stumble on, while keeping tag structure intact. */
  const cleaned = html
    .replace(/<!DOCTYPE[^>]*>/i, "")
    .replace(/<(meta|link|br|hr|img|input|source|area|base|col|embed|param|track|wbr)\b([^>]*?)(?<!\/)>/gi, "<$1$2/>");
  return new DOMParser({
    onError: () => undefined,
  }).parseFromString(cleaned, "text/html");
};

/** Extracts metadata and clean Markdown from an HTML document deterministically (0 LLM tokens). */
export const htmlToMarkdown = (
  html: string,
  sourceUrl: string | null,
): { title: string; author: string | null; publishedAt: string; canonicalUrl: string | null; markdown: string; expectedHeadings: number } => {
  const doc = parseHtmlDocument(html);
  const metas = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "meta");
  const metaValue = (names: readonly string[]): string | null => {
    for (const name of names) {
      const found = metas.find(
        (m) =>
          (m.getAttribute("name") ?? "").toLowerCase() === name ||
          (m.getAttribute("property") ?? "").toLowerCase() === name,
      );
      const content = found?.getAttribute("content")?.trim();
      if (content) return content;
    }
    return null;
  };

  const titleEl = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "title")[0];
  const h1El = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "h1")[0];
  const title =
    metaValue(["og:title", "twitter:title", "citation_title"]) ||
    collapseWs(h1El?.textContent ?? "").trim() ||
    collapseWs(titleEl?.textContent ?? "").trim() ||
    "Untitled Resource";

  const author = metaValue(["author", "article:author", "citation_author", "dc.creator"]);
  const timeEl = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "time")[0];
  const rawDate =
    metaValue(["article:published_time", "og:published_time", "date", "pubdate", "citation_publication_date", "dc.date"]) ??
    timeEl?.getAttribute("datetime") ??
    null;
  const publishedAt = normalizePublishedAt(rawDate);

  const canonicalLink = findElements(
    doc,
    (el) => (el.localName ?? el.nodeName).toLowerCase() === "link" && (el.getAttribute("rel") ?? "").toLowerCase() === "canonical",
  )[0]?.getAttribute("href");
  const canonicalUrl = canonicalLink ? resolveUrl(canonicalLink, sourceUrl) : sourceUrl;

  const articles = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "article");
  const mains = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "main");
  const bodies = findElements(doc, (el) => (el.localName ?? el.nodeName).toLowerCase() === "body");
  const root =
    articles.sort((a, b) => (b.textContent?.length ?? 0) - (a.textContent?.length ?? 0))[0] ??
    mains[0] ??
    bodies[0] ??
    doc.documentElement;

  const expectedHeadings = root
    ? findElements(root, (el) => /^h[1-3]$/.test((el.localName ?? el.nodeName).toLowerCase()) && !isChromeElement(el)).length
    : 0;

  const blocks = root ? serializeBlocks(root, canonicalUrl) : [];
  const markdown = blocks
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { title, author, publishedAt, canonicalUrl, markdown, expectedHeadings };
};

const fetchText = async (fetchFn: typeof fetch, url: string, accept: string): Promise<{ text: string; contentType: string; finalUrl: string }> => {
  const response = await fetchFn(url, {
    headers: {
      Accept: accept,
      "User-Agent": "Margo/0.1 (local learning snapshot)",
    },
    redirect: "follow",
  });
  if (!response.ok) {
    throw new ResourceImportError(`Could not fetch ${url} (HTTP ${response.status}).`, 422);
  }
  return {
    text: await response.text(),
    contentType: response.headers.get("content-type") ?? "",
    finalUrl: response.url || url,
  };
};

/**
 * Runs the 4-path deterministic extraction pipeline:
 * 1. Raw `.md` / `llms.txt` / GitHub blob→raw
 * 2. arXiv HTML (`arxiv.org/html/<id>`) with PDF fallback
 * 3. Static HTML → cleaned Markdown
 * 4. JS-locked / YouTube fallback (`fallbackFn`)
 */
export const extractFromUrl = async (rawUrl: string, options: ScrapeOptions = {}): Promise<ExtractedSource> => {
  const fetchFn = options.fetchFn ?? globalThis.fetch;
  const parsedUrl = assertSafeUrl(rawUrl, options.allowPrivateHosts);

  /* Path 4 (YouTube) */
  if (isYouTubeUrl(parsedUrl)) {
    const videoId = extractYouTubeId(parsedUrl);
    if (options.fallbackFn) {
      const fb = await options.fallbackFn(parsedUrl.toString());
      if (fb?.markdown) {
        return {
          title: fb.title || `YouTube Video ${videoId ?? ""}`.trim(),
          author: fb.author ?? null,
          publishedAt: normalizePublishedAt(fb.publishedAt),
          canonicalUrl: fb.canonicalUrl ?? parsedUrl.toString(),
          kind: "video",
          markdown: fb.markdown,
          rawHtmlBytes: 0,
          expectedHeadings: 0,
          pathUsed: "youtube",
        };
      }
    }
    throw new ResourceImportError(
      "YouTube transcript extraction needs a configured transcript fallback or pasted transcript.",
      422,
    );
  }

  /* Path 1: Raw Markdown / llms.txt */
  const rawMdUrl = rewriteRawMarkdownUrl(parsedUrl);
  if (rawMdUrl) {
    const { text, finalUrl } = await fetchText(fetchFn, rawMdUrl.toString(), "text/markdown, text/plain;q=0.9, */*;q=0.1");
    const parsed = parseFrontmatter(text);
    const title = parsed.meta.title || path.posix.basename(rawMdUrl.pathname).replace(/\.(?:md|mdx|txt)$/i, "") || "Markdown Resource";
    return {
      title,
      author: parsed.meta.author,
      publishedAt: normalizePublishedAt(parsed.meta.publishedAt),
      canonicalUrl: parsed.meta.canonicalUrl ?? finalUrl,
      kind: parsed.meta.kind ?? "doc",
      markdown: parsed.body.trim(),
      rawHtmlBytes: 0,
      expectedHeadings: 0,
      pathUsed: "raw-md",
    };
  }

  /* Path 2: arXiv HTML (with PDF fallback) */
  const arxivId = extractArxivId(parsedUrl);
  if (arxivId) {
    const htmlUrl = `https://arxiv.org/html/${arxivId}`;
    try {
      const { text } = await fetchText(fetchFn, htmlUrl, "text/html,application/xhtml+xml");
      const converted = htmlToMarkdown(text, `https://arxiv.org/abs/${arxivId}`);
      return {
        title: converted.title,
        author: converted.author,
        publishedAt: converted.publishedAt,
        canonicalUrl: `https://arxiv.org/abs/${arxivId}`,
        kind: "paper",
        markdown: converted.markdown,
        rawHtmlBytes: Buffer.byteLength(text, "utf8"),
        expectedHeadings: converted.expectedHeadings,
        pathUsed: "arxiv-html",
      };
    } catch {
      const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
      const pdfResponse = await fetchFn(pdfUrl, { headers: { Accept: "application/pdf" }, redirect: "follow" });
      if (!pdfResponse.ok) {
        throw new ResourceImportError(`Could not fetch arXiv paper ${arxivId}.`, 422);
      }
      const bytes = new Uint8Array(await pdfResponse.arrayBuffer());
      const blocks = await pdfBlocks(bytes);
      const markdown = blocks.map((b) => b.text).join("\n\n").trim();
      return {
        title: `arXiv:${arxivId}`,
        author: null,
        publishedAt: "unknown",
        canonicalUrl: `https://arxiv.org/abs/${arxivId}`,
        kind: "paper",
        markdown,
        rawHtmlBytes: 0,
        expectedHeadings: 0,
        pathUsed: "arxiv-pdf",
      };
    }
  }

  /* Path 3: Static Web HTML */
  const { text, contentType, finalUrl } = await fetchText(
    fetchFn,
    parsedUrl.toString(),
    "text/markdown, text/html;q=0.9, application/xhtml+xml;q=0.8",
  );
  if (/^text\/(?:markdown|plain)\b/i.test(contentType)) {
    const parsed = parseFrontmatter(text);
    return {
      title: parsed.meta.title || parsedUrl.hostname,
      author: parsed.meta.author,
      publishedAt: normalizePublishedAt(parsed.meta.publishedAt),
      canonicalUrl: parsed.meta.canonicalUrl ?? finalUrl,
      kind: parsed.meta.kind ?? "article",
      markdown: parsed.body.trim(),
      rawHtmlBytes: 0,
      expectedHeadings: 0,
      pathUsed: "raw-md",
    };
  }

  const converted = htmlToMarkdown(text, finalUrl);
  const rawHtmlBytes = Buffer.byteLength(text, "utf8");
  const candidate: ExtractedSource = {
    title: converted.title,
    author: converted.author,
    publishedAt: converted.publishedAt,
    canonicalUrl: converted.canonicalUrl ?? finalUrl,
    kind: "article",
    markdown: converted.markdown,
    rawHtmlBytes,
    expectedHeadings: converted.expectedHeadings,
    pathUsed: "static-html",
  };

  /* Automatic Path 4 retry when Gate 2 flags truncation / JS-locked shell. */
  const check = validateMarkdownSnapshot(candidate.markdown, {
    canonicalUrl: candidate.canonicalUrl,
    publishedAt: candidate.publishedAt,
    rawHtmlBytes: candidate.rawHtmlBytes,
    expectedHeadings: candidate.expectedHeadings,
  });
  if (!check.ok && check.retryWithFallback && options.fallbackFn) {
    const fallback = await options.fallbackFn(parsedUrl.toString());
    if (fallback?.markdown) {
      return {
        title: fallback.title || candidate.title,
        author: fallback.author ?? candidate.author,
        publishedAt: normalizePublishedAt(fallback.publishedAt ?? candidate.publishedAt),
        canonicalUrl: fallback.canonicalUrl ?? candidate.canonicalUrl,
        kind: fallback.kind ?? candidate.kind,
        markdown: fallback.markdown,
        rawHtmlBytes: 0,
        expectedHeadings: 0,
        pathUsed: "fallback",
      };
    }
  }

  return candidate;
};

const ASSET_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const MAX_ASSETS = 12;
const MAX_ASSET_BYTES = 5 * 1024 * 1024;

/** Downloads remote Markdown images into `DATA_DIR/resources/<slug>/assets/` and rewrites links to local routes. */
const cacheMarkdownAssets = async (
  markdown: string,
  bookId: BookId,
  resourceDir: string,
  fetchFn: typeof fetch,
  allowPrivateHosts: boolean,
): Promise<string> => {
  const urls = [...new Set([...markdown.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]!))].slice(0, MAX_ASSETS);
  if (!urls.length) return markdown;
  const assetsFolder = path.join(/*turbopackIgnore: true*/ resourceDir, "assets");
  let updated = markdown;

  for (const imageUrl of urls) {
    try {
      const safe = assertSafeUrl(imageUrl, allowPrivateHosts);
      const response = await fetchFn(safe.toString(), { redirect: "follow" });
      if (!response.ok) continue;
      const mime = (response.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
      const ext = ASSET_EXT[mime];
      if (!ext) continue;
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_ASSET_BYTES) continue;
      const filename = `${createHash("sha256").update(bytes).digest("hex").slice(0, 16)}${ext}`;
      await mkdir(assetsFolder, { recursive: true });
      await writeFileAtomic(path.join(/*turbopackIgnore: true*/ assetsFolder, filename), bytes);
      updated = updated.split(`(${imageUrl})`).join(`(/api/books/${bookId}/assets/${filename})`);
    } catch {
      /* Leave original image URL intact if caching one figure fails. */
    }
  }
  return updated;
};

const formatFrontmatter = (fields: {
  id: BookId;
  kind: ResourceKind;
  title: string;
  author: string | null;
  folder: string | null;
  canonicalUrl: string | null;
  publishedAt: string;
  fetchedAt: string;
  sha256: string;
  wordCount: number;
}): string => {
  const lines = [
    "---",
    `id: ${fields.id}`,
    `kind: ${fields.kind}`,
    `title: ${JSON.stringify(fields.title)}`,
    ...(fields.author ? [`author: ${JSON.stringify(fields.author)}`] : []),
    ...(fields.folder ? [`folder: ${JSON.stringify(fields.folder)}`] : []),
    ...(fields.canonicalUrl ? [`canonicalUrl: ${JSON.stringify(fields.canonicalUrl)}`] : []),
    `publishedAt: ${JSON.stringify(fields.publishedAt)}`,
    `fetchedAt: ${JSON.stringify(fields.fetchedAt)}`,
    `sha256: ${JSON.stringify(fields.sha256)}`,
    `wordCount: ${fields.wordCount}`,
    "---",
  ];
  return lines.join("\n");
};

/**
 * Fetches (or accepts direct Markdown), runs Gate 1 & Gate 2 anti-cut-off validation, writes the immutable
 * Snapshot to `DATA_DIR/resources/<slug>/source.md`, caches figures locally, and indexes it for BM25 search.
 */
export const importResource = async (input: ImportResourceInput, options: ScrapeOptions = {}): Promise<ImportedResource> => {
  const dataDir = options.dataDir ?? getConfig().dataDir;
  const fetchFn = options.fetchFn ?? globalThis.fetch;

  let extracted: ExtractedSource;
  if (input.url) {
    extracted = await extractFromUrl(input.url, options);
  } else if (typeof input.markdown === "string" && input.markdown.trim()) {
    const parsed = parseFrontmatter(input.markdown);
    extracted = {
      title: input.title?.trim() || parsed.meta.title || "Untitled Resource",
      author: input.author ?? parsed.meta.author,
      publishedAt: normalizePublishedAt(input.publishedAt ?? parsed.meta.publishedAt),
      canonicalUrl: input.canonicalUrl ?? parsed.meta.canonicalUrl,
      kind: input.kind ?? parsed.meta.kind ?? "snapshot",
      markdown: parsed.body.trim(),
      rawHtmlBytes: 0,
      expectedHeadings: 0,
      pathUsed: "direct",
    };
  } else {
    throw new ResourceImportError("Provide either a url or markdown content to import.", 400);
  }

  const title = input.title?.trim() || extracted.title;
  const author = input.author !== undefined ? input.author : extracted.author;
  const kind = input.kind ?? extracted.kind;
  const canonicalUrl = input.canonicalUrl ?? extracted.canonicalUrl;

  const validation = validateMarkdownSnapshot(extracted.markdown, {
    canonicalUrl,
    publishedAt: extracted.publishedAt,
    rawHtmlBytes: extracted.rawHtmlBytes,
    expectedHeadings: extracted.expectedHeadings,
    minWords: extracted.pathUsed === "direct" ? 10 : undefined,
  });

  if (!validation.ok) {
    throw new ResourceImportError(
      `Resource failed validation (${validation.reasons.join(", ")}).`,
      422,
      validation,
    );
  }

  const slug = input.slug ? slugify(input.slug) : uniqueSlug(title, canonicalUrl ?? `${title}:${extracted.markdown.slice(0, 200)}`);
  const id = resourceIdOf(slug);
  const resourceDir = path.join(/*turbopackIgnore: true*/ resourcesDir(dataDir), slug);
  const absPath = path.join(/*turbopackIgnore: true*/ resourceDir, "source.md");
  const relPath = `resources/${slug}/source.md`;

  const body =
    options.cacheAssets !== false && extracted.pathUsed !== "direct"
      ? await cacheMarkdownAssets(extracted.markdown, id, resourceDir, fetchFn, Boolean(options.allowPrivateHosts))
      : extracted.markdown;

  const sha256 = createHash("sha256").update(body).digest("hex");
  const fetchedAt = new Date().toISOString();
  const content = `${formatFrontmatter({
    id,
    kind,
    title,
    author,
    folder: input.folder ?? null,
    canonicalUrl,
    publishedAt: validation.publishedAt,
    fetchedAt,
    sha256,
    wordCount: validation.wordCount,
  })}\n\n${body}\n`;

  await serialized(`resource:${id}`, async () => {
    await mkdir(resourceDir, { recursive: true });
    await writeFileAtomic(absPath, content);
    if (input.citations?.length) {
      await writeFileAtomic(
        path.join(/*turbopackIgnore: true*/ resourceDir, "meta.json"),
        JSON.stringify({ citations: input.citations }, null, 2),
      );
    }
    if (input.glances && Object.keys(input.glances).length > 0) {
      const glancesFile = path.join(/*turbopackIgnore: true*/ dataDir, "glances", `${id}.json`);
      await mkdir(path.dirname(glancesFile), { recursive: true });
      await writeFileAtomic(glancesFile, JSON.stringify(input.glances, null, 2));
    }
  });

  if (options.indexForSearch !== false) {
    await bookText(id, { extract: true, dataDir }).catch(() => null);
  }

  return {
    id,
    slug,
    relPath,
    absPath,
    title,
    author,
    publishedAt: validation.publishedAt,
    canonicalUrl,
    kind,
    wordCount: validation.wordCount,
    headingCount: validation.headingCount,
    sha256,
    pathUsed: extracted.pathUsed,
    validation,
  };
};
