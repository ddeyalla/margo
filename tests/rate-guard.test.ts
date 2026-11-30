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
});
