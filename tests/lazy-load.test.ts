import { afterEach, describe, expect, it, vi } from "vitest";
import { createLoader, preloadWhenIdle } from "@/components/ui/lazyLoad";

describe("createLoader", () => {
  it("imports once and shares the promise", async () => {
    const importer = vi.fn(async () => "module");
    const loader = createLoader(importer);
    const [a, b] = await Promise.all([loader.load(), loader.load()]);
    expect([a, b]).toEqual(["module", "module"]);
    expect(importer).toHaveBeenCalledTimes(1);
    await loader.load();
    expect(importer).toHaveBeenCalledTimes(1);
    expect(loader.state().value).toBe("module");
  });

  it("reports a failure, then tries again on the next load", async () => {
    let calls = 0;
    const loader = createLoader(async () => {
      if (++calls === 1) throw new Error("offline");
      return "module";
    });
    await expect(loader.load()).rejects.toThrow("offline");
    expect(loader.state().failed).toBe(true);
    expect(loader.state().value).toBeNull();
    await expect(loader.load()).resolves.toBe("module");
    expect(loader.state().failed).toBe(false);
  });

  it("fails the load, and does not throw, when the importer throws at once", async () => {
    const loader = createLoader<string>(() => {
      throw new Error("sync");
    });
    await expect(loader.load()).rejects.toThrow("sync");
    expect(loader.state().failed).toBe(true);
    expect(() => loader.preload()).not.toThrow();
  });

  it("preload never rejects", async () => {
    const loader = createLoader(async () => {
      throw new Error("offline");
    });
    expect(() => loader.preload()).not.toThrow();
    await new Promise((r) => setTimeout(r, 0));
    expect(loader.state().failed).toBe(true);
  });

  it("tells listeners about each change and gives a new state object", async () => {
    const loader = createLoader(async () => 1);
    const seen: unknown[] = [];
    const stop = loader.subscribe(() => seen.push(loader.state()));
    const before = loader.state();
    await loader.load();
    stop();
    expect(seen).toHaveLength(1);
    expect(loader.state()).not.toBe(before);
  });
});

describe("createLoader after a failure", () => {
  it("shows waiting, not the old failure, as soon as a new try starts", async () => {
    let calls = 0;
    let finish!: (value: string) => void;
    const loader = createLoader(async () => {
      if (++calls === 1) throw new Error("offline");
      return new Promise<string>((resolve) => (finish = resolve));
    });
    await expect(loader.load()).rejects.toThrow("offline");
    expect(loader.state().failed).toBe(true);
    const retry = loader.load();
    expect(loader.state().failed).toBe(false);
    finish("module");
    await expect(retry).resolves.toBe("module");
  });
});

describe("createLoader subscribers", () => {
  it("tells a subscriber when a good load follows a failed one", async () => {
    const importer = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce("code");
    const loader = createLoader(importer);
    const seen: Array<string | null> = [];
    loader.subscribe(() => seen.push(loader.state().value));
    await expect(loader.load()).rejects.toThrow("offline");
    expect(loader.state()).toMatchObject({ value: null, failed: true });
    await expect(loader.load()).resolves.toBe("code");
    expect(loader.state()).toMatchObject({ value: "code", failed: false });
    /* Failed, then waiting for the new try, then loaded. */
    expect(seen).toEqual([null, null, "code"]);
  });
});

describe("preloadWhenIdle", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("starts every loader asked for from one idle callback, and none after a cancel", () => {
    vi.useFakeTimers();
    const idle = vi.fn();
    vi.stubGlobal("window", { setTimeout, clearTimeout, requestIdleCallback: (callback: () => void) => (idle(), setTimeout(callback, 0)), cancelIdleCallback: clearTimeout });
    const [a, b, c] = [1, 2, 3].map((n) => ({ importer: vi.fn(async () => n) })).map((m) => ({ ...m, loader: createLoader(m.importer) }));
    preloadWhenIdle(a.loader);
    preloadWhenIdle(b.loader, a.loader);
    const cancel = preloadWhenIdle(c.loader);
    cancel();
    vi.advanceTimersByTime(10);
    expect(idle).toHaveBeenCalledTimes(1);
    expect([a, b, c].map((m) => m.importer.mock.calls.length)).toEqual([1, 1, 0]);
  });

  it("ignores a cancel from before the idle callback ran", () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { setTimeout, clearTimeout, requestIdleCallback: (callback: () => void) => setTimeout(callback, 0), cancelIdleCallback: clearTimeout });
    const preload = vi.fn();
    const loader = { ...createLoader(async () => 1), preload };
    const oldCancel = preloadWhenIdle(loader);
    vi.advanceTimersByTime(10);
    expect(preload).toHaveBeenCalledTimes(1);
    /* A newer caller asks for the same loader after the callback ran. The old cancel must not remove it, or cancel its idle callback. */
    preloadWhenIdle(loader);
    oldCancel();
    vi.advanceTimersByTime(10);
    expect(preload).toHaveBeenCalledTimes(2);
  });
});
