import type { ChatMessage, Thread, TurnUsage } from "@/lib/shared/types";
import { firstQuoteNumber } from "@/lib/shared/quotes";
import { contextMessage, quotedPassages, type BookLabel } from "./prompt";
import type { Provider, TutorImage, TutorTurn } from "./types";

/**
 * Past this many tokens of what a turn would send, its oldest turns are folded into a summary. It is where the
 * API's own compaction starts by default: well inside any current window, and before a long thread's every
 * question costs much.
 */
export const COMPACT_AT = 150_000;

/** The newest messages always go as written: about three exchanges. */
const KEEP_RECENT = 6;

/** About what one image costs a model, in tokens. */
const IMAGE_TOKENS = 1_600;

/**
 * A rough size of what a turn sends, in tokens, at four characters each. It only decides when to compact and is
 * never shown. A resumed CLI session is sent only the newest message; the session holds the rest and the CLI
 * compacts it itself.
 */
export const sentTokens = (turn: TutorTurn): number => {
  const sent = turn.sessionId ? turn.messages.slice(-1) : turn.messages;
  const characters =
    (turn.sessionId ? 0 : turn.system.length) +
    sent.reduce((sum, message) => sum + message.content.length, 0);
  return (
    Math.ceil(characters / 4) +
    sent.reduce((sum, message) => sum + message.images.length, 0) * IMAGE_TOKENS
  );
};

/**
 * Where a new summary would stop: the reader's message that starts the newest few. The first message always goes
 * as written, since it carries the passage. null when that point is no later than the summary's, so there is
 * nothing new to fold.
 */
export const foldPoint = (thread: Thread): number | null => {
  let keepFrom = thread.messages.length - KEEP_RECENT;
  while (keepFrom > 1 && thread.messages[keepFrom]?.role !== "user")
    keepFrom -= 1;
  return keepFrom > (thread.compaction?.keepFrom ?? 1) ? keepFrom : null;
};

export const COMPACT_SYSTEM = `You keep the notes for a tutoring conversation about a book, so the tutor can carry on without the full history. Write the summary the tutor will read in place of the turns you are given.

- Keep where the reader is in the book, and which passage or idea the conversation is about.
- Keep every question still open, and anything either of them said they would come back to.
- Keep the reader's own words, quoted, where they explained something, got something wrong, or said what they find hard.
- Keep what the reader has shown they understand and what they don't yet.
- If the tutor is leading the reader to an answer without giving it, say how far they have got, and leave the answer out.
- Leave out greetings, repetition, and anything settled that nothing later depends on.

Write short plain notes in the order things happened. No preamble.`;

const transcriptLine = (message: ChatMessage, firstQuote: number): string => {
  const images = message.attachments?.length
    ? `[The reader shared ${message.attachments.length === 1 ? "an image" : `${message.attachments.length} images`}.]\n`
    : "";
  const quotes = message.quotes?.length
    ? `${quotedPassages(message.quotes, firstQuote)}\n`
    : "";
  /* A stopped or failed answer is not a finished one, and the summary must not treat it as one. */
  const stopped = message.partial ? "(stopped before it finished)\n" : "";
  return `${message.role === "user" ? "Reader" : "Tutor"}:\n${stopped}${images}${quotes}${message.content}`;
};

/** What the summarizer is asked: the passage, the summary so far, and the turns to fold in, up to `keepFrom`. */
export const summaryRequest = (
  book: BookLabel,
  thread: Thread,
  keepFrom: number,
): string => {
  const previous = thread.compaction;
  const from = previous?.keepFrom ?? 1;
  const turns = thread.messages
    .slice(from, keepFrom)
    .map((message, i) =>
      transcriptLine(message, firstQuoteNumber(thread.messages, from + i)),
    )
    .join("\n\n");
  return [
    `The passage and the reader's first message:\n<start>\n${contextMessage(book, thread)}\n</start>`,
    previous
      ? `The summary so far:\n<summary>\n${previous.summary}\n</summary>`
      : null,
    `The turns to fold in:\n<turns>\n${turns}\n</turns>`,
    previous
      ? "Write the new summary. It replaces the one so far, so carry over what still matters from it."
      : "Write the summary.",
  ]
    .filter((part) => part !== null)
    .join("\n\n");
};

