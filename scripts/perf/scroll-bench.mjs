#!/usr/bin/env node
// Focused Electron scroll benchmark for Margo.
// Measures real scroll smoothness, CDP Performance metrics deltas (LayoutCount, LayoutDuration,
// RecalcStyleCount, ScriptDuration, TaskDuration), long tasks, scroll reversals/jumps, and footprint
// across PDF (Reader & Original), Markdown, and EPUB.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const repo = path.resolve(import.meta.dirname, "../..");
const require = createRequire(path.join(repo, "package.json"));
const label = process.argv[2] || "run";
const outFile = `/tmp/margo-bench-${label}.json`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pct = (xs, p) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
};
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const freePort = () =>
  new Promise((res) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address();
      s.close(() => res(port));
    });
  });

const timedHealth = (port) =>
  new Promise((resolve) => {
    const req = http.get({ host: "127.0.0.1", port, path: "/api/health", timeout: 1000 }, (res) => {
      res.resume();
      res.on("end", () => resolve(res.statusCode === 200));
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
  });

class Cdp {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.opened = new Promise((res, rej) => {
      this.ws.addEventListener("open", res);
      this.ws.addEventListener("error", rej);
    });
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
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression, awaitPromise = false) {
    const r = await this.send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  }
  async metrics() {
    const { metrics } = await this.send("Performance.getMetrics");
    return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
  }
  close() {
    try { this.ws.close(); } catch {}
  }
}

const psAll = () =>
  execFileSync("ps", ["-axo", "pid=,ppid=,rss=,command="], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const m = /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(.*)$/.exec(l);
      return m ? { pid: +m[1], ppid: +m[2], rssKB: +m[3], cmd: m[4] } : null;
    })
    .filter(Boolean);

const tree = (root) => {
  const all = psAll();
  const out = [];
  const walk = (pid) => {
    const p = all.find((x) => x.pid === pid);
    if (p) out.push(p);
    for (const c of all.filter((x) => x.ppid === pid)) walk(c.pid);
  };
  walk(root);
  return out;
};

const footprintByPid = (pids) => {
  const f = path.join(os.tmpdir(), `margo-fp-${process.pid}-${Date.now()}.json`);
  try {
    execFileSync("footprint", ["-j", f, ...pids.map(String)], { stdio: "ignore" });
  } catch {}
  try {
    const j = JSON.parse(fs.readFileSync(f, "utf8"));
    return Object.fromEntries(j.processes.map((p) => [p.pid, p.footprint / 1048576]));
  } catch {
    return null;
  } finally {
    fs.rmSync(f, { force: true });
  }
};

const kindOf = (p, rootPid) =>
  p.pid === rootPid
    ? "main"
    : /--type=renderer/.test(p.cmd)
      ? "renderer"
      : /--type=gpu-process/.test(p.cmd)
        ? "gpu"
        : /server\.js|next-server/.test(p.cmd)
          ? "server"
          : "other";

