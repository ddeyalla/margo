#!/usr/bin/env node
// Margo performance harness. Run it with `npm run perf`. Read docs/perf/README.md first.
//
// It measures the PRODUCTION build (`npm run app:server`, output in dist-app/server), the same server the Mac app starts.
// Phases (choose with --only=bundle,server,electron):
//   bundle   client JS per route, from .next/diagnostics/route-bundle-stats.json. Needs no process.
//   server   the packaged server alone: boot time, memory, event loop lag, API latency.
//   electron the real Electron app: cold start, memory, event loop lag, INP, long tasks, frame time.
// Options: --root <dir> (checkout to measure) --runs=3 (electron launches) --n=30 (requests per route) --book=<id> --data=<folder> --no-csv --build
// It never changes your data. It copies the data folder to a temp folder and points the app there.
// It adds no code to the app. scripts/perf/probe.cjs is preloaded with NODE_OPTIONS.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";

const harness = path.resolve(import.meta.dirname, "../.."); // where scripts/perf and docs/perf live
const rawArgs = process.argv.slice(2).flatMap((a) => (a.startsWith("--") && a.includes("=") ? [a] : [a]));
const args = {};
for (let i = 0; i < rawArgs.length; i++) {
  const a = rawArgs[i];
  if (!a.startsWith("--")) continue;
  const eq = a.indexOf("=");
  const k = eq < 0 ? a.slice(2) : a.slice(2, eq);
  const v = eq < 0 ? undefined : a.slice(eq + 1);
  args[k] = v ?? (rawArgs[i + 1] && !rawArgs[i + 1].startsWith("--") && k === "root" ? rawArgs[++i] : "true");
}
// These options need a value. A missing or empty value stops the run before any measurement.
for (const k of ["screenshot", "app-args", "root", "book", "data", "only", "runs", "n"]) {
  if (k in args && (args[k] === "true" || args[k] === "")) {
    console.error(`[perf] Option --${k} needs a value. Use --${k}=<value>.`);
    process.exit(2);
  }
}
// --runs and --n must be whole numbers from 1 to 1000. A larger value makes the run too long to end.
for (const k of ["runs", "n"]) {
  if (k in args && !(/^[1-9]\d*$/.test(args[k]) && Number(args[k]) <= 1000)) {
    console.error(`[perf] Option --${k} must be a whole number from 1 to 1000. Got "${args[k]}".`);
    process.exit(2);
  }
}
// --root <dir>: the checkout to measure (default: this one). Its build output and node_modules are used.
const repo = path.resolve(args.root && args.root !== "true" ? args.root : harness);
const require = createRequire(path.join(repo, "package.json"));
// --app-args="<switches>": extra Chromium or Electron switches for the app launch, space separated.
const APP_ARGS = (args["app-args"] && args["app-args"] !== "true" ? args["app-args"] : "").split(/\s+/).filter(Boolean);
// --screenshot=<dir>: save run<N>-library.png and run<N>-book.png (Electron phase).
const SHOT_DIR = args.screenshot && args.screenshot !== "true" ? path.resolve(args.screenshot) : null;
const ONLY = new Set((args.only ?? "bundle,server,electron").split(","));
const RUNS = Number(args.runs ?? 3);
const N = Number(args.n ?? 30);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.error("[perf]", ...a);

// ---- Targets: great and acceptable. A value under `great` is "great", under `ok` is "ok", else "over". ----
const T = (great, ok, unit) => ({ great, ok, unit });
const ms = (g, o) => T(g, o, "ms");
const mb = (g, o) => T(g, o, "MB");
const TARGETS = {
  "cold.interactive_ms": ms(1500, 3000),
  "cold.fcp_ms": ms(1000, 2000),
  "cold.server_ready_ms": ms(1000, 2500),
  "cold.window_ms": ms(1500, 3000),
  "cold.login_shell_ms": ms(300, 1000),
  "server.boot_ms": ms(500, 1500),
  "mem.total_rss_mb": mb(300, 500),
  "mem.total_footprint_mb": mb(300, 500),
  "mem.server_rss_mb": mb(150, 250),
  "mem.renderer_rss_mb": mb(150, 250),
  "lag.main_idle_p99_ms": ms(10, 50),
  "lag.main_active_p99_ms": ms(10, 50),
  "lag.server_idle_p99_ms": ms(10, 50),
  "lag.web_server_idle_p99_ms": ms(10, 50),
  "glance.carried_live_first_text_p50_ms": ms(1000, 1000),
  "lag.server_load_p99_ms": ms(10, 50),
  "renderer.open_book_ms": ms(1000, 2500),
  "renderer.inp_ms": ms(200, 500),
  "renderer.longtasks_open": T(0, 5, "count"),
  "renderer.longtasks_scroll": T(0, 3, "count"),
  "renderer.frame_p95_ms": ms(16.7, 33.4),
  "renderer.frames_over_16_7_pct": T(5, 20, "%"),
};
const apiTarget = (name) => (/^page\./.test(name) ? ms(200, 600) : /file|cover/.test(name) ? ms(100, 300) : ms(50, 200));
const targetFor = (metric) => {
  if (TARGETS[metric]) return TARGETS[metric];
  let m = /^((?:api|page)\..+)\.(ttfb_p50|ttfb_p95|first)_ms$/.exec(metric);
  if (m) { const t = apiTarget(m[1]); return m[2] === "ttfb_p95" ? ms(t.great * 2, t.ok * 2) : t; }
  m = /^bundle\.(.+)\.first_load_gz_kb$/.exec(metric);
  if (m) return T(170, 350, "KB");
  return null;
};

