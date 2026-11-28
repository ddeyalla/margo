import { describe, expect, it } from "vitest";
import { handOver } from "@/components/book/useTutorPanel";

describe("handOver", () => {
  it("gives the room of each stray pane to the target", () => {
    expect(handOver([0, 60, 0, 40], [3], 1)).toEqual([0, 100, 0, 0]);
  });
  it("keeps the room of a pane that is the target", () => {
    expect(handOver([0, 0, 100, 0], [2], 2)).toEqual([0, 0, 100, 0]);
  });
  it("does not change the input", () => {
    const sizes = [10, 50, 0, 40];
    handOver(sizes, [0, 3], 1);
    expect(sizes).toEqual([10, 50, 0, 40]);
  });
});
