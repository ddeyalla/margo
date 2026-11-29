// Registers the app's MCP server (scripts/mcp-server.mjs) with Claude Code and Codex, for every project on
// this machine. Run it again after moving the repo; it replaces the earlier registration.
// Usage: npm run mcp:setup [-- --data-dir <folder>]
//   --data-dir  The data folder the server reads, when it isn't the one in .env.local or ./data. The Mac app
//               keeps its data in ~/Library/Application Support/Margo/data.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { register } from "./mcp-setup-lib.mjs";

const NAME = "margo";
/** The name before the rename to Margo. Setup removes it, so the old and new servers never both run. */
const OLD_NAME = "rigg-learn";
const TRIAL_NAME = "margo-setup-check";
const server = path.resolve(import.meta.dirname, "mcp-server.mjs");

// Both "--data-dir <folder>" and "--data-dir=<folder>" work.
const args = process.argv.slice(2);
const flag = args.findIndex((arg) => arg === "--data-dir" || arg.startsWith("--data-dir="));
const given = flag === -1 ? null : args[flag].startsWith("--data-dir=") ? args[flag].slice("--data-dir=".length) : args[flag + 1];
const dataDir = given ?? null;
if (flag !== -1 && (!dataDir || !path.isAbsolute(dataDir))) {
  console.error("--data-dir takes an absolute path.");
  process.exit(1);
}
const env = dataDir ? [`DATA_DIR=${path.resolve(dataDir)}`] : [];

const run = (command, args) => spawnSync(command, args, { encoding: "utf8" });

const readJson = (file) => {
  try {
    return { json: JSON.parse(fs.readFileSync(file, "utf8")) };
  } catch (error) {
    return { missing: error?.code === "ENOENT" };
  }
};

/** Each agent's CLI: how to drop an earlier registration, add this one, and put an earlier entry back. */
const AGENTS = [
  {
    label: "Claude Code",
    command: "claude",
    remove: (name) => ["mcp", "remove", "--scope", "user", name],
    add: (name) => ["mcp", "add", "--scope", "user", name, ...env.flatMap((pair) => ["--env", pair]), "--", "node", server],
    // The user-scope entries are in ~/.claude.json. When that file cannot be read, ask the CLI, and save nothing.
    exists: (name) => {
      const { json, missing } = readJson(path.join(process.env.CLAUDE_CONFIG_DIR || os.homedir(), ".claude.json"));
      if (json) return Boolean(json.mcpServers?.[name]);
      return missing ? false : run("claude", ["mcp", "get", name]).status === 0;
    },
    // The whole entry goes back through add-json, so every transport, argument and variable stays as it was.
    snapshot: (name) => {
      const entry = readJson(path.join(process.env.CLAUDE_CONFIG_DIR || os.homedir(), ".claude.json")).json?.mcpServers?.[name];
      return entry ? () => run("claude", ["mcp", "add-json", "--scope", "user", name, JSON.stringify(entry)]).status === 0 : null;
    },
  },
  {
    label: "Codex",
    command: "codex",
    remove: (name) => ["mcp", "remove", name],
    add: (name) => ["mcp", "add", name, ...env.flatMap((pair) => ["--env", pair]), "--", "node", server],
    exists: (name) => run("codex", ["mcp", "get", name]).status === 0,
    // The config file is saved whole, so fields the add command cannot set (env_vars, cwd) come back too.
    snapshot: () => {
      const file = path.join(process.env.CODEX_HOME || path.join(os.homedir(), ".codex"), "config.toml");
      try {
        const text = fs.readFileSync(file, "utf8");
        return () => {
          try {
            const temp = `${file}.margo-setup`;
            fs.writeFileSync(temp, text, { mode: 0o600 });
            fs.renameSync(temp, file);
            return true;
          } catch {
            return false;
          }
        };
      } catch {
        return null;
      }
    },
  },
];

let failed = false;
for (const agent of AGENTS) {
  if (run(agent.command, ["--version"]).error) {
    console.log(`${agent.label}: not installed, skipped.`);
    continue;
  }
  const { ok, messages } = register(agent, run, { name: NAME, oldName: OLD_NAME, trialName: TRIAL_NAME });
  if (!ok) failed = true;
  for (const message of messages) (ok ? console.log : console.error)(message);
}
console.log(`\nThe server is: node ${server}\nIt reads the data folder: ${dataDir ? path.resolve(dataDir) : "the one in .env.local, or ./data in this repo"}`);
process.exit(failed ? 1 : 0);
