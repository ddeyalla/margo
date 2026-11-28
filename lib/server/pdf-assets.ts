import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

let found: string | null = null;

const hasPdfjs = (dir: string) => existsSync(path.join(/*turbopackIgnore: true*/ dir, "node_modules/pdfjs-dist/package.json"));

/** The folders to look in: up from this file first, then the working folder. */
const starts = (): string[] => {
  const list: string[] = [];
  try {
    list.push(path.dirname(fileURLToPath(import.meta.url)));
  } catch {}
  list.push(/*turbopackIgnore: true*/ process.cwd());
  return list;
};

/**
 * The folder of the pdfjs-dist package, for its fonts, character maps and wasm. It does not rely on the working
 * folder alone: the MCP server and the scripts run from the folder of the client that started them.
 */
export const pdfAssetsDir = (): string => {
  if (found) return found;
  for (const start of starts()) {
    for (let dir = start, step = 0; step < 10; step += 1) {
      if (hasPdfjs(dir)) return (found = path.join(/*turbopackIgnore: true*/ dir, "node_modules/pdfjs-dist"));
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "node_modules/pdfjs-dist");
};
