"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createLoader, preloadWhenIdle } from "@/components/ui/lazyLoad";
import { changeCardsWith } from "@/lib/shared/cardChange";
import type { CardChange } from "@/lib/shared/cards";
import { patchSettings } from "@/lib/client/api";
import type { BookId, CardSet, DailyLoad, ProviderId, SelectionContext } from "@/lib/shared/types";

/* The FSRS code rates a card. Only a rating needs it, so it loads on idle and not with the page. */
const loadSchedule = createLoader(() => import("@/lib/shared/schedule"));

/** A passage the tutor is writing cards for. */
export interface CardJob {
  id: string;
  quote: string;
}

/** How long a notice that cards were or weren't added stays; errors stay until dismissed. */
const NOTICE_MS = 4000;

const METHOD: Record<CardChange["op"], "PATCH" | "DELETE"> = {
  "edit-cue": "PATCH",
  review: "PATCH",
  "delete-cue": "DELETE",
  "delete-set": "DELETE",
};

const readSets = async (response: Response): Promise<{ cardSets: CardSet[]; added?: number; reason?: string | null; applied?: boolean }> => {
  const body = (await response.json().catch(() => null)) as { cardSets?: CardSet[]; error?: string; added?: number; reason?: string | null; applied?: boolean } | null;
  if (!response.ok || !body?.cardSets) throw new Error(body?.error ?? `Saving cards failed with ${response.status}.`);
  return { cardSets: body.cardSets, added: body.added, reason: body.reason, applied: body.applied };
};

/** The cards the server holds, or null when it can't be reached. */
const fetchSets = async (bookId: BookId): Promise<CardSet[] | null> => {
  try {
    const response = await fetch(`/api/books/${bookId}/state`, { cache: "no-store" });
    return response.ok ? ((await response.json()) as { cardSets: CardSet[] }).cardSets : null;
  } catch {
    return null;
  }
};

/**
 * The book's card sets, and the daily limit on how many are shown. Making cards waits on the tutor, so each passage shows
 * as a job until its answer comes back. Edits and reviews show at once, then
 * the server's answer replaces them; changes go out one at a time, in order.
 */
