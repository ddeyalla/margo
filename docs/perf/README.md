# Margo performance harness

Run `npm run perf`. The harness measures the production build, not the dev server.

## Before you run

1. Build the server: `npm run app:server`. The harness reads `.next/` and `dist-app/server`. Add `--build` to build first.
2. Close the Margo app. The harness starts its own copy on a free port.

## What the harness does

- It copies your data folder (`~/Library/Application Support/Margo/data`) to a temp folder. It never writes to your real data.
- It starts the packaged server the way `electron/main.cjs` does: Electron's own Node, `NODE_ENV=production`.
- It starts the real Electron app with `--remote-debugging-port`. It drives the window with CDP: it clicks a book and sends wheel events.
- It preloads `scripts/perf/probe.cjs` with `NODE_OPTIONS`. The probe reads event loop delay and Electron app metrics. The app code does not change.
- It prints a table and appends rows to `docs/perf/results.csv`: `date,commit,metric,value,unit,target`.

Options: `--only=bundle,server,electron`, `--runs=3`, `--n=30`, `--book=<id>`, `--data=<folder>`, `--no-csv`, `--build`, `--app-args="<switches>"` (extra Chromium switches for the app launch, space separated, for experiments), `--screenshot=<dir>` (save `run<N>-library.png` and `run<N>-book.png` at the two memory points). Screenshots raise the GPU process footprint (about 54 → 279 MB, measured), so do not use `--screenshot` in a run whose memory numbers you keep. With `--screenshot` the harness does not write `results.csv`.
Set `MARGO_NO_LOW_END=1` to start the app without the `enable-low-end-device-mode` switch (for A/B tests, or a quick fix if a feature breaks).
Use `--root <dir>` to measure another checkout, for example a clean worktree. The harness files stay in this checkout. The `commit` column is the commit of the measured checkout.

## Metrics and targets

"Great" is the target in the CSV (`<=` value). "OK" is the limit you can accept. Over "OK" is a problem.

| Metric | What it measures | Great | OK |
|---|---|---|---|
| `cold.interactive_ms` | Electron launch to the first hydrated book link on the library page. Includes server boot. | 1500 | 3000 |
| `cold.fcp_ms` | Launch to first contentful paint. | 1000 | 2000 |
| `cold.server_ready_ms` | Launch to the server answering `/api/health`. | 1000 | 2500 |
| `cold.login_shell_ms` | `$SHELL -ilc` run time. `main.cjs` waits for it before it starts the server. | 300 | 1000 |
| `server.boot_ms` | Server spawn to first health answer. | 500 | 1500 |
| `mem.total_rss_mb` | Sum of `ps` RSS for the Electron process tree, with a book open and 10 s idle. | 300 | 500 |
| `mem.total_footprint_mb` | macOS `footprint` of the same processes. This is the number Activity Monitor shows. Prefer it. | 300 | 500 |
| `mem.<kind>_footprint_mb` | The macOS `footprint` of each process kind (main, renderer, gpu, utility, server, `claude_cli` worker, other). Each row is a separate median over runs, read at the same point. Their sum can differ a little from `mem.total_footprint_mb`. | | |
| `mem.renderer_library_footprint_mb` | The `footprint` of the renderer on the library page, read right before the book opens. | | |
| `mem.total_library_footprint_mb` | The `footprint` of all processes at the same point. | | |
| `renderer.js_heap_used_mb` | Renderer V8 heap in use, with a book open and 10 s idle (CDP `Runtime.getHeapUsage`). | | |
| `renderer.js_heap_total_mb` | Renderer V8 heap reserved, at the same point. | | |
| `mem.<kind>_rss_mb` | The same, for main, renderer, gpu, utility, server, and the glance `claude` worker. | | |
| `lag.main_*_p99_ms`, `lag.server_*_p99_ms` | Event loop delay p99 (5 ms resolution, so the floor is about 5.5 ms). | 10 | 50 |
| `<route>.ttfb_p50_ms`, `_p95_ms`, `.first_ms` | Time to first byte on a keep-alive connection. `first_ms` is the first request. | 50 (API), 200 (page) | 200, 600 |
| `bundle.<route>.first_load_gz_kb` | Gzip size of the JS in the route's first load. Notes list the heavy libraries in it. | 170 | 350 |
| `renderer.inp_ms` | Slowest interaction (click, wheel) after the click on the book. | 200 | 500 |
| `renderer.longtasks_*` | Tasks over 50 ms: library load, book open, scroll. | 0 | 5 |
| `renderer.frame_p95_ms` | `requestAnimationFrame` interval p95 during 150 wheel events. | 16.7 | 33.4 |
| `renderer.open_book_ms` | Click to the book view in the DOM (`foliate-view` or a canvas). | 1000 | 2500 |

Notes:

- The glance rule is under 1 s to the first text. A live glance calls a model. The harness does not call it. It reads the live `firstMs` values that the app wrote to `glances.jsonl` (`glance.carried_live_first_text_p50_ms`, carried over from earlier runs, not measured at the commit). It times the saved (cached) glance route.
- The observer for INP has a floor of 16 ms. A value of 16 means no interaction was slower.
- The harness runs the Electron phase 3 times and reports the median. The first launch has an empty HTTP cache.
- A launch is "cold" for the process, not for the disk cache. The harness cannot clear the macOS file cache.

## Manual steps

The harness cannot do these. Do them by hand and write the result in your notes.

1. Real cold boot: restart the Mac, open the Margo app, stop a timer when the library list is usable.
2. Live glance: select a word in a book with the Claude CLI signed in. Time from the selection to the first text with a screen recording (frame count).
3. Real-world INP: use the app for a day. Open DevTools (`Cmd+Alt+I`), Performance panel, record while you read, turn pages, and open the tutor panel.
4. Heap leaks: open DevTools, Memory panel, take a snapshot after 1 hour of reading. Compare it to one at start.
5. Voice features (`/api/voice`, `/api/speech`): they need local models in `models/`. The harness does not run them.
6. Tutor chat and card generation: they need a signed-in provider. The harness does not run them.

## Reading the CSV

One row per metric per run. Compare the same `metric` across `commit` values. Use the median of at least 3 runs before you claim a change. A change below 10 % is noise on this harness (guess).