// ---- Results ----
const rows = [];
const add = (metric, value, unit, note = "") => {
  const t = targetFor(metric);
  const v = value === null ? null : Math.round(value * 100) / 100;
  let status = "-";
  if (t && v !== null) status = v <= t.great ? "great" : v <= t.ok ? "ok" : "over";
  rows.push({ metric, value: v, unit: unit ?? t?.unit ?? "", target: t ? `<=${t.great}` : "", okTarget: t ? t.ok : "", status, note });
};
const skip = (metric, why) => rows.push({ metric, value: null, unit: "", target: "", okTarget: "", status: "skipped", note: why });

// ---- Helpers ----
const pct = (xs, p) => { if (!xs.length) return null; const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)]; };
const median = (xs) => pct(xs, 50);
const sh = (cmd, a, opts = {}) => execFileSync(cmd, a, { encoding: "utf8", ...opts });
const freePort = () => new Promise((res) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => res(port)); }); });

const psAll = () =>
  sh("ps", ["-axo", "pid=,ppid=,rss=,command="]).split("\n").filter(Boolean).map((l) => {
    const m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(l);
    return m ? { pid: +m[1], ppid: +m[2], rssKB: +m[3], cmd: m[4] } : null;
  }).filter(Boolean);
const tree = (root) => {
  const all = psAll();
  const out = [];
  const walk = (pid) => { const p = all.find((x) => x.pid === pid); if (p) out.push(p); for (const c of all.filter((x) => x.ppid === pid)) walk(c.pid); };
  walk(root);
  return out;
};
const kindOf = (p, rootPid) =>
  p.pid === rootPid ? "main" : /--type=renderer/.test(p.cmd) ? "renderer" : /--type=gpu-process/.test(p.cmd) ? "gpu" : /--type=utility/.test(p.cmd) ? "utility" : /server\.js|next-server/.test(p.cmd) ? "server" : /claude --print/.test(p.cmd) ? "claude_cli" : "other";
const footprintByPid = (pids) => {
  const f = path.join(os.tmpdir(), `margo-fp-${process.pid}.json`);
  try {
    sh("footprint", ["-j", f, ...pids.map(String)], { stdio: ["ignore", "ignore", "ignore"] });
  } catch { /* footprint exits non-zero when a process ended */ }
  try {
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    return Object.fromEntries(j.processes.map((p) => [p.pid, p.footprint / 1048576]));
  } catch { return null; } finally { fs.rmSync(f, { force: true }); }
};

const readProbes = (dir) => {
  const out = {};
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    try { const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); (out[j.kind] ??= []).push(j); } catch { /* being written */ }
  }
  for (const k of Object.keys(out)) out[k].sort((a, b) => a.bootEpoch - b.bootEpoch);
  return out;
};
const resetLag = (pids) => { for (const p of pids) try { process.kill(p, "SIGUSR2"); } catch { /* gone */ } };