const pickBooks = (dataDir) => {
  const libPath = path.join(dataDir, "library.json");
  const books = fs.existsSync(libPath) ? Object.entries(JSON.parse(fs.readFileSync(libPath, "utf8")).books ?? {}) : [];
  const pdfs = books
    .filter(([, b]) => /\.pdf$/i.test(b.relPath ?? ""))
    .sort((a, b) => (a[1].size ?? 0) - (b[1].size ?? 0));
  const epubs = books
    .filter(([, b]) => /\.epub$/i.test(b.relPath ?? ""))
    .sort((a, b) => (b[1].size ?? 0) - (a[1].size ?? 0));
  const mds = fs
    .readdirSync(dataDir)
    .filter((f) => f.endsWith(".json") && !f.includes("position"))
    .map((f) => {
      try {
        const j = JSON.parse(fs.readFileSync(path.join(dataDir, f), "utf8"));
        if (j.meta?.format !== "md" || !j.meta?.relPath) return null;
        const abs = path.join(dataDir, j.meta.relPath);
        const size = fs.existsSync(abs) ? fs.statSync(abs).size : 0;
        return [f.replace(".json", ""), { relPath: j.meta.relPath, size }];
      } catch {
        return null;
      }
    })
    .filter(Boolean)
    .sort((a, b) => b[1].size - a[1].size);

  const cases = [];
  const smallPdf = pdfs.find(([, b]) => (b.size ?? 0) >= 500_000) ?? pdfs[0];
  const largePdf = pdfs[pdfs.length - 1];
  if (smallPdf) {
    cases.push(
      { name: "pdf_reader", id: smallPdf[0], url: `/book/${smallPdf[0]}`, ready: "document.querySelector('.pdf-page[data-rendered]')", scroller: ".pdf-scroller", readerPref: true, steps: 140, deltaY: 140 },
      { name: "pdf_original", id: smallPdf[0], url: `/book/${smallPdf[0]}`, ready: "document.querySelector('.pdf-page canvas')", scroller: ".pdf-scroller", readerPref: false, steps: 140, deltaY: 140 },
    );
  }
  if (largePdf && largePdf[0] !== smallPdf?.[0]) {
    cases.push({ name: "pdf_large", id: largePdf[0], url: `/book/${largePdf[0]}`, ready: "document.querySelector('.pdf-page canvas')", scroller: ".pdf-scroller", readerPref: false, steps: 120, deltaY: 200 });
  }
  if (mds[0]) {
    cases.push({ name: "markdown", id: mds[0][0], mdRelPath: mds[0][1].relPath, url: `/book/${mds[0][0]}`, ready: "document.querySelector('[data-md-block]')", scroller: "[data-markdown-reader]", readerPref: null, steps: 160, deltaY: 140 });
  }
  if (epubs[0]) {
    cases.push({ name: "epub", id: epubs[0][0], url: `/book/${epubs[0][0]}`, ready: "document.querySelector('foliate-view')", scroller: null, readerPref: null, steps: 140, deltaY: 120 });
  }
  return cases;
};

