// @vitest-environment jsdom
import { createElement as h, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReviewSheet } from "@/components/cards/ReviewSheet";
import type { CardsApi } from "@/components/cards/useCards";
import { addCards } from "@/lib/shared/cards";
import type { BookId, CardSet } from "@/lib/shared/types";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* Every rating counts as one signal, so the summary at the end shows how many ratings the sheet kept. */
vi.mock("@/lib/shared/confidence", async (importOriginal) => ({ ...(await importOriginal<typeof import("@/lib/shared/confidence")>()), signalOf: () => "held" }));

/* jsdom has no showModal. This stand-in opens the dialog. */
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.setAttribute("open", "");
};

const [set] = addCards([], { anchor: { kind: "pdf", page: 1, start: 0, end: 9 }, quote: "q", chapterTitle: "c", fact: "f", cards: [{ question: "Q?", answer: "A" }] }, new Date(), () => "id1").sets;

let root: Root | null = null;
afterEach(() => {
  act(() => root?.unmount());
  root = null;
});

const key = (value: string) => act(async () => void window.dispatchEvent(new KeyboardEvent("keydown", { key: value, bubbles: true })));

describe("the review sheet when a rating is not saved", () => {
  it("does not count a rating that was not saved, lets the same card be rated again, and counts it once", async () => {
    const results = [false, true];
    const change = vi.fn(async () => results.shift()!);
    const render = (sets: CardSet[]) => {
      const cards = { sets, load: { newPerDay: 10, reviewsPerDay: 100 }, change } as unknown as CardsApi;
      return act(async () => root!.render(h(ReviewSheet, { bookId: "b1" as BookId, cards, provider: null, onClose() {}, onJump() {} })));
    };
    const host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    await render([set]);

    /* Show the answer, then rate it "good". The save fails. */
    await key(" ");
    await key("3");
    expect(change).toHaveBeenCalledTimes(1);
    expect(host.textContent).not.toContain("1 reviewed");

    /* The sets did not change, as after a rollback in the real hook (tests/use-cards-rating.test.ts). The card is still on screen, so the second try is let through, and it counts once. */
    await key(" ");
    await key("3");
    expect(change).toHaveBeenCalledTimes(2);
    expect(host.textContent).toContain("1 reviewed");

    /* No card is left. The summary holds one rating, not two. */
    await render([]);
    expect(host.textContent).toContain("1 held");
    host.remove();
  });
});
