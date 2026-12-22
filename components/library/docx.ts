import { unzipSync } from "fflate";

const WORD = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

export function wordMarkdown(bytes: Uint8Array) {
  if (bytes.length > 16_000_000) throw new Error("Choose a DOCX smaller than 16 MB.");
  let seen = false;
  const xml = unzipSync(bytes, {
    filter(entry) {
      if (entry.name !== "word/document.xml") return false;
      if (seen || entry.originalSize > 8_000_000) throw new Error("The Word document is too large or invalid.");
      seen = true;
      return true;
    },
  })["word/document.xml"];
  if (!xml) throw new Error("Choose an unencrypted Word .docx file.");
  const source = new TextDecoder().decode(xml);
  if (/<!DOCTYPE/i.test(source)) throw new Error("Unsupported Word document.");
  const doc = new DOMParser().parseFromString(source, "application/xml");
  const body = doc.getElementsByTagNameNS(WORD, "body")[0];
  if (!body || doc.querySelector("parsererror")) throw new Error("Could not read this Word document.");
  const paragraphs = Array.from(body.getElementsByTagNameNS(WORD, "p"));
  const blocks = paragraphs.map((p) => {
    const style = p.getElementsByTagNameNS(WORD, "pStyle")[0]?.getAttributeNS(WORD, "val") ?? "";
    const level = /^heading([1-6])$/i.exec(style)?.[1] ?? (style === "Title" ? "1" : null);
    const text = Array.from(p.getElementsByTagNameNS(WORD, "*"))
      .map((node) =>
        node.localName === "t" ? node.textContent : ["tab", "br", "cr"].includes(node.localName) ? " " : "",
      )
      .join("")
      .trim()
      .replace(/[\\`*_{}[\]<>#+!|~$-]/g, "\\$&");
    return text && level ? "#".repeat(Number(level)) + " " + text : text;
  });
  const markdown = blocks.filter(Boolean).join("\n\n");
  if (!markdown) throw new Error("No readable text found in the Word document.");
  return markdown;
}
