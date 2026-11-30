import { describe, expect, it, vi } from "vitest";
import { createLoadStore } from "@/components/chat/loadStore";

describe("load store", () => {
  it("tells subscribers when a good load follows a failed one", async () => {
    const importer = vi.fn<() => Promise<string>>().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce("code");
    const store = createLoadStore(importer);
    const seen: Array<string | null> = [];
    store.subscribe(() => seen.push(store.getState().value));

    expect(await store.load()).toBeNull();
    expect(store.getState()).toEqual({ value: null, failed: true });

    expect(await store.load()).toBe("code");
    expect(store.getState()).toEqual({ value: "code", failed: false });
    expect(seen).toEqual([null, "code"]);
    expect(importer).toHaveBeenCalledTimes(2);
  });

  it("imports once, and does not tell an unsubscribed listener", async () => {
    const importer = vi.fn(() => Promise.resolve("code"));
    const store = createLoadStore(importer);
    const listener = vi.fn();
    store.subscribe(listener)();
    await Promise.all([store.load(), store.load()]);
    await store.load();
    expect(importer).toHaveBeenCalledTimes(1);
    expect(listener).not.toHaveBeenCalled();
  });
});
