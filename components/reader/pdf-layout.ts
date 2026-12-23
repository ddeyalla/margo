import type { TextContent } from "pdfjs-dist/types/src/display/api";
import type { Layout } from "./profile";

export function pageWidth(layout: Layout, width: number, height: number, ratio: number) {
  const fit = layout.fitPage ? Math.min(width, Math.max(120, height - 40) / ratio) : width;
  return Math.round((fit * layout.zoom) / 100);
}

/** Symmetric crop. Keep a safety border and never zoom a tiny fragment to fill the pane. */
export function marginOf(pixels: Uint8ClampedArray, width: number, height: number) {
  let margin = Math.floor(width * 0.2);
  let ink = false;
  for (let i = 0; i < width * height; i++) {
    if (pixels[4 * i + 3] < 32 || Math.min(pixels[4 * i], pixels[4 * i + 1], pixels[4 * i + 2]) > 245) continue;
    ink = true;
    const x = i % width;
    margin = Math.min(margin, x, width - x - 1);
    if (!margin) return 0;
  }
  return ink ? Math.max(0, margin / width - 0.018) : 0;
}

/* One small software-backed canvas reused across pages to avoid 2MB GPU->CPU readbacks on scroll. */
let marginSampler: CanvasRenderingContext2D | null = null;

export function pageMargin(canvas: HTMLCanvasElement) {
  marginSampler ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!marginSampler || !canvas.width || !canvas.height) return 0;
  const width = 96;
  const height = Math.max(1, Math.min(192, Math.round((width * canvas.height) / canvas.width)));
  marginSampler.canvas.width = width;
  marginSampler.canvas.height = height;
  marginSampler.drawImage(canvas, 0, 0, width, height);
  return marginOf(marginSampler.getImageData(0, 0, width, height).data, width, height);
}

type Line = { text: string; x: number; y: number; size: number; end: number; gaps: number[] };
export type Paragraph = { text: string; cells?: string[]; kind: "body" | "heading" | "small" | "title" };

/** Keep the original text stream, including each EOL. Changing order would invalidate
 * persisted [start,end) anchors. Reject interleaved columns instead of splicing sentences. */
export function paragraphs(content: TextContent): Paragraph[] | null {
  const lines: Line[] = [];
  let line: Line | undefined;
  let pending = "";
  let wideGaps = 0;
  for (const item of content.items) {
    if (!("str" in item)) continue;
    const [a, b, , , x, y] = item.transform;
    if (item.str.trim()) {
      if (Math.abs(b) > Math.abs(a) || item.dir === "ttb") return null;
      const size = item.height || Math.abs(a) || 1;
      if (!line) line = { text: pending, x, y, size, end: x, gaps: [] };
      else if (x - line.end > size * 1.8) line.gaps.push(line.text.length);
      pending = "";
      line.end = x + item.width;
    }
    const piece = item.str + (item.hasEOL ? "\n" : "");
    if (line) line.text += piece;
    else pending += piece;
    if (item.hasEOL && line) {
      if (line.gaps.length) wideGaps++;
      lines.push(line);
      line = undefined;
    }
  }
  if (line) lines.push(line);
  if (lines.length < 2 || wideGaps > Math.max(10, lines.length / 4)) return null;
  lines[lines.length - 1].text += pending;
  const body = lines.map((l) => l.size).sort((a, b) => a - b)[Math.floor(lines.length / 2)];
  const result: Paragraph[] = [];
  let jumps = 0;
  for (const [i, row] of lines.entries()) {
    const prev = lines[i - 1];
    const delta = prev ? prev.y - row.y : 0;
    if (prev && delta < -body * 3 && ++jumps > 5) return null;
    if (prev && Math.abs(delta) < body * 0.35 && row.x - prev.end > body * 2 && ++jumps > 5) return null;
    if (row.gaps.length) {
      const bounds = [0, ...row.gaps, row.text.length];
      const cells = row.gaps.map((_, index) => row.text.slice(bounds[index], bounds[index + 1]));
      cells.push(row.text.slice(bounds.at(-2)));
      result.push({ text: row.text, kind: "small", cells });
      continue;
    }
    const kind =
      row.size > body * 1.55 ? "title" : row.size > body * 1.13 ? "heading" : row.size < body * 0.87 ? "small" : "body";
    const last = result.at(-1);
    const starts =
      !prev ||
      delta <= 0 ||
      delta > row.size * 1.55 ||
      (kind !== "title" && row.x > prev.x + body * 0.8) ||
      prev.gaps.length ||
      /^\s*[•●▪]/u.test(row.text);
    if (last && last.kind === kind && !starts) last.text += row.text;
    else result.push({ text: row.text, kind });
  }
  return result;
}

let queue = Promise.resolve();
export function recognize(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<string> {
  const run = queue.then(async () => {
    signal.throwIfAborted();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) return "";
    const response = await fetch("/api/ocr", { method: "POST", body: blob, signal });
    return response.ok ? response.text() : "";
  });
  queue = run.then(
    () => {},
    () => {},
  );
  return run.catch(() => "");
}
