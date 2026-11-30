import { describe, expect, it, vi } from "vitest";
import { createLoader } from "@/components/ui/lazyLoad";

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
