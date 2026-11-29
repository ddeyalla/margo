import { describe, expect, it } from "vitest";
import { matchBook, matchChapter, type LibraryEntry } from "@/lib/shared/courses";
import { firstObject } from "@/lib/shared/json";
import { dayWork } from "@/lib/shared/streak";
import { applyReview, newSchedule } from "@/lib/shared/schedule";
import type { CardSet } from "@/lib/shared/types";

const entry = (title: string): LibraryEntry => ({ id: "x" as never, title, author: null, chapters: null });

describe("matchBook edition numbers", () => {
  it("matches a planned title with an edition to a library title without one", () => {
    expect(matchBook({ title: "Deep Learning (2nd Edition)", author: null }, [entry("Deep Learning")])?.id).toBe("x");
  });
  it("matches a planned title without an edition to a library title with one", () => {
    expect(matchBook({ title: "Deep Learning", author: null }, [entry("Deep Learning (2nd Edition)")])?.id).toBe("x");
  });
  it("keeps two volumes apart", () => {
    expect(matchBook({ title: "The Series: Volume 2", author: null }, [entry("The Series: Volume 1")])).toBeNull();
  });
});

describe("firstObject broken outer objects", () => {
  it("returns null for a truncated outer object", () => {
    expect(firstObject('{"questions":[{"a":1},{"b":2}')).toBeNull();
  });
  it("returns the outer object when it has a trailing comma", () => {
    expect(firstObject('{"questions":[{"a":1},]}')).toBe('{"questions":[{"a":1},]}');
  });
  it("parses an object after a stray brace", () => {
    expect(firstObject('see {this} then {"a": 1}')).toBe('{"a": 1}');
  });
});

describe("matchChapter with a part number", () => {
  it("matches Part 2, Chapter 5 to Chapter 5", () => {
    expect(matchChapter("Part 2, Chapter 5", ["Chapter 4", "Chapter 5"])).toBe("Chapter 5");
  });
  it("still keeps chapter numbers apart", () => {
    expect(matchChapter("Part 2, Chapter 5", ["Chapter 4: Other things here"])).toBeNull();
  });
});

describe("ratings of an old card set", () => {
  it("counts the history when the set has no ratingDays", () => {
    const at = new Date(2026, 2, 3, 12);
    let set: CardSet = {
      id: "s", anchor: { kind: "pdf", page: 1, start: 0, end: 1 }, quote: "", chapterTitle: null, fact: "",
      cues: [{ id: "a", question: "Q", answer: "A", createdAt: "", lastRating: null }],
      schedule: newSchedule(at), learningCueId: null, introducedOn: null, createdAt: at.toISOString(),
    };
    for (let i = 0; i < 7; i++) set = applyReview(set, { cueId: "a", rating: "good", reps: set.schedule.reps }, new Date(at.getTime() + i * 1000));
    const old = { ...set } as Partial<CardSet>;
    delete old.ratingDays;
    const work = dayWork({ days: {} } as never, [{ cardSets: [old as CardSet], quizzes: [] }]).get("2026-03-03");
    expect(work?.ratings).toBe(7);
  });
});
