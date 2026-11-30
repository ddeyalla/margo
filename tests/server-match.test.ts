import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

const { isOurServerCommand, isLeftoverServer, classifyLeftover, livenessFromKillError, parseLsofCwd } = createRequire(import.meta.url)("../electron/server-match.cjs") as {
  isOurServerCommand: (line: string, execPath: string, flags: string[], serverJs: string | null) => boolean;
  isLeftoverServer: (pidFile: string, ps: string, cwd: string | null, flags: string[], execPath: string, fallback?: string | null) => boolean;
  parseLsofCwd: (output: string) => string | null;
  livenessFromKillError: (code?: string | null) => "alive" | "dead" | "not-ours" | "unknown";
  classifyLeftover: (
    pidFile: string,
    liveness: "alive" | "dead" | "not-ours" | "unknown",
    ps: { ok: boolean; out: string },
    lsof: { ok: boolean; out: string },
    flags: string[],
    execPath: string,
    fallback?: string | null,
  ) => "ours" | "not-ours" | "gone" | "unknown";
};

const BIN = "/Applications/Margo.app/Contents/MacOS/Margo";
const JS = "/Users/x/Library/Margo/server/server.js";
const FLAGS = ["--optimize-for-size"];

describe("isOurServerCommand", () => {
  it("matches the new form with flags", () => {
    expect(isOurServerCommand(`${BIN} --optimize-for-size ${JS}\n`, BIN, FLAGS, JS)).toBe(true);
  });
  it("matches the old form with no flags", () => {
    expect(isOurServerCommand(`${BIN} ${JS}`, BIN, FLAGS, JS)).toBe(true);
  });
  it("matches when the flag list is empty", () => {
    expect(isOurServerCommand(`${BIN} ${JS}`, BIN, [], JS)).toBe(true);
  });
  it("matches a binary path with spaces", () => {
    const bin = "/Users/x/My Apps/Margo.app/Contents/MacOS/Margo";
    expect(isOurServerCommand(`${bin} --optimize-for-size ${JS}`, bin, FLAGS, JS)).toBe(true);
  });
  it("rejects another binary", () => {
    expect(isOurServerCommand(`/usr/bin/vim --optimize-for-size ${JS}`, BIN, FLAGS, JS)).toBe(false);
    expect(isOurServerCommand(`/usr/bin/vim ${JS}`, BIN, FLAGS, JS)).toBe(false);
  });
  it("rejects another script", () => {
    expect(isOurServerCommand(`${BIN} --optimize-for-size /other/server.js`, BIN, FLAGS, JS)).toBe(false);
  });
  it("rejects an unknown extra flag", () => {
    expect(isOurServerCommand(`${BIN} --max-old-space-size=9 --optimize-for-size ${JS}`, BIN, FLAGS, JS)).toBe(false);
    expect(isOurServerCommand(`${BIN} --optimize-for-size --inspect ${JS}`, BIN, FLAGS, JS)).toBe(false);
    expect(isOurServerCommand(`${BIN} --inspect ${JS}`, BIN, FLAGS, JS)).toBe(false);
  });
  it("rejects a missing server path or an empty command", () => {
    expect(isOurServerCommand(`${BIN} ${JS}`, BIN, FLAGS, null)).toBe(false);
    expect(isOurServerCommand("", BIN, FLAGS, JS)).toBe(false);
  });
});

describe("isLeftoverServer", () => {
  const DIR = "/Users/x/Library/Margo/server";
  const pidFile = `123 ${JS}`;
  const TITLE = "next-server (v16.4.6)";
  it("accepts the Next title with the right cwd", () => {
    expect(isLeftoverServer(pidFile, `${TITLE}\n`, DIR, FLAGS, BIN)).toBe(true);
  });
  it("rejects the Next title with another cwd", () => {
    expect(isLeftoverServer(pidFile, TITLE, "/Users/x/other", FLAGS, BIN)).toBe(false);
  });
  it("accepts the argv form with flags and the right cwd", () => {
    expect(isLeftoverServer(pidFile, `${BIN} --optimize-for-size ${JS}`, DIR, FLAGS, BIN)).toBe(true);
  });
  it("accepts the old argv form", () => {
    expect(isLeftoverServer(pidFile, `${BIN} ${JS}`, DIR, FLAGS, BIN)).toBe(true);
  });
  it("accepts an old pid file with the fallback path", () => {
    expect(isLeftoverServer("123", TITLE, DIR, FLAGS, BIN, JS)).toBe(true);
  });
  it("rejects an unrelated command", () => {
    expect(isLeftoverServer(pidFile, `/usr/bin/vim /x/Margo ${JS}`, DIR, FLAGS, BIN)).toBe(false);
  });
  it("rejects a missing cwd", () => {
    expect(isLeftoverServer(pidFile, TITLE, null, FLAGS, BIN)).toBe(false);
  });
  it("accepts a server path that has a symlink in it", () => {
    const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "margo-match-")));
    try {
      const real = path.join(base, "real");
      fs.mkdirSync(real);
      const link = path.join(base, "link");
      fs.symlinkSync(real, link);
      const viaLink = path.join(link, "server.js");
      // lsof reports the resolved folder, the pid file holds the path through the link.
      expect(isLeftoverServer(`123 ${viaLink}`, TITLE, real, FLAGS, BIN)).toBe(true);
      expect(isLeftoverServer(`123 ${viaLink}`, TITLE, path.join(base, "other"), FLAGS, BIN)).toBe(false);
    } finally {
      fs.rmSync(base, { recursive: true, force: true });
    }
  });
});

