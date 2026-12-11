import { describe, expect, it } from "vitest";
import { createRateGuard } from "@/components/cards/rateGuard";

describe("rate guard", () => {
  it("lets a card be rated once at its count of reviews", () => {
    const guard = createRateGuard();
    expect(guard.claim("a", 0)).toBe(true);
    expect(guard.claim("a", 0)).toBe(false);
    expect(guard.claim("a", 1)).toBe(true);
    expect(guard.claim("b", 0)).toBe(true);
  });

  it("lets the card be rated again after a reset, such as a failed save", () => {
    const guard = createRateGuard();
    guard.claim("a", 0);
    guard.reset();
    expect(guard.claim("a", 0)).toBe(true);
  });

  it("lets one card be rated again after a release, and leaves the others", () => {
    const guard = createRateGuard();
    guard.claim("a", 0);
    guard.claim("b", 0);
    guard.release("a", 0);
    expect(guard.claim("a", 0)).toBe(true);
    expect(guard.claim("b", 0)).toBe(false);
  });

  it("keeps claims for cards still at the same count during prune, and drops cards that moved on", () => {
    const guard = createRateGuard();
    guard.claim("a", 0);
    guard.claim("b", 0);
    guard.prune([
      { id: "a", schedule: { reps: 0 } },
      { id: "b", schedule: { reps: 1 } },
      { id: "c", schedule: { reps: 0 } },
    ]);
    /* Card "a" did not advance yet: its claim stays protected. */
    expect(guard.claim("a", 0)).toBe(false);
    /* Card "b" moved to reps 1, so the old claim at 0 was pruned. */
    expect(guard.claim("b", 0)).toBe(true);
  });
});
