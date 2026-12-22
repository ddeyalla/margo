// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import type { TextContent } from "pdfjs-dist/types/src/display/api";
import { wordMarkdown } from "@/components/library/docx";
import { defaults, parseProfile } from "@/components/reader/profile";
import { marginOf, pageWidth, paragraphs } from "@/components/reader/pdf-layout";
import { pageText, offsetInLayer, rangeInLayer } from "@/components/reader/pdf";

const content = (rows: [string, number, number][]) =>
  ({
    items: rows.map(([str, x, y]) => ({ str, width: 120, height: 10, transform: [10, 0, 0, 10, x, y], hasEOL: true })),
  }) as TextContent;

describe("Adaptive reading", () => {
  it("preserves PDF offsets through a column change and hard line wraps", () => {
    const page = content([
      ["One line", 40, 720],
      ["continues", 40, 708],
      ["Second column", 310, 720],
      ["ends here", 310, 708],
    ]);
    const blocks = paragraphs(page)!;
    expect(blocks).toHaveLength(2);
    const layer = document.createElement("article");
    for (const block of blocks) {
      const p = document.createElement("p");
      p.textContent = block.text;
      layer.append(p);
    }
    expect(layer.textContent).toBe(pageText(page));
    const start = pageText(page).indexOf("column");
    const range = rangeInLayer(layer, start, start + 6)!;
    expect(range.toString()).toBe("column");
    expect(offsetInLayer(layer, range.startContainer, range.startOffset)).toBe(start);
  });
  it("keeps original layout for scans and interleaved rows", () => {
    expect(paragraphs(content([]))).toBeNull();
    expect(
      paragraphs(content(Array.from({ length: 20 }, (_, i) => ["cell", (i % 2) * 300, 800 - Math.floor(i / 2) * 12]))),
    ).toBeNull();
  });
  it("fits a large pane, then zooms relative to page height", () => {
    expect(pageWidth(defaults, 1800, 840, 2)).toBe(1800);
    expect(pageWidth({ ...defaults, fitPage: true, zoom: 150 }, 1800, 840, 2)).toBe(600);
  });
  it("does not trim edge marks or blank pages", () => {
    const pixels = new Uint8ClampedArray(400).fill(255);
    expect(marginOf(pixels, 100, 1)).toBe(0);
    pixels[48] = 0;
    expect(marginOf(pixels, 100, 1)).toBeCloseTo(0.102);
    pixels[0] = 0;
    expect(marginOf(pixels, 100, 1)).toBe(0);
  });
  it("discards corrupted or out of bounds preferences", () => {
    const profile = { ...defaults, font: null, theme: "auto" };
    expect(parseProfile(JSON.stringify(profile))).toEqual(profile);
    expect(parseProfile(JSON.stringify({ ...profile, size: 400 }))).toBeNull();
    expect(parseProfile("{")).toBeNull();
  });
  it("imports Word headings and split runs as literal text", () => {
    const doc =
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:t>Title</w:t></w:r></w:p><w:p><w:r><w:t>Hello </w:t></w:r><w:r><w:t>*world*</w:t></w:r></w:p></w:body></w:document>';
    expect(wordMarkdown(zipSync({ "word/document.xml": strToU8(doc) }))).toBe("## Title\n\nHello \\*world\\*");
    expect(() => wordMarkdown(zipSync({}))).toThrow();
  });
});