describe("parseLsofCwd", () => {
  it("reads the path after fcwd", () => {
    expect(parseLsofCwd("p123\nfcwd\nn/private/tmp/server\n")).toBe("/private/tmp/server");
  });
  it("keeps spaces in the path", () => {
    expect(parseLsofCwd("p123\nfcwd\nn/Users/x/My Apps/server dir\n")).toBe("/Users/x/My Apps/server dir");
  });
  it("returns null when there is no path", () => {
    expect(parseLsofCwd("")).toBeNull();
    expect(parseLsofCwd("p123\nfcwd\n")).toBeNull();
  });
});

describe("classifyLeftover", () => {
  const DIR = "/Users/x/Library/Margo/server";
  const pidFile = `123 ${JS}`;
  const TITLE = "next-server (v16.4.6)";
  const okPs = { ok: true, out: `${TITLE}\n` };
  const okLsof = (cwd: string) => ({ ok: true, out: `p123\nfcwd\nn${cwd}\n` });
  const fail = { ok: false, out: "" };
  it("says ours when the lookup works and matches", () => {
    expect(classifyLeftover(pidFile, "alive", okPs, okLsof(DIR), FLAGS, BIN)).toBe("ours");
  });
  it("says not-ours when the lookup works and the cwd differs", () => {
    expect(classifyLeftover(pidFile, "alive", okPs, okLsof("/Users/x/other"), FLAGS, BIN)).toBe("not-ours");
  });
  it("says not-ours when the lookup works and the command differs", () => {
    const ps = { ok: true, out: `/usr/bin/vim /x/Margo ${JS}` };
    expect(classifyLeftover(pidFile, "alive", ps, okLsof(DIR), FLAGS, BIN)).toBe("not-ours");
  });
  it("says gone when the process does not exist", () => {
    expect(classifyLeftover(pidFile, "dead", fail, fail, FLAGS, BIN)).toBe("gone");
  });
  it("says unknown when ps fails, so the pid file stays", () => {
    expect(classifyLeftover(pidFile, "alive", fail, okLsof(DIR), FLAGS, BIN)).toBe("unknown");
  });
  it("says unknown when lsof fails or times out", () => {
    expect(classifyLeftover(pidFile, "alive", okPs, fail, FLAGS, BIN)).toBe("unknown");
  });
  it("says unknown when lsof gives no cwd", () => {
    expect(classifyLeftover(pidFile, "alive", okPs, { ok: true, out: "" }, FLAGS, BIN)).toBe("unknown");
  });
  it("says unknown when the liveness check is unclear", () => {
    expect(classifyLeftover(pidFile, "unknown", okPs, okLsof(DIR), FLAGS, BIN)).toBe("unknown");
  });
  it("says not-ours when the pid belongs to another user", () => {
    expect(classifyLeftover(pidFile, "not-ours", fail, fail, FLAGS, BIN)).toBe("not-ours");
  });
  it("says not-ours for a bad pid", () => {
    expect(classifyLeftover("abc", "alive", okPs, okLsof(DIR), FLAGS, BIN)).toBe("not-ours");
  });
});

describe("livenessFromKillError", () => {
  it("maps each error code", () => {
    expect(livenessFromKillError(null)).toBe("alive");
    expect(livenessFromKillError(undefined)).toBe("alive");
    expect(livenessFromKillError("ESRCH")).toBe("dead");
    expect(livenessFromKillError("EPERM")).toBe("not-ours");
    expect(livenessFromKillError("EINVAL")).toBe("unknown");
  });
});
