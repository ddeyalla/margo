import type { Paragraph } from "./pdf-layout";
import type { PdfSlot } from "./pdf-queue";

/**
 * Builds the reflowed prose article and its deferred original-page `<details>` preview.
 * Previews are never auto-rendered during scroll; opening `<details>` draws the canvas on demand.
 */
export function buildReflowContent({
  slot,
  blocks,
  scan,
  aspectRatio,
  generation,
  canvas,
  drawPreview,
  onToggle,
}: {
  slot: PdfSlot;
  blocks: Paragraph[];
  scan: boolean;
  aspectRatio: number;
  generation: number;
  canvas: HTMLCanvasElement;
  drawPreview: () => Promise<void>;
  onToggle: () => void;
}): { article: HTMLElement; details: HTMLDetailsElement } {
  const article = document.createElement("article");
  article.className = "pdf-prose font-reading text-prose";
  article.dataset.page = String(slot.page);
  for (const block of blocks) {
    const row = document.createElement(block.kind === "heading" || block.kind === "title" ? "h2" : "p");
    row.className = block.kind;
    // Soft hyphen + zero-width space occupy the same two offsets as hyphen + newline.
    row.textContent = block.text.replace(/(\w)[-‐]\n(?=[a-z])/g, "$1\u00ad\u200b");
    if (block.cells) {
      row.replaceChildren(
        ...block.cells.map((text) => {
          const cell = document.createElement("span");
          cell.textContent = text;
          return cell;
        }),
      );
      row.classList.add("cells");
    }
    article.append(row);
  }

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.className = "cursor-pointer py-2 text-label text-page-dim";
  summary.textContent = (scan ? "Recognized text · Verify against " : "Original · ") + "page " + slot.page;
  details.append(summary);

  // Reserve the final aspect ratio before painting. Never mount an original-size
  // canvas over the text while scrolling back to a previously released page.
  const preview = document.createElement("div");
  preview.style.aspectRatio = String(aspectRatio);
  details.append(preview);

  details.open = slot.previewOpen ?? false;
  details.ontoggle = () => {
    if (generation !== slot.generation) return;
    slot.previewOpen = details.open;
    onToggle();
    if (!details.open || preview.childElementCount) return;
    preview.append(canvas);
    if (!slot.task) {
      void drawPreview().catch(() => {
        if (generation !== slot.generation) return;
        slot.task = null;
        preview.replaceChildren();
        summary.textContent = "Preview unavailable · Reopen to retry";
      });
    }
  };

  return { article, details };
}