// ---- Data: work on a copy, never on the real folder ----
const findDataSource = () => {
  if (args.data) return path.resolve(args.data);
  const real = path.join(os.homedir(), "Library/Application Support/Margo/data");
  return fs.existsSync(real) ? real : path.join(repo, "data");
};
const prepareUserData = (base) => {
  const src = findDataSource();
  const dir = fs.mkdtempSync(path.join(base, "ud-"));
  if (fs.existsSync(src)) fs.cpSync(src, path.join(dir, "data"), { recursive: true });
  else fs.mkdirSync(path.join(dir, "data"));
  return { dir, dataDir: path.join(dir, "data"), src };
};
/** The book the reader opened last, as the app's own position files say. */
const pickBook = (dataDir) => {
  if (args.book) return { id: args.book };
  let best = null;
  for (const f of fs.readdirSync(dataDir).filter((x) => x.endsWith(".position.json"))) {
    try {
      const j = JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"));
      if (!best || j.lastReadAt > best.at) best = { id: f.replace(".position.json", ""), at: j.lastReadAt, kind: j.position?.kind };
    } catch { /* skip */ }
  }
  if (best) return best;
  try { return { id: Object.keys(JSON.parse(fs.readFileSync(path.join(dataDir, "library.json"), "utf8")).books)[0] }; } catch { return null; }
};
/** A saved glance, so the cached path can be timed without a model call. */
const pickCachedGlance = (dataDir) => {
  try {
    for (const f of fs.readdirSync(path.join(dataDir, "glances"))) {
      const terms = Object.keys(JSON.parse(fs.readFileSync(path.join(dataDir, "glances", f), "utf8")));
      if (terms.length) return { bookId: f.replace(".json", ""), term: terms[0] };
    }
  } catch { /* none */ }
  return null;
};
const historicGlance = (dataDir) => {
  try {
    const lines = fs.readFileSync(path.join(dataDir, "glances.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
    return lines.filter((l) => l.cached === false && typeof l.firstMs === "number").map((l) => l.firstMs);
  } catch { return []; }
};

const electronBinary = () => require("electron");
const probeEnv = (probeDir) => ({ PERF_PROBE_DIR: probeDir, NODE_OPTIONS: `--require ${path.join(harness, "scripts/perf/probe.cjs")}` });

// ---- HTTP timing ----
const timed = (port, method, urlPath, body, agent) =>
  new Promise((resolve) => {
    const t0 = performance.now();
    const req = http.request({ host: "127.0.0.1", port, path: urlPath, method, agent, headers: { Accept: method === "GET" && !urlPath.startsWith("/api") ? "text/html" : "*/*", ...(body ? { "Content-Type": "application/json" } : {}) } }, (res) => {
      const ttfb = performance.now() - t0;
      let bytes = 0;
      res.on("data", (c) => (bytes += c.length));
      res.on("end", () => resolve({ status: res.statusCode, ttfb, total: performance.now() - t0, bytes }));
    });
    req.on("error", (e) => resolve({ error: e.message }));
    req.end(body ? JSON.stringify(body) : undefined);
  });

const waitHealth = async (port, t0, child) => {
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    if (child && child.exitCode !== null) throw new Error(`process exited with ${child.exitCode}`);
    const r = await timed(port, "GET", "/api/health");
    if (r.status === 200) return Date.now() - t0;
    await sleep(15);
  }
  throw new Error("server did not answer in 45 s");
};

// ================================ Phase: bundle ================================
const SIGS = {
  excalidraw: [/excalidraw/gi, 8], mermaid: [/mermaid/gi, 8], katex: [/katex/gi, 8], codemirror: [/cm-editor|cm-content|cm-line|cm-gutter/g, 3],
  pdfjs: [/GlobalWorkerOptions|PDFWorker|pdfjs/g, 3], "highlight.js": [/hljs/g, 5], "markdown (remark/micromark)": [/micromark|mdast|hast-util|remark/g, 5],
};
const phaseBundle = () => {
  const statsFile = path.join(repo, ".next/diagnostics/route-bundle-stats.json");
  if (!fs.existsSync(statsFile)) return skip("bundle", "No .next build. Run `npm run app:server` or add --build.");
  const stats = JSON.parse(fs.readFileSync(statsFile, "utf8"));
  const cache = new Map();
  const info = (p) => {
    if (!cache.has(p)) {
      const buf = fs.readFileSync(path.join(repo, p));
      const text = buf.toString("utf8");
      const libs = Object.entries(SIGS).filter(([, [re, min]]) => (text.match(re) || []).length >= min).map(([k]) => k);
      cache.set(p, { raw: buf.length, gz: zlib.gzipSync(buf).length, libs });
    }
    return cache.get(p);
  };
  const detail = {};
  for (const r of stats) {
    const files = r.firstLoadChunkPaths.filter((p) => p.endsWith(".js")).map((p) => ({ p, ...info(p) }));
    const raw = files.reduce((s, f) => s + f.raw, 0);
    const gz = files.reduce((s, f) => s + f.gz, 0);
    const key = r.route === "/" ? "home" : r.route.replace(/^\//, "").replace(/[\[\]]/g, "").replace(/\//g, "_");
    const heavy = files.filter((f) => f.libs.length).map((f) => `${f.libs.join("+")} ${(f.raw / 1024).toFixed(0)}KB`);
    add(`bundle.${key}.first_load_raw_kb`, raw / 1024, "KB");
    add(`bundle.${key}.first_load_gz_kb`, gz / 1024, "KB", heavy.length ? `heavy in first load: ${heavy.join("; ")}` : "no heavy lib in first load");
    detail[r.route] = { files: files.length, heavy };
  }
  const staticDir = path.join(repo, ".next/static/chunks");
  const all = fs.readdirSync(staticDir).filter((f) => f.endsWith(".js"));
  add("bundle.all_chunks_raw_mb", all.reduce((s, f) => s + fs.statSync(path.join(staticDir, f)).size, 0) / 1048576, "MB", `${all.length} chunks, loaded on demand or first load`);
  const lazy = new Set(all.map((f) => `.next/static/chunks/${f}`));
  const first = new Set(stats.flatMap((r) => r.firstLoadChunkPaths));
  const libsLazy = new Set();
  for (const p of lazy) if (!first.has(p)) for (const l of info(p).libs) libsLazy.add(l);
  add("bundle.libs_lazy", libsLazy.size, "count", `loaded on demand only: ${[...libsLazy].join(", ")}`);
};

// ================================ Phase: server ================================
const serverDirOf = () => path.join(repo, "dist-app/server");
// A checkout from before server-flags.cjs (--root) starts the server with no flags.
const serverFlags = () => {
  const file = path.join(repo, "electron/server-flags.cjs");
  return fs.existsSync(file) ? require(file) : [];
};
const spawnServer = ({ port, dataDir, probeDir, logFile }) => {
  const log = fs.openSync(logFile, "w");
  const child = spawn(electronBinary(), [...serverFlags(), path.join(serverDirOf(), "server.js")], {
    cwd: serverDirOf(),
    env: { ...process.env, ...probeEnv(probeDir), ELECTRON_RUN_AS_NODE: "1", PORT: String(port), HOSTNAME: "127.0.0.1", DATA_DIR: dataDir, NODE_ENV: "production" },
    stdio: ["ignore", log, log],
  });
  fs.closeSync(log);
  return child;
};
const stop = async (child) => {
  if (child.exitCode !== null) return;
  child.kill("SIGTERM");
  for (let i = 0; i < 40 && child.exitCode === null; i++) await sleep(50);
  if (child.exitCode === null) child.kill("SIGKILL");
};

const phaseServer = async (tmp) => {
  if (!fs.existsSync(path.join(serverDirOf(), "server.js"))) return skip("server", "No dist-app/server. Run `npm run app:server` or add --build.");
  const { dir, dataDir } = prepareUserData(tmp);
  const probeDir = path.join(dir, "probe"); fs.mkdirSync(probeDir);
  const port = await freePort();
  const book = pickBook(dataDir);
  const glance = pickCachedGlance(dataDir);
  const t0 = Date.now();
  const child = spawnServer({ port, dataDir, probeDir, logFile: path.join(dir, "server.log") });
  try {
    add("server.boot_ms", await waitHealth(port, t0, child), "ms", "spawn to first /api/health 200, Electron-as-node, same as electron/main.cjs");
    await sleep(2000);
    add("mem.server_rss_fresh_mb", psAll().find((p) => p.pid === child.pid).rssKB / 1024, "MB", "after boot, before any page");
    const agent = new http.Agent({ keepAlive: true, maxSockets: 1 });
    const id = book?.id;
    const routes = [
      ["api.health", "GET", "/api/health"],
      ["page.library", "GET", "/"],
      ["api.settings", "GET", "/api/settings"],
      ["api.providers", "GET", "/api/providers"],
      ...(id ? [
        ["page.book", "GET", `/book/${id}`],
        ["api.book_state", "GET", `/api/books/${id}/state`],
        ["api.book_file", "GET", `/api/books/${id}/file`],
        ["api.book_cover", "GET", `/api/books/${id}/cover`],
      ] : []),
      ["api.search", "GET", "/api/search?q=attention"],
      ...(glance ? [["api.glance_cached", "POST", `/api/books/${glance.bookId}/glance`, { term: glance.term, sentence: "A sentence for the glance." }]] : []),
    ];
    resetLag([child.pid]); await sleep(5000);
    const idle = readProbes(probeDir).server?.[0];
    add("lag.web_server_idle_p99_ms", idle?.lag.p99 ?? null, "ms", `5 s idle, ${idle?.samples} samples`);
    resetLag([child.pid]);
    for (const [name, method, p, body] of routes) {
      const samples = [];
      let first = null, status = null, bytes = 0;
      for (let i = 0; i < N + 1; i++) {
        const r = await timed(port, method, p, body, agent);
        if (r.error) { status = r.error; break; }
        status = r.status; bytes = r.bytes;
        if (i === 0) first = r; else samples.push(r);
      }
      if (!first || (typeof status !== "number" || status >= 400)) { skip(name, `HTTP ${status} for ${method} ${p.replace(id ?? "-", ":id")}`); continue; }
      add(`${name}.first_ms`, first.ttfb, "ms", "first request, includes lazy init");
      add(`${name}.ttfb_p50_ms`, median(samples.map((s) => s.ttfb)), "ms", `${bytes} bytes, status ${status}`);
      add(`${name}.ttfb_p95_ms`, pct(samples.map((s) => s.ttfb), 95), "ms");
      add(`${name}.total_p50_ms`, median(samples.map((s) => s.total)), "ms");
    }
    const load = readProbes(probeDir).server?.[0];
    add("lag.server_load_p99_ms", load?.lag.p99 ?? null, "ms", `during the request run, max ${load?.lag.max} ms`);
    add("mem.server_rss_after_load_mb", psAll().find((p) => p.pid === child.pid).rssKB / 1024, "MB", "after the request run");
    if (!glance) skip("api.glance_cached", "No saved glance in the data folder.");
    const live = historicGlance(dataDir);
    if (live.length) add("glance.carried_live_first_text_p50_ms", median(live), "ms", `carried over, not measured in this run: measured earlier by the app (glances.jsonl, ${live.length} live glances, p95 ${pct(live, 95)}). Rule: under 1000 ms.`);
    skip("api.glance_live", "Live glance calls a model. Not run here. See glance.carried_live_first_text_p50_ms.");
  } finally {
    await stop(child);
  }
};

// ================================ Phase: electron ================================
class Cdp {
  constructor(url) {
    this.ws = new WebSocket(url); this.id = 0; this.pending = new Map();
    this.opened = new Promise((res, rej) => { this.ws.addEventListener("open", res); this.ws.addEventListener("error", rej); });
    this.ws.addEventListener("message", (e) => {
      const m = JSON.parse(e.data);
      const p = m.id && this.pending.get(m.id);
      if (p) {
        this.pending.delete(m.id);
        if (m.error) p.rej(new Error(m.error.message));
        else p.res(m.result);
      }
    });
  }
  async send(method, params = {}) {
    await this.opened;
    const id = ++this.id;
    return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); });
  }
  async eval(expression, awaitPromise = false) {
    // The page can reload once while it starts. Retry, and install the observers again.
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
        return r.result.value;
      } catch (e) {
        if (attempt >= 5 || !/context|Cannot find|destroyed|navigat/i.test(e.message)) throw e;
        await sleep(200);
        if (expression !== INSTALL) await this.eval(INSTALL).catch(() => {});
      }
    }
  }
  close() { try { this.ws.close(); } catch { /* closed */ } }
}

