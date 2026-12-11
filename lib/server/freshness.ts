import { createHash } from "node:crypto";
import path from "node:path";
import { lastRecord, recordSignal } from "@/lib/shared/confidence";
import { newSchedule } from "@/lib/shared/queue";
import { normalizePublishedAt } from "@/lib/shared/resource-validator";
import type { BookId, CardSet } from "@/lib/shared/types";
import { getConfig } from "./config";
import { recentLibrary } from "./library";
import { readResourcePayload } from "./resources";
import { readBookState, readJson, updateBookState, updateJson } from "./store";

export interface StaleCardUpdate {
  id: string;
  bookId: BookId;
  cardSetId: string;
  cueId: string;
  question: string;
  oldAnswer: string;
  oldYear: string;
  newClaim: string;
  newSourceTitle: string;
  newSourceId: BookId;
  newSourceUrl: string | null;
  newPublishedAt: string;
}

interface FreshnessResolvedFile {
  resolvedIds: string[];
}

const emptyResolved = (): FreshnessResolvedFile => ({ resolvedIds: [] });

const resolvedFilePath = (dataDir: string) =>
  path.join(/*turbopackIgnore: true*/ dataDir, "freshness-resolved.json");

const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "about", "what", "why", "how",
  "when", "where", "which", "does", "have", "been", "were", "will", "would", "could", "should",
  "they", "them", "their", "your", "more", "than", "then", "also", "only", "over", "under",
  "used", "uses", "using", "make", "makes", "unit", "core", "concept", "course", "source",
]);

const keywords = (text: string): Set<string> =>
  new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .filter((tok) => tok.length >= 4 && !STOPWORDS.has(tok)),
  );

const overlapCount = (a: ReadonlySet<string>, b: ReadonlySet<string>): number => {
  let hits = 0;
  for (const token of a) if (b.has(token)) hits += 1;
  return hits;
};

const isHeldSet = (set: CardSet): boolean => {
  if (set.schedule.state === "review" && set.schedule.reps >= 1) return true;
  return set.cues.some((cue) => {
    const last = lastRecord(set, cue.id);
    if (!last) return false;
    const sig = recordSignal(last);
    return sig === "held" || (sig === null && last.rating !== "again");
  });
};

const updateIdFor = (bookId: BookId, cueId: string, newSourceId: BookId): string =>
  createHash("sha1").update(`${bookId}:${cueId}:${newSourceId}`).digest("hex").slice(0, 16);

const isoDateOf = (value: string | null | undefined): string | null => {
  if (!value) return null;
  return normalizePublishedAt(value);
};

/**
 * Detects `held` cards whose factual claim may be superseded by a newer Snapshot
 * (`publishedAt` strictly newer than the card's creation/source date) covering the same concept.
 * Returns up to `limit` pending 20-second "What Changed?" refutation updates for Today.
 */
