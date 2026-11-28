import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/* The warm glance worker: it stops after IDLE_MS with no glance, never while a job runs, and starts again on demand. */

interface FakeChild extends EventEmitter {
  stdin: PassThrough;
  stdout: PassThrough;
  stderr: PassThrough;
  kill: ReturnType<typeof vi.fn>;
}

const children: FakeChild[] = [];

vi.mock("node:child_process", () => ({
  spawn: () => {
    const child = new EventEmitter() as FakeChild;
    child.stdin = new PassThrough();
    child.stdout = new PassThrough();
    child.stderr = new PassThrough();
    child.kill = vi.fn();
    child.stdin.on("end", () => queueMicrotask(() => child.emit("exit")));
    children.push(child);
    return child;
  },
}));
vi.mock("@/lib/server/config", () => ({ getConfig: () => ({ dataDir: "/nonexistent-margo-test" }) }));
vi.mock("@/lib/server/tutor/api", () => ({ apiKey: () => null }));
vi.mock("@/lib/server/tutor/process", async (importOriginal) => ({ ...(await importOriginal<object>()), childEnv: () => ({}), scratchDir: async () => "/tmp" }));

const answer = (child: FakeChild, text: string) => {
  child.stdout.write(`${JSON.stringify({ type: "stream_event", event: { type: "content_block_delta", delta: { type: "text_delta", text } } })}\n`);
  child.stdout.write(`${JSON.stringify({ type: "result", subtype: "success", is_error: false })}\n`);
};

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
  await vi.advanceTimersByTimeAsync(0);
};

describe("glance worker idle stop", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    children.length = 0;
    delete (globalThis as { __margoGlance?: unknown }).__margoGlance;
    vi.resetModules();
  });
  afterEach(() => vi.useRealTimers());

  it("stops the worker after IDLE_MS with no glance, and starts a new one on the next warm-up", async () => {
    const { warmGlance, IDLE_MS } = await import("@/lib/server/glance");
    await warmGlance();
    await flush();
    expect(children).toHaveLength(1);
    answer(children[0], "ready");
    await flush();
    await vi.advanceTimersByTimeAsync(IDLE_MS - 1000);
    expect(children[0].stdin.writableEnded).toBe(false);
    await vi.advanceTimersByTimeAsync(2000);
    expect(children[0].stdin.writableEnded).toBe(true);
    await warmGlance();
    await flush();
    expect(children).toHaveLength(2);
  });

  it("never stops a worker that holds a job", async () => {
    const { warmGlance, IDLE_MS } = await import("@/lib/server/glance");
    await warmGlance();
    await flush();
    /* The warm-up message is never answered, so the job stays current. */
    await vi.advanceTimersByTimeAsync(IDLE_MS * 3);
    expect(children[0].stdin.writableEnded).toBe(false);
  });

  it("kills a worker that does not exit after its input ends", async () => {
    const { warmGlance, IDLE_MS } = await import("@/lib/server/glance");
    await warmGlance();
    await flush();
    children[0].stdin.removeAllListeners("end");
    answer(children[0], "ready");
    await flush();
    await vi.advanceTimersByTimeAsync(IDLE_MS + 100);
    expect(children[0].kill).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(4000);
    expect(children[0].kill).toHaveBeenCalled();
  });
});