const INSTALL = `(() => {
  if (window.__perf) return;
  const P = (window.__perf = { long: [], events: [], cls: 0, frames: [], marks: {} });
  const obs = (type, fn, extra = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra }); } catch {} };
  obs('longtask', (e) => P.long.push([e.startTime, e.duration]));
  obs('event', (e) => P.events.push([e.startTime, e.duration, e.interactionId || 0, e.name]), { durationThreshold: 16 });
  obs('layout-shift', (e) => { if (!e.hadRecentInput) P.cls += e.value; });
  let last = performance.now();
  const tick = (t) => { P.frames.push([t, t - last]); last = t; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  addEventListener('pointerdown', (e) => { P.marks.click = e.timeStamp; }, true);
})()`;

const shot = async (cdp, name) => {
  if (!SHOT_DIR) return;
  try {
    fs.mkdirSync(SHOT_DIR, { recursive: true });
    const r = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(SHOT_DIR, name), Buffer.from(r.data, "base64"));
  } catch (e) { log("screenshot failed", name, e.message); }
};

const runElectron = async (tmp, ud, book, runIndex) => {
  const probeDir = path.join(ud.dir, `probe-${runIndex}`); fs.mkdirSync(probeDir);
  const port = await freePort();
  const cdpPort = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const m = {};
  const t0 = Date.now();
  const el = spawn(electronBinary(), [repo, `--remote-debugging-port=${cdpPort}`, ...APP_ARGS], {
    cwd: repo,
    env: { ...process.env, ...probeEnv(probeDir), MARGO_PORT: String(port), MARGO_USER_DATA: ud.dir },
    stdio: ["ignore", "ignore", fs.openSync(path.join(ud.dir, `electron-${runIndex}.log`), "w")],
  });
  let cdp = null;
  try {
    // Poll the server and the window target from here. Both polls are light.
    const serverP = waitHealth(port, t0, el).then((v) => (m.server_ready = v));
    // Without this, a failure before the await below is an unhandled rejection. The await still throws it.
    serverP.catch(() => {});
    let target = null;
    while (!target && Date.now() - t0 < 60_000) {
      if (el.exitCode !== null) throw new Error(`Electron exited with ${el.exitCode}`);
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        target = list.find((t) => t.type === "page" && t.url.startsWith(origin));
      } catch { /* not up yet */ }
      if (!target) await sleep(20);
    }
    if (!target) throw new Error("no window");
    m.window = Date.now() - t0;
    await serverP;
    cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.send("Page.bringToFront");
    await cdp.eval(INSTALL);

    // Cold start: first contentful paint, then the first hydrated book link.
    m.fcp = await cdp.eval(`new Promise((res) => { const f = () => { const e = performance.getEntriesByName('first-contentful-paint')[0]; if (e) res(Math.round(performance.timeOrigin + e.startTime)); else setTimeout(f, 10); }; f(); })`, true) - t0;
    const hydrated = await cdp.eval(`new Promise((res) => {
      const f = () => { const a = document.querySelector('a[href^="/book/"]'); if (a && Object.keys(a).some((k) => k.startsWith('__reactProps'))) res(Math.round(performance.timeOrigin + performance.now())); else setTimeout(f, 10); };
      f(); setTimeout(() => res(-1), 30000);
    })`, true);
    if (hydrated < 0) throw new Error("no hydrated book link on the library page");
    m.interactive = hydrated - t0;
    const loadLong = await cdp.eval(`window.__perf.long.length`);
    m.longtasks_load = loadLong;
    m.main_boot = (readProbes(probeDir).main?.[0]?.bootEpoch ?? t0) - t0;

    // Open a book with a real click, then scroll with real wheel events.
    await sleep(1500);
    const mainPid = el.pid;
    const serverPid = tree(mainPid).find((p) => kindOf(p, mainPid) === "server")?.pid;
    // Library page footprint. Read at once, then click, so the book click happens at the same time as before this change (book metrics stay comparable with old CSV rows).
    {
      const lp = tree(mainPid);
      const lfp = footprintByPid(lp.map((p) => p.pid));
      m.footprint_library_total = lfp ? Object.values(lfp).reduce((s, v) => s + v, 0) : null;
      const rl = lp.filter((p) => kindOf(p, mainPid) === "renderer" && lfp?.[p.pid] != null);
      m.renderer_library_fp = rl.length ? rl.reduce((s, p) => s + lfp[p.pid], 0) : null; // null when the renderer has no footprint value
      await shot(cdp, `run${runIndex}-library.png`);
    }
    resetLag([mainPid, serverPid].filter(Boolean));
    const link = await cdp.eval(`(() => { const a = document.querySelector('a[href="/book/${book.id}"]') || document.querySelector('a[href^="/book/"]'); const r = a.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, href: a.getAttribute('href') }; })()`);
    const openedAtMark = await cdp.eval(`performance.now()`);
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: link.x, y: link.y });
    await cdp.send("Input.dispatchMouseEvent", { type: "mousePressed", x: link.x, y: link.y, button: "left", clickCount: 1 });
    await cdp.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: link.x, y: link.y, button: "left", clickCount: 1 });
    const readyAt = await cdp.eval(`new Promise((res) => {
      const t = setInterval(() => { if (location.pathname.startsWith('/book/') && (document.querySelector('foliate-view') || document.querySelector('canvas'))) { clearInterval(t); res(performance.now()); } }, 16);
      setTimeout(() => { clearInterval(t); res(-1); }, 30000);
    })`, true);
    if (process.env.PERF_DEBUG) log("after click", await cdp.eval(`JSON.stringify({ path: location.pathname, tags: [...new Set([...document.querySelectorAll('*')].map((e) => e.tagName.toLowerCase()))].filter((t) => t.includes('-') || t === 'canvas' || t === 'iframe'), click: window.__perf.marks.click })`), "link", JSON.stringify(link));
    const click = await cdp.eval(`window.__perf.marks.click ?? ${openedAtMark}`);
    if (process.env.PERF_DEBUG) log("readyAt", readyAt, "click", click);
    m.open_book = readyAt > 0 ? readyAt - click : null;
    await sleep(2000);
    const scrollStart = await cdp.eval(`performance.now()`);
    const vp = await cdp.eval(`({ w: innerWidth, h: innerHeight })`);
    for (let i = 0; i < 150; i++) {
      // A hidden or covered window may never answer a wheel event. Do not wait more than 300 ms for each one.
      await Promise.race([cdp.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: vp.w / 2, y: vp.h / 2, deltaX: 0, deltaY: 80 }), sleep(300)]);
      await sleep(16);
    }
    await sleep(500);
    const scrollEnd = await cdp.eval(`performance.now()`);
    const r = await cdp.eval(`JSON.stringify(window.__perf)`);
    const P = JSON.parse(r);
    const inWin = (t, a, b) => t >= a && t <= b;
    m.longtasks_open = P.long.filter(([s]) => inWin(s, click, readyAt > 0 ? readyAt + 2000 : scrollStart)).length;
    m.longtasks_scroll = P.long.filter(([s]) => inWin(s, scrollStart, scrollEnd)).length;
    const worst = new Map();
    for (const [s, d, id] of P.events) if (id && s >= click) worst.set(id, Math.max(worst.get(id) ?? 0, d));
    const inter = [...worst.values()].sort((a, b) => a - b);
    m.inp = inter.length ? (inter.length >= 50 ? pct(inter, 98) : inter[inter.length - 1]) : null;
    m.interactions = inter.length;
    const fr = P.frames.filter(([t]) => inWin(t, scrollStart, scrollEnd)).map(([, d]) => d);
    m.frames = fr.length;
    m.frame_p95 = fr.length > 10 ? pct(fr, 95) : null;
    m.frames_slow_pct = fr.length > 10 ? (fr.filter((d) => d > 16.7).length / fr.length) * 100 : null;
    m.cls = P.cls;
    const active = readProbes(probeDir);
    m.main_active_p99 = active.main?.[0]?.lag.p99 ?? null;

    // Idle with the book open: memory and lag.
    await sleep(2000);
    resetLag([mainPid, serverPid].filter(Boolean));
    await sleep(8000);
    const idle = readProbes(probeDir);
    m.main_idle_p99 = idle.main?.[0]?.lag.p99 ?? null;
    m.server_idle_p99 = idle.server?.[0]?.lag.p99 ?? null;
    const heap = await cdp.send("Runtime.getHeapUsage").catch(() => null);
    m.js_heap_used = heap ? heap.usedSize / 1048576 : null;
    m.js_heap_total = heap ? heap.totalSize / 1048576 : null;
    const procs = tree(mainPid);
    const by = {};
    for (const p of procs) by[kindOf(p, mainPid)] = (by[kindOf(p, mainPid)] ?? 0) + p.rssKB / 1024;
    m.rss = by;
    m.rss_total = procs.reduce((s, p) => s + p.rssKB, 0) / 1024;
    const fp = footprintByPid(procs.map((p) => p.pid));
    m.footprint_total = fp ? Object.values(fp).reduce((s, v) => s + v, 0) : null;
    m.footprint = {};
    if (fp) for (const p of procs) if (fp[p.pid] != null) m.footprint[kindOf(p, mainPid)] = (m.footprint[kindOf(p, mainPid)] ?? 0) + fp[p.pid]; // a kind with no footprint value stays absent
    m.app_metrics_ws = (idle.main?.[0]?.appMetrics ?? []).reduce((s, p) => s + p.workingSetKB, 0) / 1024;
    m.procs = procs.length;
    // The screenshot comes after the memory read, because it raises the GPU footprint (measured).
    await shot(cdp, `run${runIndex}-book.png`);
    if (process.env.PERF_DEBUG) log(procs.map((p) => `${kindOf(p, mainPid)} ${p.pid} fp=${fp?.[p.pid]?.toFixed(1) ?? "?"}MB ${p.cmd.slice(0, 110)}`).join("\n"));
  } finally {
    cdp?.close();
    const pids = tree(el.pid).map((p) => p.pid);
    el.kill("SIGTERM");
    for (let i = 0; i < 60 && el.exitCode === null; i++) await sleep(100);
    for (const pid of pids) try { process.kill(pid, "SIGKILL"); } catch { /* gone */ }
    await sleep(300);
  }
  return m;
};

