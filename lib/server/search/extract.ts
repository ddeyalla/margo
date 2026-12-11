import { readFile } from "node:fs/promises";
import { chunkRanges } from "@/lib/shared/search";
import type { Anchor, BookFormat } from "@/lib/shared/types";
import { epubBlocks, mdBlocks, pdfBlocks, type TextBlock } from "./book-text";

/**
 * A book's text, split for search, in DATA_DIR/search/<book id>.json. It is derived from the book file and
 * never edited: it is rebuilt whenever the file's size or modified time differs from the fingerprint it was
 * built from, or the format below changes, so deleting it costs a rebuild and nothing else.
 */
export interface StoredText {
  version: typeof VERSION;
  fingerprint: Fingerprint;
  chapters: string[];
  /** Each block's anchor, text and chapter (an index into `chapters`, or -1). */
  blocks: { a: Anchor; t: string; c: number }[];
  /** Inclusive block ranges. */
  chunks: [number, number][];
}

/* Bump when the extraction or chunking changes, so every book is read again. 2: soft hyphens removed, text after a nested block is its own block. */
export const VERSION = 2;

export interface Fingerprint {
  size: number;
  mtimeMs: number;
}

/** Reads a book's blocks and groups them into chunks, ready to store. */
export const extractText = async (
  absPath: string,
  format: BookFormat,
  fingerprint: Fingerprint,
): Promise<StoredText> => {
  // pdf.js refuses a Node Buffer, so use a plain Uint8Array view of the same bytes. It does not copy when the view covers the whole ArrayBuffer, which readFile gives for a regular file (inferred).
  // pdf.js copies a view that covers only part of its buffer, for example a pooled slice.
  // Nothing uses the buffer after this call, so it does not matter if pdf.js takes it.
  const buf = await readFile(absPath);
  const data = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  const blocks: TextBlock[] =
    format === "md"
      ? mdBlocks(data)
      : format === "pdf"
        ? await pdfBlocks(data)
        : epubBlocks(data);
  const chapters: string[] = [];
  const chapterIndex = new Map<string, number>();
  const stored = blocks.map((block) => {
    let c = -1;
    if (block.chapter !== null) {
      c = chapterIndex.get(block.chapter) ?? chapters.length;
      if (c === chapters.length) {
        chapters.push(block.chapter);
        chapterIndex.set(block.chapter, c);
      }
    }
    return { a: block.anchor, t: block.text, c };
  });
  return {
    version: VERSION,
    fingerprint,
    chapters,
    blocks: stored,
    chunks: chunkRanges(blocks),
  };
};