/** The most images of folded turns the summarizer is shown. */
const MAX_SUMMARY_IMAGES = 8;

/** The images of the turns to fold in, so the summary can say what they showed. */
const foldedImages = (
  thread: Thread,
  keepFrom: number,
  images: ReadonlyMap<string, Buffer>,
): TutorImage[] => {
  const found: { mediaType: TutorImage["mediaType"]; bytes: Buffer }[] = [];
  /* The cap is applied before encoding, so a long image-heavy thread does not encode images that are never sent. */
  for (const message of thread.messages.slice(
    thread.compaction?.keepFrom ?? 1,
    keepFrom,
  )) {
    for (const attachment of message.attachments ?? []) {
      const bytes = images.get(attachment.id);
      if (bytes && found.length < MAX_SUMMARY_IMAGES)
        found.push({ mediaType: attachment.mediaType, bytes });
    }
    if (found.length >= MAX_SUMMARY_IMAGES) break;
  }
  return found.map(({ mediaType, bytes }) => ({
    mediaType,
    data: bytes.toString("base64"),
  }));
};

/** How long a thread waits after a summary failed, so a failing summary is not billed again on every send. */
const SUMMARY_RETRY_MS = 60_000;
/** Near the context window, a thread does not wait: an unsummarized prompt this big can fail every turn. */
const NEAR_LIMIT = COMPACT_AT * 1.2;
const failedAt = ((globalThis as { [key: symbol]: unknown })[
  Symbol.for("margo.summary-failed")
] ??= new Map()) as Map<string, { at: number; tokens: number | null }>;

/**
 * False while a thread's last summary failed a short time ago. With `tokens` (what the turn would send, from
 * `sentTokens`), it is true at once when the prompt is near the window, or has grown by a quarter since the failure.
 */
export const mayWriteSummary = (threadId: string, tokens?: number): boolean => {
  const failed = failedAt.get(threadId);
  if (!failed) return true;
  if (Date.now() - failed.at >= SUMMARY_RETRY_MS) return true;
  if (tokens === undefined) return false;
  return (
    tokens >= NEAR_LIMIT ||
    (failed.tokens !== null && tokens > failed.tokens * 1.25)
  );
};

/**
 * Asks the thread's tutor for a summary up to `keepFrom`, on a session of its own. The summary is null when it
 * fails or writes nothing; the turn then goes ahead unsummarized. The usage is kept either way, since the
 * tokens were billed. Images of the folded turns go with the request when `images` holds their bytes.
 */
export const writeSummary = async (
  provider: Provider,
  book: BookLabel,
  thread: Thread,
  keepFrom: number,
  model: string | null,
  signal: AbortSignal,
  images: ReadonlyMap<string, Buffer> = new Map(),
  /** What the turn would send, in tokens. Kept when the summary fails, for `mayWriteSummary`. */
  tokens: number | null = null,
): Promise<{ summary: string | null; usage: TurnUsage | null }> => {
  let summary = "";
  let usage: TurnUsage | null = null;
  let failed = false;
  try {
    const turn: TutorTurn = {
      system: COMPACT_SYSTEM,
      messages: [
        {
          role: "user",
          content: summaryRequest(book, thread, keepFrom),
          images: foldedImages(thread, keepFrom, images),
        },
      ],
      sessionId: null,
      model,
    };
    for await (const event of provider.run(turn, signal)) {
      if (event.type === "text") summary += event.delta;
      else if (event.type === "usage") usage = event.usage;
      else if (event.type === "error") {
        console.warn("The thread's summary failed:", event.message);
        failed = true;
        break;
      }
    }
  } catch (error) {
    console.warn(
      "The thread's summary failed:",
      error instanceof Error ? error.message : error,
    );
    failed = true;
  }
  const text = signal.aborted || failed ? "" : summary.trim();
  if (!text && !signal.aborted)
    failedAt.set(thread.id, { at: Date.now(), tokens });
  else failedAt.delete(thread.id);
  return { summary: text || null, usage };
};