const phaseElectron = async (tmp) => {
  if (!fs.existsSync(path.join(serverDirOf(), "server.js"))) return skip("electron", "No dist-app/server. Run `npm run app:server` or add --build.");
  const ud = prepareUserData(tmp);
  const book = pickBook(ud.dataDir);
  if (!book) return skip("electron", "No book in the library.");
  const runs = [];
  for (let i = 0; i < RUNS; i++) {
    log(`Electron run ${i + 1} of ${RUNS}`);
    try { runs.push(await runElectron(tmp, ud, book, i)); } catch (e) { log(`run ${i + 1} failed: ${e.message}`); skip(`electron.run${i + 1}`, e.message); }
  }
  if (!runs.length) return;
  const med = (k) => median(runs.map((r) => r[k]).filter((v) => typeof v === "number"));
  const note = (extra = "") => `median of ${runs.length} launches${extra ? "; " + extra : ""}`;
  add("cold.interactive_ms", med("interactive"), "ms", note(`runs: ${runs.map((r) => r.interactive).join(", ")}; first launch has an empty HTTP cache`));
  add("cold.fcp_ms", med("fcp"), "ms", note());
  add("cold.window_ms", med("window"), "ms", note("launch to the window loading the app origin"));
  add("cold.server_ready_ms", med("server_ready"), "ms", note("launch to the server answering /api/health, includes login shell PATH and server boot"));
  add("renderer.longtasks_load", med("longtasks_load"), "count", note("long tasks over 50 ms, library page load"));
  add("renderer.open_book_ms", med("open_book"), "ms", note(`click to ${book.kind ?? "book"} view in the DOM; book ${book.id.slice(0, 8)}`));
  add("renderer.longtasks_open", med("longtasks_open"), "count", note("long tasks over 50 ms, click to 2 s after the book view"));
  add("renderer.longtasks_scroll", med("longtasks_scroll"), "count", note("150 wheel events over 2.4 s"));
  add("renderer.inp_ms", med("inp") ?? 16, "ms", note(`worst interaction, click and wheel; ${med("interactions") ?? 0} interactions above the 16 ms observer floor. A value of 16 means an upper bound: none was slower`));
  add("renderer.frame_p95_ms", med("frame_p95"), "ms", note(`${med("frames")} frames during the scroll`));
  add("renderer.frames_over_16_7_pct", med("frames_slow_pct"), "%", note());
  add("renderer.cls", med("cls"), "score", note());
  for (const kind of ["main", "renderer", "gpu", "utility", "server", "claude_cli"]) add(`mem.${kind}_rss_mb`, median(runs.map((r) => r.rss[kind]).filter((v) => typeof v === "number")), "MB", note(kind === "server" ? "Next server" : kind === "claude_cli" ? "glance worker: a claude CLI the server starts when a book opens (warmGlance)" : ""));
  for (const kind of ["main", "renderer", "gpu", "utility", "server", "claude_cli", "other"]) add(`mem.${kind}_footprint_mb`, median(runs.map((r) => r.footprint?.[kind]).filter((v) => typeof v === "number")), "MB", note(""));
  add("mem.renderer_library_footprint_mb", med("renderer_library_fp"), "MB", note("renderer footprint on the library page, read right before the book opens"));
  add("mem.total_library_footprint_mb", med("footprint_library_total"), "MB", note("all processes, same point"));
  add("renderer.js_heap_used_mb", med("js_heap_used"), "MB", note("renderer V8 heap in use, book open, idle 10 s (CDP Runtime.getHeapUsage)"));
  add("renderer.js_heap_total_mb", med("js_heap_total"), "MB", note("renderer V8 heap reserved, same point"));
  add("mem.total_rss_mb", med("rss_total"), "MB", note(`${med("procs")} processes, book open, idle 10 s. ps RSS counts shared pages in each process, so it is high`));
  add("mem.total_footprint_mb", med("footprint_total"), "MB", note("macOS physical footprint, the number Activity Monitor shows"));
  add("mem.app_metrics_working_set_mb", med("app_metrics_ws"), "MB", note("app.getAppMetrics() workingSetSize sum, Electron processes only, no server"));
  add("lag.main_active_p99_ms", med("main_active_p99"), "ms", note("Electron main, click to end of scroll"));
  add("lag.main_idle_p99_ms", med("main_idle_p99"), "ms", note("8 s idle, book open"));
  add("lag.server_idle_p99_ms", med("server_idle_p99"), "ms", note("Next server inside the app, 8 s idle, book open"));
};

