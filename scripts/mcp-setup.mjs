// Registers the app's MCP server (scripts/mcp-server.mjs) with Claude Code and Codex, for every project on
// this machine. Run it again after moving the repo; it replaces the earlier registration.
// Usage: npm run mcp:setup [-- --data-dir <folder>]
//   --data-dir  The data folder the server reads, when it isn't the one in .env.local or ./data. The Mac app
//               keeps its data in ~/Library/Application Support/Margo/data.
import { spawnSync } from "node:child_process";
import path from "node:path";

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

/** Each agent's CLI: how to drop an earlier registration, and how to add this one. */
const AGENTS = [
  {
    label: "Claude Code",
    command: "claude",
    remove: (name) => ["mcp", "remove", "--scope", "user", name],
    add: (name) => ["mcp", "add", "--scope", "user", name, ...env.flatMap((pair) => ["--env", pair]), "--", "node", server],
    // The arguments that add an entry back as it is now, or null when there is none or it cannot be read.
    read: (name) => {
      const out = run("claude", ["mcp", "get", name]).stdout ?? "";
      const command = /^\s*Command:\s*(.+)$/m.exec(out)?.[1]?.trim();
      const args = /^\s*Args:\s*(.*)$/m.exec(out)?.[1]?.trim();
      if (!command) return null;
      const vars = (/^\s*Environment:\s*\n((?:\s+\S+=.*\n?)*)/m.exec(out)?.[1] ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
      return ["mcp", "add", "--scope", "user", name, ...vars.flatMap((pair) => ["--env", pair]), "--", command, ...(args ? args.split(" ") : [])];
    },
  },
  {
    label: "Codex",
    command: "codex",
    remove: (name) => ["mcp", "remove", name],
    add: (name) => ["mcp", "add", name, ...env.flatMap((pair) => ["--env", pair]), "--", "node", server],
    read: (name) => {
      try {
        const { transport } = JSON.parse(run("codex", ["mcp", "get", name, "--json"]).stdout);
        if (transport?.type !== "stdio") return null;
        const vars = Object.entries(transport.env ?? {}).map(([key, value]) => `${key}=${value}`);
        return ["mcp", "add", name, ...vars.flatMap((pair) => ["--env", pair]), "--", transport.command, ...(transport.args ?? [])];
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
  // Try the new registration under a temporary name first. When that fails, every earlier registration stays as it was.
  const trial = run(agent.command, agent.add(TRIAL_NAME));
  let added = trial;
  if (trial.status === 0) {
    const cleaned = run(agent.command, agent.remove(TRIAL_NAME));
    if (cleaned.status !== 0) {
      failed = true;
      console.error(`${agent.label}: the check entry "${TRIAL_NAME}" stays registered. Remove it with: ${agent.command} ${agent.remove(TRIAL_NAME).join(" ")}`);
    }
    // Keep what NAME was, so a failed add can put it back.
    const previous = agent.read(NAME);
    run(agent.command, agent.remove(NAME));
    added = run(agent.command, agent.add(NAME));
    if (added.status !== 0 && previous) {
      const restored = run(agent.command, previous);
      console.error(restored.status === 0 ? `${agent.label}: the earlier "${NAME}" entry is back.` : `${agent.label}: could not restore the earlier "${NAME}" entry. Add it again by hand.`);
    }
    // The old name goes only after the new one is in place.
    if (added.status === 0) run(agent.command, agent.remove(OLD_NAME));
  }
  if (added.status === 0) {
    console.log(`${agent.label}: registered "${NAME}".`);
  } else {
    failed = true;
    console.error(`${agent.label}: could not register.\n${(added.stderr || added.stdout || String(added.error)).trim()}`);
  }
}
console.log(`\nThe server is: node ${server}\nIt reads the data folder: ${dataDir ? path.resolve(dataDir) : "the one in .env.local, or ./data in this repo"}`);
process.exit(failed ? 1 : 0);