const main = async () => {
  const srcData = path.join(os.homedir(), "Library/Application Support/Margo/data");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "margo-sbench-"));
  const userData = path.join(tmp, "ud");
  fs.cpSync(srcData, path.join(userData, "data"), { recursive: true });

  // Reset positions for target books to start near page 1 / top so every run scrolls the exact same content.
  const CASES = pickBooks(path.join(userData, "data"));
  for (const tc of CASES) {
    fs.rmSync(path.join(userData, "data", `${tc.id}.position.json`), { force: true });
    if (tc.mdRelPath) {
      const mdCopy = path.join(userData, "data", tc.mdRelPath);
      if (fs.existsSync(mdCopy)) {
        const raw = fs.readFileSync(mdCopy, "utf8");
        const split = raw.indexOf("\n---\n", 4);
        if (split > 0 && raw.length < 40_000) {
          const head = raw.slice(0, split + 5);
          const body = raw.slice(split + 5);
          fs.writeFileSync(mdCopy, head + Array.from({ length: 8 }, (_, i) => `\n## Section ${i + 1}\n\n` + body).join("\n"));
        }
      }
    }
  }
  // Ensure scroll mode (not pages) so continuous scrolling is exercised.
  const settingsPath = path.join(userData, "data", "settings.json");
  if (fs.existsSync(settingsPath)) {
    const s = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
    s.readingMode = "scroll";
    fs.writeFileSync(settingsPath, JSON.stringify(s, null, 2));
  }

  const port = await freePort();
  const cdpPort = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const electronBin = require("electron");

  const el = spawn(electronBin, [repo, `--remote-debugging-port=${cdpPort}`], {
    cwd: repo,
    env: { ...process.env, MARGO_PORT: String(port), MARGO_USER_DATA: userData },
    stdio: ["ignore", "ignore", fs.openSync(path.join(tmp, "electron.log"), "w")],
  });

  let cdp = null;
  const results = {};
  try {
    const deadline = Date.now() + 45_000;
    while (Date.now() < deadline && !(await timedHealth(port))) await sleep(50);
    let target = null;
    while (!target && Date.now() < deadline) {
      try {
        const list = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
        target = list.find((t) => t.type === "page" && t.url.startsWith(origin));
      } catch {}
      if (!target) await sleep(50);
    }
    if (!target) throw new Error("No Electron page target");
    cdp = new Cdp(target.webSocketDebuggerUrl);
    await cdp.send("Page.enable");
    await cdp.send("Performance.enable");
    await cdp.send("Page.bringToFront");
    await sleep(1200);

    for (const tc of CASES) {
      if (tc.readerPref !== null) {
        const profile = JSON.stringify({
          size: 20, leading: 1.65, gap: 0.85, width: 710,
          reader: tc.readerPref, crop: true, fitPage: false, zoom: 100,
          font: null, theme: "auto",
        });
        await cdp.eval(`localStorage.setItem("margo.appearance.v1", ${JSON.stringify(profile)})`);
      }
      await cdp.send("Page.navigate", { url: `${origin}${tc.url}` });
      await sleep(500);
      const readyOk = await cdp.eval(
        `new Promise((res) => {
          const start = Date.now();
          const t = setInterval(() => {
            if (${tc.ready}) { clearInterval(t); res(true); }
            else if (Date.now() - start > 20000) { clearInterval(t); res(false); }
          }, 50);
        })`,
        true,
      );
      if (!readyOk) {
        results[tc.name] = { error: "timeout waiting for ready" };
        continue;
      }
      await sleep(1200);

      // Install per-case frame + longtask + scroll-jump observer
      await cdp.eval(`(() => {
        const B = (window.__sb = { frames: [], long: [], jumps: 0, lastTop: null, maxTop: 0, active: true });
        try {
          B.obs = new PerformanceObserver((l) => {
            if (!B.active) return;
            for (const e of l.getEntries()) B.long.push(e.duration);
          });
          B.obs.observe({ type: "longtask", buffered: false });
        } catch {}
        const scrollerSel = ${JSON.stringify(tc.scroller)};
        let last = performance.now();
        const tick = (t) => {
          if (!B.active) return;
          B.frames.push(t - last);
          last = t;
          if (scrollerSel) {
            const el = document.querySelector(scrollerSel);
            if (el) {
              const top = el.scrollTop;
              if (B.lastTop !== null && top < B.lastTop - 15) B.jumps += 1;
              B.lastTop = top;
              if (top > B.maxTop) B.maxTop = top;
            }
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      })()`);

      const vp = await cdp.eval(`(() => {
        const main = document.querySelector("main") || document.body;
        const r = main.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })()`);

      const mBefore = await cdp.metrics();
      const tStart = performance.now();
      for (let i = 0; i < tc.steps; i++) {
        await Promise.race([
          cdp.send("Input.dispatchMouseEvent", {
            type: "mouseWheel",
            x: vp.x,
            y: vp.y,
            deltaX: 0,
            deltaY: tc.deltaY,
          }),
          sleep(250),
        ]);
        await sleep(14);
      }
      await sleep(400);
      const elapsedMs = performance.now() - tStart;
      const mAfter = await cdp.metrics();

      const data = await cdp.eval(`(() => {
        window.__sb.active = false;
        try { window.__sb.obs?.disconnect(); } catch {}
        return { frames: window.__sb.frames, long: window.__sb.long, jumps: window.__sb.jumps, maxTop: window.__sb.maxTop };
      })()`);

      const procs = tree(el.pid);
      const fp = footprintByPid(procs.map((p) => p.pid));
      const fpBy = {};
      if (fp) for (const p of procs) if (fp[p.pid] != null) fpBy[kindOf(p, el.pid)] = round((fpBy[kindOf(p, el.pid)] ?? 0) + fp[p.pid]);

      const fr = data.frames.slice(2); // skip first rAF warmup
      results[tc.name] = {
        frames: fr.length,
        p50_ms: round(pct(fr, 50)),
        p95_ms: round(pct(fr, 95)),
        p99_ms: round(pct(fr, 99)),
        max_ms: round(Math.max(0, ...fr)),
        over_16_7_pct: round((fr.filter((d) => d > 16.7).length / Math.max(1, fr.length)) * 100),
        over_33_4_pct: round((fr.filter((d) => d > 33.4).length / Math.max(1, fr.length)) * 100),
        long_tasks: data.long.length,
        long_ms: round(data.long.reduce((a, b) => a + b, 0)),
        scroll_jumps: data.jumps,
        scrolled_px: Math.round(data.maxTop),
        layouts: Math.round((mAfter.LayoutCount ?? 0) - (mBefore.LayoutCount ?? 0)),
        layout_ms: round(((mAfter.LayoutDuration ?? 0) - (mBefore.LayoutDuration ?? 0)) * 1000),
        recalc_styles: Math.round((mAfter.RecalcStyleCount ?? 0) - (mBefore.RecalcStyleCount ?? 0)),
        recalc_ms: round(((mAfter.RecalcStyleDuration ?? 0) - (mBefore.RecalcStyleDuration ?? 0)) * 1000),
        script_ms: round(((mAfter.ScriptDuration ?? 0) - (mBefore.ScriptDuration ?? 0)) * 1000),
        task_ms: round(((mAfter.TaskDuration ?? 0) - (mBefore.TaskDuration ?? 0)) * 1000),
        elapsed_ms: Math.round(elapsedMs),
        fp_renderer_mb: fpBy.renderer ?? null,
        fp_gpu_mb: fpBy.gpu ?? null,
        fp_total_mb: fp ? round(Object.values(fp).reduce((a, b) => a + b, 0)) : null,
      };
    }

    fs.writeFileSync(outFile, JSON.stringify({ label, results }, null, 2));
    console.log(`\n=== BENCHMARK: ${label} (saved ${outFile}) ===`);
    console.log(
      "case".padEnd(20),
      "p95ms".padStart(6),
      "maxms".padStart(6),
      ">16.7%".padStart(7),
      ">33.4%".padStart(7),
      "long#".padStart(5),
      "longms".padStart(7),
      "jumps".padStart(5),
      "lay#".padStart(5),
      "layms".padStart(6),
      "scr_ms".padStart(7),
      "taskms".padStart(7),
      "renMB".padStart(6),
      "gpuMB".padStart(6),
    );
    for (const [name, r] of Object.entries(results)) {
      if (r.error) { console.log(name.padEnd(20), r.error); continue; }
      console.log(
        name.padEnd(20),
        String(r.p95_ms).padStart(6),
        String(r.max_ms).padStart(6),
        String(r.over_16_7_pct).padStart(7),
        String(r.over_33_4_pct).padStart(7),
        String(r.long_tasks).padStart(5),
        String(r.long_ms).padStart(7),
        String(r.scroll_jumps).padStart(5),
        String(r.layouts).padStart(5),
        String(r.layout_ms).padStart(6),
        String(r.script_ms).padStart(7),
        String(r.task_ms).padStart(7),
        String(r.fp_renderer_mb ?? "-").padStart(6),
        String(r.fp_gpu_mb ?? "-").padStart(6),
      );
    }
  } finally {
    cdp?.close();
    const pids = tree(el.pid).map((p) => p.pid);
    el.kill("SIGTERM");
    for (let i = 0; i < 40 && el.exitCode === null; i++) await sleep(100);
    for (const pid of pids) try { process.kill(pid, "SIGKILL"); } catch {}
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