// Login shell: electron/main.cjs runs `$SHELL -ilc` before it starts the server and waits for the answer.
const phaseShell = () => {
  const shell = process.env.SHELL || "/bin/zsh";
  const times = [];
  for (let i = 0; i < 5; i++) {
    const t = performance.now();
    try { sh(shell, ["-ilc", `printf '__MARGO_PATH__%s__MARGO_PATH__' "$PATH"`], { stdio: ["ignore", "pipe", "ignore"], timeout: 8000 }); } catch { /* time it anyway */ }
    times.push(performance.now() - t);
  }
  add("cold.login_shell_ms", median(times), "ms", `median of 5 runs of ${shell} -ilc, the same call as resolvePath() in electron/main.cjs; main waits for it before it starts the server`);
};

// ================================ Output ================================
const gitCommit = () => { try { return sh("git", ["rev-parse", "--short", "HEAD"], { cwd: repo }).trim(); } catch { return "unknown"; } };
const csvCell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const writeCsv = () => {
  const file = path.join(harness, "docs/perf/results.csv");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file)) fs.writeFileSync(file, "date,commit,metric,value,unit,target\n");
  const date = new Date().toISOString();
  const commit = gitCommit();
  const lines = rows.filter((r) => r.value !== null).map((r) => [date, commit, r.metric, r.value, r.unit, r.target].map(csvCell).join(","));
  fs.appendFileSync(file, lines.join("\n") + "\n");
  log(`Appended ${lines.length} rows to docs/perf/results.csv`);
};
const printTable = () => {
  const w = (s, n) => String(s).padEnd(n).slice(0, n);
  console.log(`\n${w("metric", 44)} ${w("value", 10)} ${w("unit", 6)} ${w("target", 8)} ${w("status", 8)} note`);
  console.log("-".repeat(120));
  for (const r of rows) console.log(`${w(r.metric, 44)} ${w(r.value ?? "-", 10)} ${w(r.unit, 6)} ${w(r.target, 8)} ${w(r.status, 8)} ${r.note.slice(0, 90)}`);
};

// ================================ Main ================================
(async () => {
  if (process.platform !== "darwin") log("Warning: written for macOS (ps, footprint, Electron.app). Some phases may fail.");
  if (args.build) { log("Building: npm run app:server"); execFileSync("npm", ["run", "app:server"], { cwd: repo, stdio: "inherit" }); }
  const tmp = fs.mkdtempSync(path.join(process.env.PERF_TMP || os.tmpdir(), "margo-perf-"));
  try {
    if (ONLY.has("bundle")) phaseBundle();
    if (ONLY.has("server")) await phaseServer(tmp).catch((e) => skip("server", e.message));
    if (ONLY.has("electron")) { phaseShell(); await phaseElectron(tmp).catch((e) => skip("electron", e.message)); }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  printTable();
  if (SHOT_DIR) log("results.csv skipped: screenshots change memory (GPU footprint)");
  else if (args["no-csv"] !== "true") writeCsv();
})();
