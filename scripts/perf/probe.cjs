// Preloaded with NODE_OPTIONS=--require into the Electron main process and into the Next server.
// It adds no code to the app. Each process writes one JSON file every 500 ms to PERF_PROBE_DIR:
// event loop delay (ms), RSS, and in the Electron main process also app.getAppMetrics().
// SIGUSR2 resets the delay histogram, so the harness can measure one window at a time.
const { monitorEventLoopDelay } = require("node:perf_hooks");
const fs = require("node:fs");
const path = require("node:path");

const dir = process.env.PERF_PROBE_DIR;
// NODE_OPTIONS also loads this file in worker threads. A worker would overwrite the main thread's file, so only the main thread writes.
if (dir && require("node:worker_threads").isMainThread) {
  const kind = process.type === "browser" ? "main" : "server";
  const file = path.join(dir, `${kind}-${process.pid}.json`);
  const histogram = monitorEventLoopDelay({ resolution: 5 });
  histogram.enable();
  let readyAt = null;
  // The preload cannot require("electron"). The app's own entry module can, once the app has loaded.
  const electron = () => {
    try {
      return (require.main || process.mainModule)?.require("electron");
    } catch {
      return null;
    }
  };
  const ms = (ns) => Math.round(ns / 1e4) / 100;
  const write = () => {
    const out = {
      kind,
      pid: process.pid,
      at: Date.now(),
      bootEpoch: Math.round(Date.now() - process.uptime() * 1000),
      readyAt,
      samples: histogram.count,
      lag: { p50: ms(histogram.percentile(50)), p99: ms(histogram.percentile(99)), max: ms(histogram.max), mean: ms(histogram.mean) },
      rssKB: Math.round(process.memoryUsage().rss / 1024),
    };
    const app = kind === "main" ? electron()?.app : null;
    if (app?.isReady()) {
      readyAt ??= Date.now();
      out.readyAt = readyAt;
      try {
        out.appMetrics = app.getAppMetrics().map((m) => ({ pid: m.pid, type: m.type, name: m.name, workingSetKB: m.memory.workingSetSize, privateKB: m.memory.privateBytes ?? null }));
      } catch {}
    }
    try {
      fs.writeFileSync(file + ".tmp", JSON.stringify(out));
      fs.renameSync(file + ".tmp", file);
    } catch {}
  };
  process.on("SIGUSR2", () => {
    histogram.reset();
    write();
  });
  setInterval(write, 500).unref();
  write();
}