export const detectStaleCards = async ({
  dataDir = getConfig().dataDir,
  booksDir = getConfig().booksDir,
  limit = 3,
}: {
  dataDir?: string;
  booksDir?: string | null;
  limit?: number;
} = {}): Promise<StaleCardUpdate[]> => {
  const [{ books }, resolved] = await Promise.all([
    recentLibrary(booksDir, dataDir).catch(() => ({ books: [] })),
    readJson<FreshnessResolvedFile>(resolvedFilePath(dataDir)).catch(() => null),
  ]);
  const resolvedSet = new Set(resolved?.resolvedIds ?? []);

  // Load newer Markdown Snapshots (excluding compiled Units themselves).
  const snapshots: {
    id: BookId;
    title: string;
    publishedAt: string;
    url: string | null;
    sentences: { text: string; tokens: Set<string> }[];
  }[] = [];

  for (const book of books) {
    if (book.format !== "md" || !book.relPath.startsWith("resources/")) continue;
    const absPath = path.join(/*turbopackIgnore: true*/ dataDir, book.relPath);
    const payload = await readResourcePayload(book.id, absPath, dataDir).catch(() => null);
    if (!payload) continue;
    if (payload.parsed.meta.kind === "unit") continue;
    const publishedAt = isoDateOf(payload.parsed.meta.publishedAt);
    if (!publishedAt) continue;

    const sentences = payload.parsed.blocks
      .filter((b) => b.kind === "paragraph" || b.kind === "blockquote")
      .flatMap((b) => b.text.split(/(?<=[.!?])\s+/))
      .map((s) => s.trim())
      .filter((s) => s.length >= 30 && s.length <= 280)
      .map((text) => ({ text, tokens: keywords(text) }));

    if (!sentences.length) continue;
    snapshots.push({
      id: book.id,
      title: payload.parsed.meta.title ?? book.fileTitle,
      publishedAt,
      url: payload.parsed.meta.canonicalUrl,
      sentences,
    });
  }

  if (!snapshots.length) return [];

  // Sort newest snapshots first so the latest evidence wins.
  snapshots.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  const updates: StaleCardUpdate[] = [];
  for (const book of books) {
    if (updates.length >= limit) break;
    const state = await readBookState(book.id, dataDir).catch(() => null);
    if (!state?.cardSets.length) continue;

    for (const set of state.cardSets) {
      if (updates.length >= limit) break;
      if (!isHeldSet(set) || !set.cues.length) continue;
      const cue = set.cues[0];
      const cardDate = isoDateOf(cue.createdAt) ?? isoDateOf(set.createdAt);
      if (!cardDate) continue;

      const cardTokens = keywords(`${cue.question} ${cue.answer} ${set.quote}`);
      if (cardTokens.size < 2) continue;

      for (const snap of snapshots) {
        if (snap.id === book.id) continue;
        // Strictly newer Snapshot (at least a newer date, and different text)
        if (snap.publishedAt <= cardDate) continue;

        const id = updateIdFor(book.id, cue.id, snap.id);
        if (resolvedSet.has(id)) continue;

        const bestSentence = snap.sentences
          .map((s) => ({ s, hits: overlapCount(cardTokens, s.tokens) }))
          .filter((item) => item.hits >= 2 && item.s.text.toLowerCase() !== cue.answer.trim().toLowerCase())
          .sort((a, b) => b.hits - a.hits)[0];

        if (!bestSentence) continue;

        updates.push({
          id,
          bookId: book.id,
          cardSetId: set.id,
          cueId: cue.id,
          question: cue.question,
          oldAnswer: cue.answer,
          oldYear: cardDate.slice(0, 4),
          newClaim: bestSentence.s.text,
          newSourceTitle: snap.title,
          newSourceId: snap.id,
          newSourceUrl: snap.url,
          newPublishedAt: snap.publishedAt,
        });
        break;
      }
    }
  }

  return updates;
};

/**
 * Resolves a "What Changed?" refutation item:
 * - `"update"`: replaces the stale card's answer with the updated verified claim and resets its FSRS schedule.
 * - `"dismiss"`: marks the refutation dismissed so it does not reappear.
 */
export const resolveStaleCard = async (
  input: {
    id: string;
    bookId: BookId;
    cardSetId: string;
    cueId: string;
    action: "update" | "dismiss";
    newClaim?: string;
  },
  options: { dataDir?: string; now?: Date } = {},
): Promise<{ ok: boolean }> => {
  const dataDir = options.dataDir ?? getConfig().dataDir;
  const now = options.now ?? new Date();

  if (input.action === "update" && input.newClaim?.trim()) {
    const updatedAnswer = input.newClaim.trim().slice(0, 1200);
    await updateBookState(
      input.bookId,
      (state) => ({
        ...state,
        cardSets: state.cardSets.map((set) => {
          if (set.id !== input.cardSetId) return set;
          return {
            ...set,
            fact: updatedAnswer,
            quote: updatedAnswer,
            schedule: newSchedule(now),
            cues: set.cues.map((cue) =>
              cue.id === input.cueId
                ? { ...cue, answer: updatedAnswer, verifiedAt: now.toISOString(), lastRating: null }
                : cue,
            ),
          };
        }),
      }),
      dataDir,
    );
  }

  await updateJson(resolvedFilePath(dataDir), emptyResolved, (current) => ({
    resolvedIds: current.resolvedIds.includes(input.id)
      ? current.resolvedIds
      : [...current.resolvedIds.slice(-199), input.id],
  }));

  return { ok: true };
};
