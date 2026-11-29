// Loads the app's server code outside Next, for the scripts that run beside it: the MCP server, the ledger backfill.
//
// It reads the same folders the app does. DATA_DIR, BOOKS_DIR and NOTES_DIR come from the environment first,
// then from .env.local in this repo, the way `npm run dev` gets them; with neither, the data folder is ./data
// in this repo, whatever folder the script was started in.
import fs from "node:fs";
import path from "node:path";
import { createJiti } from "jiti";

const repo = path.resolve(import.meta.dirname, "..");

// The PDF reader looks for its assets under the working folder. Work from the repo, whoever started the script.
process.chdir(repo);

const FOLDERS = ["DATA_DIR", "BOOKS_DIR", "NOTES_DIR"];
let env = "";
try {
  env = fs.readFileSync(path.join(repo, ".env.local"), "utf8");
} catch (error) {
  // A missing file is normal. Any other read error is shown.
  if (error?.code !== "ENOENT") console.error(`Could not read .env.local: ${error.message}`);
}
for (const line of env.split("\n")) {
  const match = /^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
  if (!match || !FOLDERS.includes(match[1]) || process.env[match[1]]) continue;
  const raw = match[2];
  // A quoted value ends at its closing quote. An unquoted value ends at a " #" comment.
  const quoted = /^(['"])(.*?)\1/.exec(raw);
  process.env[match[1]] = quoted ? quoted[2] : raw.replace(/\s+#.*$/, "");
}
process.env.DATA_DIR ||= path.join(repo, "data");

const jiti = createJiti(import.meta.url, { alias: { "@": repo } });

/** A module of the app by its path from the repo's root, such as "lib/server/ledger.ts". */
export const loadApp = (file) => jiti.import(path.join(repo, file));
