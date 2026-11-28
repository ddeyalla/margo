import { describe, expect, it } from "vitest";
import { matchBook, matchChapter, resolveRoadmap, type DraftRoadmap, type LibraryEntry } from "@/lib/shared/courses";
import { firstObject } from "@/lib/shared/json";
import { recordSitting } from "@/lib/shared/sitting";
import { formatTokens } from "@/lib/shared/usage";
import { parseGlance } from "@/lib/shared/glance";
import { resolveWikiLink } from "@/lib/shared/wikilinks";
import { parseQuizReply } from "@/lib/shared/quiz";
import { cleanStance } from "@/lib/shared/confidence";
import { applyReview, newSchedule } from "@/lib/shared/schedule";
import { dayWork, meetsMinimum } from "@/lib/shared/streak";
import { emptyActivity } from "@/lib/shared/mastery";
import { takeLines } from "@/lib/client/chat";
import type { CardSet } from "@/lib/shared/types";
import type { ChapterQuiz } from "@/lib/shared/quiz";

describe("matchChapter", () => {
  const chapters = ["Chapter 1: Start", "Chapter 10: End", "Chapter 5: Mid"];
  it("never maps a number to another number", () => {
    expect(matchChapter("Chapter 4", chapters)).toBeNull();
    expect(matchChapter("Chapter 1", ["Chapter 10: End", "Chapter 5: Mid"])).toBeNull();
    expect(matchChapter("Chapter 1", chapters)).toBe("Chapter 1: Start");
    expect(matchChapter("Chapter 5", chapters)).toBe("Chapter 5: Mid");
  });
  it("matches non-Latin labels", () => {
    expect(matchChapter("Глава один", ["Глава один: начало"])).toBe("Глава один: начало");
  });
});

describe("matchBook", () => {
  const lib = (id: string, author: string): LibraryEntry => ({ id: id as never, title: "Poems", author, chapters: null });
  it("uses the author to break a tie", () => {
    expect(matchBook({ title: "Poems", author: "Anna Beta" }, [lib("a", "Carl Dee"), lib("b", "Anna Beta")])?.id).toBe("b");
  });
  it("keeps two volumes apart", () => {
    const volumes: LibraryEntry[] = [{ id: "v1" as never, title: "The Series: Volume 1", author: null, chapters: null }];
    expect(matchBook({ title: "The Series: Volume 2", author: null }, volumes)).toBeNull();
  });
});

describe("resolveRoadmap", () => {
  const draft: DraftRoadmap = {
    name: "n", goal: "g", level: "l", weeklyHours: null, timeline: null,
    books: [{ key: "b", libraryId: "x", title: "T", author: null, edition: null }],
    units: [{ title: "u", concepts: [], weeks: null, readings: [{ book: "b", chapters: ["Chapter 1"] }] }],
  };
  it("marks chapters unchecked, not absent, when the book has no chapter list", () => {
    const roadmap = resolveRoadmap(draft, [{ id: "x" as never, title: "T", author: null, chapters: null }]);
    expect(roadmap.units[0].readings[0].chapters[0]).toEqual({ title: "Chapter 1", inBook: false, unchecked: true });
  });
  it("marks a chapter absent when the list is known and has no match", () => {
    const roadmap = resolveRoadmap(draft, [{ id: "x" as never, title: "T", author: null, chapters: ["Other thing"] }]);
    expect(roadmap.units[0].readings[0].chapters[0]).toEqual({ title: "Chapter 1", inBook: false });
  });
});

describe("firstObject", () => {
  it("skips a stray brace before the object", () => {
    expect(firstObject('note {oops. then {"a": 1} end')).toBe('{"a": 1}');
  });
});

