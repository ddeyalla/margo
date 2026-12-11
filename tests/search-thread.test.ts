import { EventEmitter } from "node:events";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { searchFile, searchLibrary } from "@/lib/server/search";
import { extractText } from "@/lib/server/search/extract";
import {
  setWorkerFactoryForTests,
  type ThreadWorker,
  type WorkerFactory,
} from "@/lib/server/search/extract-thread";
import { scanLibrary } from "@/lib/server/library";
import { makeEpub } from "./fixtures/books";

/* A fake worker: the test chooses what it emits. `terminate` is counted. */
class FakeWorker extends EventEmitter implements ThreadWorker {
  terminated = 0;
  async terminate() {
    this.terminated += 1;
    return 0;
  }
}

const setUp = async () => {
  const base = await mkdtemp(path.join(tmpdir(), "margo-thread-"));
  const root = path.join(base, "books");
  const dataDir = path.join(base, "data");
  await mkdir(root, { recursive: true });
  await mkdir(dataDir, { recursive: true });
  await writeFile(
    path.join(root, "Rivers.epub"),
    makeEpub([{ title: "Deltas", paragraphs: ["Silt builds a delta where the river meets the sea."] }]),
  );
  const [book] = await scanLibrary(root, dataDir);
  return { root, dataDir, book };
};

afterEach(() => {
  setWorkerFactoryForTests(null);
  vi.restoreAllMocks();
});

describe("extractInThread", () => {
  it("stores what the thread sends, and stops the thread", async () => {
    const { root, dataDir, book } = await setUp();
    const workers: FakeWorker[] = [];
    const factory: WorkerFactory = (job) => {
      const worker = new FakeWorker();
      workers.push(worker);
      queueMicrotask(async () => {
        worker.emit("online");
        const stored = await extractText(job.absPath, job.format, job.fingerprint);
        worker.emit("message", { ok: true, stored });
      });
      return worker;
    };
    setWorkerFactoryForTests(factory);
    await (await searchLibrary("", { root, dataDir })).building;
    expect(workers).toHaveLength(1);
    expect(workers[0].terminated).toBe(1);
    const stored = JSON.parse(await readFile(searchFile(dataDir, book.id), "utf8"));
    expect(stored.chapters).toEqual(["Deltas"]);
    expect(stored.blocks.map((block: { t: string }) => block.t)).toContain(
      "Silt builds a delta where the river meets the sea.",
    );
    const found = await searchLibrary("silt delta", { root, dataDir });
    expect(found.indexing).toEqual({ ready: 1, total: 1, failed: 0 });
  });

  it("marks the book failed when the thread fails after it started, and does not read it in-process", async () => {
    const { root, dataDir, book } = await setUp();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    let starts = 0;
    setWorkerFactoryForTests(() => {
      starts += 1;
      const worker = new FakeWorker();
      queueMicrotask(() => {
        worker.emit("online");
        worker.emit(
          "error",
          Object.assign(new Error("Worker terminated due to reaching memory limit"), {
            code: "ERR_WORKER_OUT_OF_MEMORY",
          }),
        );
      });
      return worker;
    });
    const first = await searchLibrary("", { root, dataDir });
    await first.building;
    expect(starts).toBe(1);
    await expect(readFile(searchFile(dataDir, book.id), "utf8")).rejects.toThrow();
    const after = await searchLibrary("silt", { root, dataDir });
    expect(after.indexing).toEqual({ ready: 0, total: 1, failed: 1 });
  });

  it("keeps using threads after a failure that began after the start", async () => {
    const { root, dataDir } = await setUp();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    let starts = 0;
    setWorkerFactoryForTests(() => {
      starts += 1;
      const worker = new FakeWorker();
      queueMicrotask(() => {
        worker.emit("online");
        worker.emit("exit", 1);
      });
      return worker;
    });
    await (await searchLibrary("", { root, dataDir })).building;
    expect(starts).toBe(1);
    const { extractInThread } = await import("@/lib/server/search/extract-thread");
    await expect(
      extractInThread(path.join(root, "Rivers.epub"), "epub", { size: 1, mtimeMs: 1 }),
    ).rejects.toThrow(/exited with 1/);
    expect(starts).toBe(2);
  });

  it("reads in-process when the thread cannot start", async () => {
    const { root, dataDir, book } = await setUp();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    setWorkerFactoryForTests(() => {
      const worker = new FakeWorker();
      queueMicrotask(() => worker.emit("error", new Error("Cannot find the worker file")));
      return worker;
    });
    await (await searchLibrary("", { root, dataDir })).building;
    const stored = JSON.parse(await readFile(searchFile(dataDir, book.id), "utf8"));
    expect(stored.chapters).toEqual(["Deltas"]);
    const found = await searchLibrary("silt delta", { root, dataDir });
    expect(found.indexing).toEqual({ ready: 1, total: 1, failed: 0 });
  });

  it("rebuilds the error with the stack and code the thread sent", async () => {
    const { root } = await setUp();
    setWorkerFactoryForTests(() => {
      const worker = new FakeWorker();
      queueMicrotask(() => {
        worker.emit("online");
        worker.emit("message", { ok: false, message: "bad pdf", stack: "Error: bad pdf\n    at x", code: "E_BAD" });
      });
      return worker;
    });
    const { extractInThread } = await import("@/lib/server/search/extract-thread");
    const error = await extractInThread(path.join(root, "Rivers.epub"), "epub", { size: 1, mtimeMs: 1 }).catch((e) => e);
    expect(error).toMatchObject({ message: "bad pdf", code: "E_BAD" });
    expect(error.stack).toContain("at x");
  });

  it("stops a thread that takes too long and reports a plain error", async () => {
    vi.useFakeTimers();
    try {
      const worker = new FakeWorker();
      setWorkerFactoryForTests(() => {
        queueMicrotask(() => worker.emit("online"));
        return worker;
      });
      const { extractInThread } = await import("@/lib/server/search/extract-thread");
      const result = extractInThread("/x.epub", "epub", { size: 1, mtimeMs: 1 }).catch((e) => e);
      await vi.advanceTimersByTimeAsync(5 * 60_000 + 1);
      expect((await result).message).toMatch(/took more than 300 s/);
      expect(worker.terminated).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it("ignores a secondary error emitted while a failed worker terminates", async () => {
    const worker = new FakeWorker();
    worker.terminate = async () => {
      worker.terminated += 1;
      worker.emit("error", new Error("secondary error during terminate"));
      return 0;
    };
    setWorkerFactoryForTests(() => {
      queueMicrotask(() => {
        worker.emit("online");
        worker.emit("error", new Error("first error"));
      });
      return worker;
    });
    const { extractInThread } = await import("@/lib/server/search/extract-thread");
    const error = await extractInThread("/x.epub", "epub", { size: 1, mtimeMs: 1 }).catch((e) => e);
    expect(error.message).toBe("first error");
    expect(worker.terminated).toBe(1);
  });
});
