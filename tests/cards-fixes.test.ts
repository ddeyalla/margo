import { describe, expect, it } from "vitest";
import { cardRequest } from "@/lib/server/cards/generate";
import { addCards, type NewCards } from "@/lib/shared/cards";
import type { CardSet } from "@/lib/shared/types";
import { savedParts } from "@/components/library/MissingBooks";

const now = new Date("2026-03-10T09:00:00Z");
let n = 0;
const newId = () => `id${++n}`;

const passage = (overrides: Partial<NewCards> = {}): NewCards => ({
  anchor: { kind: "pdf", page: 4, start: 10, end: 60 },
  quote: "The quote.",
  chapterTitle: "Chapter",
  fact: "A fact.",
  before: "Text before.",
  after: "Text after.",
  cards: [{ question: "Q one?", answer: "A one." }],
  ...overrides,
});

const label = { title: "Book", author: null };

describe("card context", () => {
  it("keeps the text around the passage with the new set", () => {
    const { sets } = addCards([], passage(), now, newId);
    expect(sets[0]).toMatchObject({ before: "Text before.", after: "Text after." });
  });

  it("adds context to an older set that has none, and keeps context it has", () => {
    const old = addCards([], passage({ before: undefined, after: undefined }), now, newId).sets;
    expect(old[0].before).toBeUndefined();
    const next = addCards(old, passage({ cards: [{ question: "Q two?", answer: "A two." }] }), now, newId).sets;
    expect(next[0]).toMatchObject({ before: "Text before.", after: "Text after." });
    const again = addCards(next, passage({ before: "Other.", cards: [{ question: "Q three?", answer: "A." }] }), now, newId).sets;
    expect(again[0].before).toBe("Text before.");
  });

  it("uses the stored context when a remake sends none", () => {
    const set: CardSet = addCards([], passage(), now, newId).sets[0];
    const request = cardRequest(label, { quote: "The quote.", before: "", after: "", chapterTitle: null }, set);
    expect(request).toContain("<before>\nText before.\n</before>");
    expect(request).toContain("<after>\nText after.\n</after>");
  });

  it("says the passage is a whole section only when no context exists", () => {
    const request = cardRequest(label, { quote: "Q", before: "", after: "", chapterTitle: null }, null);
    expect(request).toContain("(start of the section)");
  });
});

describe("saved parts", () => {
  it("counts quizzes so Forget names them", () => {
    expect(savedParts({ highlights: 0, notes: 0, cardSets: 0, quizzes: 2, threads: 0, hasPosition: false })).toEqual(["2 quizzes"]);
    expect(savedParts({ highlights: 0, notes: 0, cardSets: 0, quizzes: 1, threads: 0, hasPosition: false })).toEqual(["1 quiz"]);
  });
});
