import { createStore, type Store } from "@/components/ui/store";
import { MAX_QUOTES_PER_MESSAGE, sameAnchor } from "@/lib/shared/quotes";
import type { QuotedPassage } from "@/lib/shared/types";

/* The quote draft is state the book page keeps from the start. Its view, `Quotes.tsx`, loads with the tutor panel. */

/**
 * The passages quoted into the composer, waiting to go with the next message. One list for the chat, so a highlight
 * quoted from the book lands in whichever composer is showing.
 */
export type QuoteDraft = Store<QuotedPassage[]>;

export const createQuoteDraft = (): QuoteDraft => createStore<QuotedPassage[]>([]);

/** Adds a passage to the draft once. Says why not when it's already there or the message is full. */
export function addQuote(draft: QuoteDraft, quote: QuotedPassage): "added" | "already" | "full" {
  const current = draft.get();
  if (current.some((q) => sameAnchor(q.anchor, quote.anchor))) return "already";
  if (current.length >= MAX_QUOTES_PER_MESSAGE) return "full";
  draft.set([...current, quote]);
  return "added";
}
