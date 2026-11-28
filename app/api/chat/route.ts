import { readMessageImages } from "@/lib/server/attachments";
import { noteEvidence } from "@/lib/server/ledger";
import { findBook } from "@/lib/server/library";
import { readSettings } from "@/lib/server/settings";
import { readBookState } from "@/lib/server/store";
import { openTurn, parseTurnRequest } from "@/lib/server/turns";
import { COMPACT_AT, foldPoint, mayWriteSummary, sentTokens, writeSummary } from "@/lib/server/tutor/compact";
import { buildTurn } from "@/lib/server/tutor/prompt";
import { PROVIDERS, isProviderId, modelFor } from "@/lib/server/tutor/providers";
import type { TutorTurn } from "@/lib/server/tutor/types";
import { bookNotFound, readObject } from "@/lib/server/with-book";
import { threadEvidence } from "@/lib/shared/ledger";
import type { ChatStreamEvent, TurnUsage } from "@/lib/shared/types";


const badRequest = (error: string) => Response.json({ error }, { status: 400 });

/**
 * Streams the tutor's answer as newline-delimited ChatStreamEvent JSON: the
 * thread with the reader's saved message first, then text deltas, then the
 * saved thread. The answer is saved when the stream ends, marked partial if
 * the reader stopped it or left mid-answer.
 */
export async function POST(request: Request) {
  const body = await readObject(request);
  if (!body) return badRequest("Expected a JSON object.");
  if (!isProviderId(body.provider)) return badRequest("Unknown provider.");
  const providerId = body.provider;
  /* The book id is in the body rather than the path, so withBook does not fit; the 404 is the same. */
  const found = await findBook(body.bookId);
  if (!found) return bookNotFound();

  const parsed = await parseTurnRequest(body, found.book, providerId);
  if (typeof parsed === "string") return badRequest(parsed);

  const [state, settings] = await Promise.all([readBookState(found.book.id), readSettings()]);
  const label = { title: state.meta?.title ?? found.book.fileTitle, author: state.meta?.author ?? found.book.fileAuthor };
  const model = modelFor(settings.models, providerId);

  const turn = await openTurn(found.book.id, parsed, providerId);
  if (typeof turn === "string") return badRequest(turn);
  const { thread } = turn;
  /* A question on a passage is a meeting with it. Recorded once per thread, however many turns follow. */
  noteEvidence(threadEvidence(found.book.id, thread));
  let images: Map<string, Buffer>;
  let prompt: TutorTurn;
  try {
    images = await readMessageImages(found.book.id, thread.messages);
    prompt = buildTurn(label, thread, model, images);
  } catch (error) {
    /* The turn holds the thread's lock; without this the thread would stay locked until the server restarts. */
    await turn.close({ text: "", sessionId: thread.sessionId, partial: true });
    const reason = error instanceof Error ? error.message : "";
    return Response.json({ error: `The tutor could not start. ${reason}`.trim() }, { status: 500 });
  }

  const abort = new AbortController();
  if (request.signal.aborted) abort.abort();
  else request.signal.addEventListener("abort", () => abort.abort(), { once: true });
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatStreamEvent) => {
        if (abort.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          /* The reader is gone; the answer is still saved below. */
        }
      };
      /* Sent even after a stop: the error line is the reader's only sign that the answer was not saved. */
      const sendAlways = (event: ChatStreamEvent) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {}
      };

      let answer = "";
      let sessionId = thread.sessionId;
      let usage: TurnUsage | null = null;
      let failure: string | null = null;
      let closed = false;
      try {
        send({ type: "thread", thread });

        /* A thread grown past the limit sends a summary of its older turns in their place. A failure here
           never stops the answer: the turn goes ahead unsummarized. */
        try {
          const tokens = sentTokens(prompt);
          const keepFrom = tokens > COMPACT_AT && mayWriteSummary(thread.id, tokens) ? foldPoint(thread) : null;
          if (keepFrom !== null) {
            send({ type: "compacting" });
            const written = await writeSummary(PROVIDERS[providerId], label, thread, keepFrom, model, abort.signal, images, tokens);
            const spent = [...(thread.compaction?.usage ?? []), ...(written.usage ? [written.usage] : [])];
            if (written.summary) {
              const compacted = await turn.compact({ summary: written.summary, keepFrom, createdAt: new Date().toISOString(), usage: spent });
              prompt = buildTurn(label, compacted, model, images);
            } else if (written.usage && thread.compaction) {
              /* No new summary, but the tokens were billed: keep them with the summary the thread has. */
              await turn.compact({ ...thread.compaction, usage: spent });
            } else if (written.usage) {
              /* No summary yet to keep them with: keep the billed tokens on the thread. */
              await turn.noteSummaryUsage(written.usage);
            }
          }
        } catch (error) {
          console.error("Summarizing the thread failed", error);
        }

        try {
          for await (const event of PROVIDERS[providerId].run(prompt, abort.signal)) {
            if (event.type === "text") {
              answer += event.delta;
              send({ type: "text", delta: event.delta });
            } else if (event.type === "session") {
              sessionId = event.id;
            } else if (event.type === "usage") {
              usage = event.usage;
            } else {
              failure = event.message;
            }
          }
        } catch (error) {
          if (!abort.signal.aborted) failure = error instanceof Error ? error.message : "The tutor stopped unexpectedly.";
        }

        closed = true;
        try {
          const saved = await turn.close({ text: answer, sessionId, partial: abort.signal.aborted || failure !== null, usage });
          if (failure) send({ type: "error", message: failure });
          send({ type: "done", thread: saved });
        } catch (error) {
          console.error("Saving the tutor's answer failed", error);
          /* No done event: it would replace the thread on screen with one that lacks the answer. */
          sendAlways({ type: "error", message: "The answer could not be saved. Send the message again." });
        }
      } finally {
        /* Whatever threw above, the thread's lock is released. */
        if (!closed) await turn.close({ text: answer, sessionId, partial: true, usage }).catch((error) => console.error("Closing the turn failed", error));
        try {
          controller.close();
        } catch {
          /* Already closed by a cancel. */
        }
      }
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
