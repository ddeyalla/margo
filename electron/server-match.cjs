// Decides if a process command line is the Margo server this app started.
const fs = require("node:fs");
const path = require("node:path");

// The app can move, so the binary is compared by its last four path parts (Margo.app/Contents/MacOS/Margo), not by the full path.
// A file name alone is not enough: the text "/usr/bin/vim /x/Margo" ends in "Margo" too.
const sameBinary = (binary, execPath) => {
  const tail = (p) => p.split("/").slice(-4);
  const a = tail(binary);
  const b = tail(execPath);
  return a.length === b.length && a.every((part, i) => part === b[i]);
};

/**
 * The server runs as `<binary> <flags...> <server.js>`. A server left by the previous app version runs as `<binary> <server.js>`.
 * Both forms match. Any other argument does not match, so an unrelated process is never taken for our server.
 * The binary is compared by its last four path parts. The server.js path is compared in full.
 * @param {string} commandLine the output of `ps -o command=`
 * @param {string} execPath this app's binary
 * @param {string[]} flags the flags the current version puts before server.js
 * @param {string | null} serverJs the full path of server.js
 */
const isOurServerCommand = (commandLine, execPath, flags, serverJs) => {
  if (!serverJs) return false;
  const line = commandLine.trim();
  const suffix = ` ${serverJs}`;
  if (!line.endsWith(suffix)) return false;
  const head = line.slice(0, -suffix.length);
  const flagText = flags.length ? ` ${flags.join(" ")}` : "";
  for (const tail of flagText ? [flagText, ""] : [""]) {
    if (!head.endsWith(tail)) continue;
    const binary = tail ? head.slice(0, -tail.length) : head;
    if (binary && sameBinary(binary, execPath)) return true;
  }
  return false;
};

/**
 * Reads the pid file. The format is "pid server.js-path". An old file holds the pid only.
 * @param {string} content the text of the pid file
 * @returns {{ pid: number, serverJs: string | null }}
 */
const parsePidFile = (content) => {
  const text = String(content).trim();
  const space = text.indexOf(" ");
  const pid = Number(space === -1 ? text : text.slice(0, space));
  const serverJs = space === -1 ? null : text.slice(space + 1).trim() || null;
  return { pid, serverJs };
};

/**
 * Resolves symlinks in a path. lsof reports a resolved path, so both sides of a compare must be resolved.
 * If the path cannot be resolved (for example it is gone), the plain absolute path is used.
 * @param {string} p a path
 */
const realPath = (p) => {
  try {
    return fs.realpathSync(p);
  } catch {
    return path.resolve(p);
  }
};

/**
 * Reads the working directory from `lsof -a -p <pid> -d cwd -Fn`. The output is `p<pid>\nfcwd\nn<path>\n`.
 * @param {string} output the output of lsof
 * @returns {string | null} the path, or null when there is none
 */
const parseLsofCwd = (output) => {
  const lines = String(output).split("\n");
  const at = lines.findIndex((l) => l === "fcwd");
  if (at === -1) return null;
  const line = lines.slice(at + 1).find((l) => l.startsWith("n"));
  return line && line.length > 1 ? line.slice(1) : null;
};

// Next sets process.title to "next-server (v<version>)" after it starts. (measured)
// On macOS this replaces argv, so `ps -o command=` shows only the title and never `<binary> <server.js>`.
const TITLE_PREFIX = "next-server (v";

/**
 * Decides if the process in the pid file is a Margo server this app started.
 * It is ours when the command is the Next title or our own argv form, and its working directory is the folder of server.js.
 * The server starts with that folder as its working directory. A pid that another program reused has a different one.
 * No cwd (lsof failed) means not ours.
 * @param {string} pidFileContent the text of the pid file
 * @param {string} psCommand the output of `ps -o command=` for that pid
 * @param {string | null} cwd the working directory of that pid
 * @param {string[]} serverFlags the flags the current version puts before server.js
 * @param {string} execPath this app's binary
 * @param {string | null} fallbackServerJs the bundled server.js, used when the pid file has no path (old file)
 * @param {(p: string) => string} resolvePath resolves symlinks in a path; replaced in tests
 */
const isLeftoverServer = (pidFileContent, psCommand, cwd, serverFlags, execPath, fallbackServerJs = null, resolvePath = realPath) => {
  const { pid, serverJs: recorded } = parsePidFile(pidFileContent);
  if (!Number.isInteger(pid) || pid <= 1) return false;
  const serverJs = recorded || fallbackServerJs;
  if (!serverJs || !cwd) return false;
  if (resolvePath(cwd.trim()) !== resolvePath(path.dirname(serverJs))) return false;
  const line = String(psCommand).trim();
  return line.startsWith(TITLE_PREFIX) || isOurServerCommand(line, execPath, serverFlags, serverJs);
};

/**
 * Maps the result of `process.kill(pid, 0)` to a liveness word.
 * Our server runs as our own user, so EPERM means the pid belongs to another user: not ours.
 * @param {string | null | undefined} errorCode the error code from `process.kill(pid, 0)`, or none when it did not throw
 * @returns {"alive" | "dead" | "not-ours" | "unknown"}
 */
const livenessFromKillError = (errorCode) => {
  if (!errorCode) return "alive";
  if (errorCode === "ESRCH") return "dead";
  if (errorCode === "EPERM") return "not-ours";
  return "unknown";
};

/**
 * Decides what to do with the pid file. Only a confirmed answer allows a delete of the file or a kill.
 * "gone": the process does not exist. The file is stale.
 * "not-ours": the lookup worked and the process is not our server (for example a reused pid).
 * "ours": the lookup worked and the process is our server.
 * "unknown": the process may run, but ps or lsof failed or timed out. Keep the file and do not kill.
 * @param {string} pidFileContent the text of the pid file
 * @param {"alive" | "dead" | "not-ours" | "unknown"} liveness from livenessFromKillError: alive, ESRCH (dead), EPERM (not-ours), or any other error (unknown)
 * @param {{ ok: boolean, out: string }} ps the result of `ps -o command=`; ok is false on error or timeout
 * @param {{ ok: boolean, out: string }} lsof the result of `lsof -d cwd -Fn`; ok is false on error or timeout
 * @param {string[]} serverFlags the flags the current version puts before server.js
 * @param {string} execPath this app's binary
 * @param {string | null} fallbackServerJs the bundled server.js, used when the pid file has no path
 * @param {(p: string) => string} resolvePath resolves symlinks in a path; replaced in tests
 * @returns {"ours" | "not-ours" | "gone" | "unknown"}
 */
const classifyLeftover = (pidFileContent, liveness, ps, lsof, serverFlags, execPath, fallbackServerJs = null, resolvePath = realPath) => {
  const { pid } = parsePidFile(pidFileContent);
  if (!Number.isInteger(pid) || pid <= 1) return "not-ours";
  if (liveness === "dead") return "gone";
  if (liveness === "not-ours") return "not-ours";
  if (liveness === "unknown" || !ps.ok || !lsof.ok) return "unknown";
  const cwd = parseLsofCwd(lsof.out);
  // A live process always has a cwd, so none means lsof gave no usable answer.
  if (!cwd || !String(ps.out).trim()) return "unknown";
  return isLeftoverServer(pidFileContent, ps.out, cwd, serverFlags, execPath, fallbackServerJs, resolvePath) ? "ours" : "not-ours";
};

module.exports = { isOurServerCommand, isLeftoverServer, classifyLeftover, livenessFromKillError, parsePidFile, parseLsofCwd, realPath };
