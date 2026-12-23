import type { PDFPageProxy, RenderTask, TextLayer } from "pdfjs-dist";
import type { Highlight } from "@/lib/shared/types";
import { isLightPage, rangeInLayer, textPieces } from "./pdf";
import { mergeLineBoxes } from "./rects";

export interface PdfSlot {
  page: number;
  margin?: number;
  measured?: number;
  previewOpen?: boolean;
  ocr?: AbortController;
  /** Holds the page. In Pages mode it is one screen tall with the page centred, and its top is where scrolling snaps. */
  sheet: HTMLDivElement;
  el: HTMLDivElement;
  /** Height over width, once the page has been measured. */
  ratio: number | null;
  /** The width the page is drawn at, in CSS pixels. */
  width: number;
  /** Bumped on every release so a stale render stops. */
  generation: number;
  /** The page being drawn, kept so a release can free what pdf.js holds for it. */
  proxy: PDFPageProxy | null;
  task: RenderTask | null;
  textLayer: TextLayer | null;
  /** Deferred TextLayer timer while scrolling fast. */
  textTimer?: number;
  /** The text layer has finished, so highlights can find their characters. */
  textReady: boolean;
}

const percent = (value: number, total: number) => `${(value / Math.max(1, total)) * 100}%`;

/* One small software-backed canvas, reused, to read a rendered page's colours from without stalling the GPU. */
let sampler: CanvasRenderingContext2D | null = null;

/** "light" for a page of mostly white paper, which dark mode inverts; "dark" for anything else. */
export const toneOf = (canvas: HTMLCanvasElement): "light" | "dark" => {
  sampler ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!sampler) return "dark";
  sampler.canvas.width = 24;
  sampler.canvas.height = 32;
  sampler.drawImage(canvas, 0, 0, 24, 32);
  return isLightPage(sampler.getImageData(0, 0, 24, 32).data) ? "light" : "dark";
};

/**
 * Draws a rendered page's highlights as tinted boxes between the canvas and
 * the text layer, by finding each one's characters in the text layer.
 */
export const paintPage = (slot: PdfSlot | undefined, highlights: Map<string, Highlight>, made: Set<string>) => {
  const layer = slot?.textReady ? slot.el.querySelector(":scope > .textLayer, :scope > .pdf-prose") : null;
  const marks = slot?.el.querySelector(":scope > .pdf-marks");
  if (!slot || !layer || !marks) return;
  const page = slot.el.getBoundingClientRect();
  const drawn: HTMLElement[] = [];
  let pieces: ReturnType<typeof textPieces> | null = null;
  for (const highlight of highlights.values()) {
    const { anchor } = highlight;
    if (anchor.kind !== "pdf" || anchor.page !== slot.page) continue;
    pieces ??= textPieces(layer);
    const range = rangeInLayer(layer, anchor.start, anchor.end, pieces);
    const glow = made.delete(highlight.id);
    for (const box of range ? mergeLineBoxes(range.getClientRects()) : []) {
      const mark = document.createElement("div");
      mark.className = "pdf-mark";
      mark.dataset.id = highlight.id;
      mark.style.left = percent(box.left - page.left, page.width);
      mark.style.top = percent(box.top - page.top, page.height);
      mark.style.width = percent(box.width, page.width);
      mark.style.height = percent(box.height, page.height);
      if (glow) {
        const coat = document.createElement("span");
        coat.className = "pdf-mark-glow animate-glow";
        mark.append(coat);
      }
      drawn.push(mark);
    }
  }
  marks.replaceChildren(...drawn);
};

/**
 * Bounded, viewport-prioritized render queue. Prevents rapid scrolling from launching
 * dozens of parallel PDF page renders that saturate the worker and main thread.
 */
export function createPdfRenderQueue(
  maxConcurrent: () => number,
  activePage: () => number,
  run: (slot: PdfSlot) => Promise<void>,
) {
  const pending = new Set<PdfSlot>();
  const running = new Set<PdfSlot>();
  let disposed = false;

  const pickNext = (): PdfSlot | null => {
    if (!pending.size) return null;
    const target = activePage();
    let best: PdfSlot | null = null;
    let bestDist = Infinity;
    for (const slot of pending) {
      const dist = Math.abs(slot.page - target);
      if (dist < bestDist) {
        bestDist = dist;
        best = slot;
      }
    }
    return best;
  };

  const pump = () => {
    while (!disposed && running.size < maxConcurrent()) {
      const next = pickNext();
      if (!next) return;
      pending.delete(next);
      running.add(next);
      void run(next).finally(() => {
        running.delete(next);
        pump();
      });
    }
  };

  return {
    enqueue(slot: PdfSlot) {
      if (disposed || running.has(slot) || pending.has(slot)) return;
      pending.add(slot);
      pump();
    },
    cancel(slot: PdfSlot) {
      pending.delete(slot);
    },
    pump,
    clear() {
      pending.clear();
    },
    dispose() {
      disposed = true;
      pending.clear();
    },
  };
}