export function useCards(bookId: BookId, initial: CardSet[], initialLoad: DailyLoad) {
  const [sets, setSets] = useState(initial);
  const [load, setLoadState] = useState(initialLoad);
  const [jobs, setJobs] = useState<CardJob[]>([]);
  const [notice, setNotice] = useState<{ kind: "added" | "none" | "error"; text: string } | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());
  /* Changes sent but not yet answered. The server's answer only replaces what's shown once none are left, so a later change never flickers back. */
  const pending = useRef(0);

  useEffect(() => preloadWhenIdle(loadSchedule), []);

  useEffect(() => {
    if (!notice || notice.kind === "error") return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  /* Takes the server's cards once every change sent so far has been answered. */
  const refresh = useCallback(() => {
    pending.current++;
    queue.current = queue.current.then(async () => {
      const answer = await fetchSets(bookId);
      if (--pending.current === 0 && answer) setSets(answer);
    });
  }, [bookId]);

  const make = useCallback(
    async (selection: SelectionContext, provider: ProviderId) => {
      const job = { id: crypto.randomUUID(), quote: selection.text };
      setJobs((current) => [...current, job]);
      setNotice(null);
      try {
        const response = await fetch(`/api/books/${bookId}/cards`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            selection: { text: selection.text, before: selection.before, after: selection.after, anchor: selection.anchor, chapterTitle: selection.chapterTitle },
          }),
        });
        const { cardSets, added, reason } = await readSets(response);
        /* An edit or review still on its way is shown already; replacing the list now would undo it until its answer came. */
        if (pending.current === 0) setSets(cardSets);
        else refresh();
        setNotice(added ? { kind: "added", text: `Added ${added} ${added === 1 ? "card" : "cards"}.` } : { kind: "none", text: reason ?? "No cards for that passage." });
      } catch (error) {
        setNotice({ kind: "error", text: error instanceof Error ? error.message : "The tutor could not make cards." });
      } finally {
        setJobs((current) => current.filter((j) => j.id !== job.id));
      }
    },
    [bookId, refresh],
  );

  const change = useCallback(
    (next: CardChange): Promise<boolean> => {
      const now = new Date();
      /* An edit shows at once. A rating shows at once too when the FSRS code is in. If not, it shows when the code
         arrives; the save waits for that, so the server's answer is never overwritten by it. */
      let shown: Promise<void> = Promise.resolve();
      /* The set as it was before the rating showed. A failed save puts it back, so a second try rates the same card at the same count. */
      let before: CardSet | undefined;
      const showRating = (rate: Parameters<typeof changeCardsWith>[3]) =>
        setSets((current) => {
          before ??= current.find((set) => set.id === (next as { setId: string }).setId);
          return changeCardsWith(current, next, now, rate);
        });
      if (next.op !== "review") setSets((current) => changeCardsWith(current, next, now, (set) => set));
      else {
        const loaded = loadSchedule.state().value;
        if (loaded) showRating(loaded.applyReview);
        else
          shown = loadSchedule.load().then(
            ({ applyReview }) => showRating(applyReview),
            () => setNotice({ kind: "error", text: "The card scheduler did not load. The rating is still saved." }),
          );
      }
      pending.current++;
      const saved = queue.current.then(async () => {
        await shown;
        let answer: CardSet[] | null = null;
        let ok = true;
        try {
          const response = await fetch(`/api/books/${bookId}/cards`, {
            method: METHOD[next.op],
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(next),
          });
          const result = await readSets(response);
          answer = result.cardSets;
          /* The server drops a stale rating and still answers 200. A rating is saved only when the server applied it. */
          if (
            next.op === "review" &&
            (result.applied === false || (result.applied === undefined && answer.find((set) => set.id === next.setId)?.schedule.reps !== next.reps + 1))
          )
            throw new Error("The rating was not saved. The card had changed.");
        } catch (error) {
          ok = false;
          setNotice({ kind: "error", text: error instanceof Error ? error.message : "Saving the change failed." });
          /* The change was shown at once; take the server's cards back so the list shows what was really saved. */
          answer ??= await fetchSets(bookId);
          /* Take back the shown rating on its card. The server's card is the truth. If the reload failed too, use the card as it was before. Read `before` inside the updater so any queued rating runs first. */
          const serverCard = answer?.find((set) => set.id === (next as { setId?: string }).setId);
          if (serverCard || !answer) {
            setSets((current) => {
              const unrated = serverCard ?? before;
              if (!unrated) return current;
              return current.map((set) => (set.id === unrated.id && set.schedule.reps !== unrated.schedule.reps ? unrated : set));
            });
          }
        }
        if (--pending.current === 0 && answer) setSets(answer);
        return ok;
      });
      queue.current = saved.then(() => undefined);
      return saved;
    },
    [bookId],
  );

  const dismissNotice = useCallback(() => setNotice(null), []);

  /* Shown at once and saved for every book: the limit is the reader's, not this book's. */
  const savedLoad = useRef(initialLoad);
  /* Counts the saves. A save that failed after a newer one began must not put an old number back. */
  const loadCalls = useRef(0);
  /* The saves run one after the other, so `savedLoad` is always what the server holds when a save fails. */
  const loadQueue = useRef<Promise<void>>(Promise.resolve());
  const setLoad = useCallback((next: DailyLoad) => {
    const call = ++loadCalls.current;
    setLoadState(next);
    loadQueue.current = loadQueue.current.then(async () => {
      try {
        const result: unknown = await patchSettings({ dailyLoad: next });
        if (result instanceof Response && !result.ok) throw new Error(`Saving the daily limit failed with ${result.status}.`);
        savedLoad.current = next;
      } catch (error) {
        /* Show what is really saved, not the number that failed to save. A newer save owns the box now. */
        if (call === loadCalls.current) setLoadState(savedLoad.current);
        setNotice({ kind: "error", text: error instanceof Error ? error.message : "The daily limit couldn't be saved." });
      }
    });
    return loadQueue.current;
  }, []);

  return useMemo(() => ({ sets, jobs, notice, load, setLoad, dismissNotice, make, change }), [sets, jobs, notice, load, setLoad, dismissNotice, make, change]);
}

export type CardsApi = ReturnType<typeof useCards>;
