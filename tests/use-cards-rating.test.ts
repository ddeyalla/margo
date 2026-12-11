// @vitest-environment jsdom
import { createElement as h, act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCards, type CardsApi } from "@/components/cards/useCards";
import { addCards } from "@/lib/shared/cards";
import { changeCardsWith } from "@/lib/shared/cardChange";
import { applyReview } from "@/lib/shared/schedule";
import type { BookId, CardSet } from "@/lib/shared/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const now = new Date("2026-03-10T09:00:00Z");
const [set] = addCards([], { anchor: { kind: "pdf", page: 1, start: 0, end: 9 }, quote: "q", chapterTitle: "c", fact: "f", cards: [{ question: "Q?", answer: "A" }] }, now, () => "id1").sets;
const review = (reps: number) => ({ op: "review", setId: set.id, cueId: set.cues[0].id, rating: "good", reps }) as const;

const roots: ReturnType<typeof createRoot>[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  vi.unstubAllGlobals();
});

/** Mounts the hook and gives back its latest value. */
const mountCards = async () => {
  const box: { api: CardsApi | null } = { api: null };
  const Probe = () => {
    box.api = useCards("b1" as BookId, [set] as CardSet[], { new: 10, review: 100 } as never);
    return null;
  };
  const root = createRoot(document.createElement("div"));
  roots.push(root);
  await act(async () => root.render(h(Probe)));
  return () => box.api!;
};

describe("rating a card", () => {
  it("waits for the scheduler at the first rating, then shows at once for the next", async () => {
    /* The server never answers, so only the shown state is read. */
    vi.stubGlobal("fetch", () => new Promise(() => {}));
    const cards = await mountCards();
    /* The first rating waits for the code to load. */
    act(() => void cards().change(review(0)));
    expect(cards().sets[0].schedule.reps).toBe(0);
    await vi.waitFor(() => expect(cards().sets[0].schedule.reps).toBe(1));
    /* The code is in now: the next rating shows in the same act, with no wait. */
    act(() => void cards().change(review(1)));
    expect(cards().sets[0].schedule.reps).toBe(2);
  });

  it("says a change failed when the save and the reload both fail, and that it worked when the save is answered", async () => {
    const cards = await mountCards();
    const change = { op: "delete-set", setId: set.id } as const;
    vi.stubGlobal("fetch", () => Promise.reject(new Error("offline")));
    let saved: boolean | undefined;
    await act(async () => void (saved = await cards().change(change)));
    expect(saved).toBe(false);
    expect(cards().notice).toEqual({ kind: "error", text: "offline" });
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ cardSets: [] }), { status: 200 }));
    await act(async () => void (saved = await cards().change(change)));
    expect(saved).toBe(true);
    expect(cards().sets).toEqual([]);
  });

  it("puts a rating back when its save fails, so a second try rates the same card once", async () => {
    const cards = await mountCards();
    const bodies: { reps: number }[] = [];
    const rated = changeCardsWith([set] as CardSet[], review(0), now, applyReview);
    let offline = true;
    vi.stubGlobal("fetch", async (_url: string, init?: RequestInit) => {
      if (init?.method === "PATCH") bodies.push(JSON.parse(String(init.body)));
      /* The save fails, and the reload of the cards fails too. */
      if (offline) throw new Error("offline");
      return new Response(JSON.stringify({ cardSets: rated }), { status: 200 });
    });
    let saved: boolean | undefined;
    await act(async () => void (saved = await cards().change(review(0))));
    expect(saved).toBe(false);
    expect(cards().notice).toEqual({ kind: "error", text: "offline" });
    /* Back at the count it had: the card is not rated, and rating it again starts from there. */
    expect(cards().sets[0].schedule.reps).toBe(0);
    offline = false;
    await act(async () => void (saved = await cards().change(review(cards().sets[0].schedule.reps))));
    expect(saved).toBe(true);
    expect(bodies.map((body) => body.reps)).toEqual([0, 0]);
    expect(cards().sets[0].schedule.reps).toBe(1);
  });

  it("counts a rating the server ignored as not saved, and shows the server's card", async () => {
    const cards = await mountCards();
    /* The server answers 200 with the card as it was: it dropped the rating. */
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ cardSets: [set] }), { status: 200 }));
    let saved: boolean | undefined;
    await act(async () => void (saved = await cards().change(review(0))));
    expect(saved).toBe(false);
    expect(cards().notice?.kind).toBe("error");
    expect(cards().sets[0].schedule.reps).toBe(0);
  });

  it("counts a rating as not saved when the server reports applied: false, even if another tab bumped reps by 1", async () => {
    const cards = await mountCards();
    const ratedByOtherTab = changeCardsWith([set] as CardSet[], review(0), now, applyReview);
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ cardSets: ratedByOtherTab, applied: false }), { status: 200 }));
    let saved: boolean | undefined;
    await act(async () => void (saved = await cards().change(review(0))));
    expect(saved).toBe(false);
    expect(cards().notice?.kind).toBe("error");
    expect(cards().sets[0].schedule.reps).toBe(1);
  });

  it("takes the card from the reload when the reload worked, not the card from before the rating", async () => {
    const cards = await mountCards();
    const served = { ...set, cues: set.cues.map((cue) => ({ ...cue, question: "Edited on the server?" })) } as CardSet;
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (init?.method === "PATCH" && JSON.parse(String(init.body)).op === "edit-cue") return new Promise(() => {});
      if (init?.method === "PATCH") throw new Error("offline");
      return new Response(JSON.stringify({ cardSets: [served] }), { status: 200 });
    });
    let saved: boolean | undefined;
    /* A second change is queued behind the rating, so the reload answer is not applied as a whole: only the rollback decides. */
    await act(async () => {
      const rated = cards().change(review(0));
      void cards().change({ op: "edit-cue", setId: set.id, cueId: set.cues[0].id, question: "Local edit?", answer: "A" });
      saved = await rated;
    });
    expect(saved).toBe(false);
    expect(cards().sets[0].schedule.reps).toBe(0);
    expect(cards().sets[0].cues[0].question).toBe("Edited on the server?");
  });
});
