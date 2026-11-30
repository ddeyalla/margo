// @vitest-environment jsdom
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCards, type CardsApi } from "@/components/cards/useCards";
import { addCards } from "@/lib/shared/cards";
import type { BookId, CardSet } from "@/lib/shared/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const now = new Date("2026-03-10T09:00:00Z");
const [set] = addCards([], { anchor: { kind: "pdf", page: 1, start: 0, end: 9 }, quote: "q", chapterTitle: "c", fact: "f", cards: [{ question: "Q?", answer: "A" }] }, now, () => "id1").sets;

let container: HTMLDivElement | null = null;
afterEach(() => {
  container?.remove();
  vi.unstubAllGlobals();
});

describe("rating a card", () => {
  it("shows at once when the scheduler is loaded, and again for the next rating", async () => {
    /* The server never answers, so only the shown state is read. */
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    let api!: CardsApi;
    const Probe = () => {
      api = useCards("b1" as BookId, [set] as CardSet[], { new: 10, review: 100 } as never);
      return null;
    };
    container = document.createElement("div");
    await act(async () => createRoot(container!).render(h(Probe)));
    const review = (reps: number) => ({ op: "review", setId: set.id, cueId: set.cues[0].id, rating: "good", reps }) as const;
    /* The first rating waits for the code to load. */
    await act(async () => void api.change(review(0)));
    await act(async () => void (await new Promise((r) => setTimeout(r, 20))));
    expect(api.sets[0].schedule.reps).toBe(1);
    /* The code is in now: the next rating shows in the same act, with no wait. */
    act(() => void api.change(review(1)));
    expect(api.sets[0].schedule.reps).toBe(2);
  });

  it("says a change failed when the save and the reload both fail, and that it worked when the save is answered", async () => {
    let api!: CardsApi;
    const Probe = () => {
      api = useCards("b1" as BookId, [set] as CardSet[], { new: 10, review: 100 } as never);
      return null;
    };
    container = document.createElement("div");
    await act(async () => createRoot(container!).render(h(Probe)));
    const change = { op: "delete-set", setId: set.id } as const;
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    let saved: boolean | undefined;
    await act(async () => void (saved = await api.change(change)));
    expect(saved).toBe(false);
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ cardSets: [] }), { status: 200 }));
    await act(async () => void (saved = await api.change(change)));
    expect(saved).toBe(true);
  });
});