describe("recordSitting", () => {
  const q = (chapter: string, verifiedAt?: string): ChapterQuiz => ({
    chapter,
    createdAt: "2026-01-01T00:00:00Z",
    attempts: [],
    questions: [{ id: `${chapter}-0`, kind: "recall", question: "?", answer: "a", anchor: { kind: "epub", cfi: "c" }, quote: "q", ...(verifiedAt ? { verifiedAt } : {}) }],
  });
  it("drops answers to unchecked questions of other chapters", () => {
    const saved = recordSitting([q("One"), q("Two", "x")], { chapter: "Two", kind: "test", answers: [{ questionId: "One-0", correct: true, confidence: null, thinking: null }, { questionId: "Two-0", correct: true, confidence: null, thinking: null }] }, new Date())!;
    expect(saved[1].attempts[0].of).toBe(1);
    expect(saved[0].attempts).toHaveLength(0);
  });
});

describe("small fixes", () => {
  it("formats tokens near a million", () => {
    expect(formatTokens(999_600)).toBe("1M");
    expect(formatTokens(999_400)).toBe("999K");
  });
  it("keeps a leading number in a glance", () => {
    expect(parseGlance("3.14 is pi").gist).toBe("3.14 is pi");
    expect(parseGlance("1. A point").gist).toBe("A point");
  });
  it("resolves a dotted note name", () => {
    expect(resolveWikiLink("Node.js", "a.md", ["notes/Node.js.md"])).toBe("notes/Node.js.md");
    expect(resolveWikiLink("logo.png", "a.md", ["logo.png"])).toBe("logo.png");
  });
  it("keeps a why when the cut would drop it", () => {
    const item = (i: number, kind: string) => ({ question: `Q${i}`, answer: "A", kind, block: 1 });
    const reply = JSON.stringify({ questions: [...Array.from({ length: 10 }, (_, i) => item(i, "recall")), item(10, "why")] });
    const draft = parseQuizReply(reply, 3);
    expect(Array.isArray(draft) && draft.some((d) => d.kind === "why")).toBe(true);
  });
  it("caps a stance by characters before tidying", () => {
    expect(cleanStance(null, `${"a ".repeat(400)}`).thinking!.length).toBeLessThanOrEqual(500);
  });
  it("takeLines keeps the unfinished tail", () => {
    expect(takeLines("a\nb")).toEqual({ lines: ["a"], rest: "b" });
  });
});

describe("ratings per day", () => {
  const at = new Date(2026, 2, 3, 12);
  it("keeps a day's ratings after the history cap drops them", () => {
    let set: CardSet = {
      id: "s", anchor: { kind: "pdf", page: 1, start: 0, end: 1 }, quote: "", chapterTitle: null, fact: "",
      cues: [{ id: "a", question: "Q", answer: "A", createdAt: "", lastRating: null }],
      schedule: newSchedule(at), learningCueId: null, introducedOn: null, createdAt: at.toISOString(),
    };
    for (let i = 0; i < 60; i++) set = applyReview(set, { cueId: "a", rating: "good", reps: set.schedule.reps }, new Date(at.getTime() + i * 1000));
    expect(set.history).toHaveLength(50);
    const work = dayWork(emptyActivity(), [{ cardSets: [set], quizzes: [] }]).get("2026-03-03");
    expect(work?.ratings).toBe(60);
    expect(meetsMinimum(work)).toBe(true);
  });
  it("does not stamp a banked set that was already past new as introduced", () => {
    const set: CardSet = {
      id: "s", anchor: { kind: "pdf", page: 1, start: 0, end: 1 }, quote: "", chapterTitle: null, fact: "",
      cues: [{ id: "a", question: "Q", answer: "A", createdAt: "", lastRating: null }],
      schedule: newSchedule(at), learningCueId: null, introducedOn: null, createdAt: at.toISOString(),
    };
    const rated = applyReview(set, { cueId: "a", rating: "easy", reps: 0 }, at);
    expect(rated.introducedOn).not.toBeNull();
    const banked = { ...rated, introducedOn: null, schedule: { ...rated.schedule, state: "review" as const } };
    expect(applyReview(banked, { cueId: "a", rating: "good", reps: banked.schedule.reps }, new Date(at.getTime() + 86_400_000 * 3)).introducedOn).toBeNull();
  });
});
