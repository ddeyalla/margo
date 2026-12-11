import { Worker } from "node:worker_threads";
import type { EventEmitter } from "node:events";
import type { BookFormat } from "@/lib/shared/types";
import {
  extractText,
  type Fingerprint,
  type StoredText,
} from "./extract";
import type { ExtractJob, ExtractReply } from "./extract-worker";

/**
 * The memory a book's extraction may use, in MB. Measured: the largest heap growth while indexing 59 books
 * (a 7.8 MB PDF) was 54 MB, sampled every 5 ms in one thread. The limit is a guess with a wide margin for a larger book.
 */
const HEAP_MB = 1536;

/** How long one book may take in its thread before the thread is stopped, in ms. Guess: 5 minutes. */
const TIMEOUT_MS = 5 * 60_000;

/** The part of a worker that this file uses. A test gives its own. */
export interface ThreadWorker extends EventEmitter {
  terminate(): Promise<number>;
}
export type WorkerFactory = (job: ExtractJob) => ThreadWorker;

const realWorker: WorkerFactory = (job) =>
  new Worker(new URL("./extract-worker.ts", import.meta.url), {
    workerData: job,
    resourceLimits: { maxOldGenerationSizeMb: HEAP_MB },
  });

let makeWorker: WorkerFactory = realWorker;

/** True once a thread could not start here (a test, or a build without the worker file). Later books run in-process. */
let unavailable = false;

/** For tests only: use another worker factory, or the real one when `null`. Clears the "unavailable" flag. */
export const setWorkerFactoryForTests = (factory: WorkerFactory | null) => {
  makeWorker = factory ?? realWorker;
  unavailable = false;
};

/* Codes of an error from a thread that began but could not load its own code (a test run, a build without the file). */
const LOAD_CODES = new Set(["ERR_MODULE_NOT_FOUND", "ERR_UNKNOWN_FILE_EXTENSION"]);

/** The thread could not start. The book was not read, so it is safe to read it in-process. */
class ThreadUnavailable extends Error {}

const failure = (message: string, stack?: string, code?: string) => {
  const error = new Error(message) as Error & { code?: string };
  if (stack) error.stack = stack;
  if (code) error.code = code;
  return error;
};

const inThread = (job: ExtractJob) =>
  new Promise<StoredText>((resolve, reject) => {
    let worker: ThreadWorker;
    try {
      worker = makeWorker(job);
    } catch (error) {
      return reject(new ThreadUnavailable(String(error)));
    }
    let online = false;
    let settled = false;
    const finish = (settle: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      void worker.terminate().catch(() => {});
      settle();
    };
    /* A thread that runs too long is stopped. The book then fails like any other failed book. */
    const timer = setTimeout(
      () =>
        finish(() =>
          reject(
            new Error(`The extract thread took more than ${TIMEOUT_MS / 1000} s.`),
          ),
        ),
      TIMEOUT_MS,
    );
    timer.unref();
    worker.once("online", () => {
      online = true;
    });
    worker.once("message", (reply: ExtractReply) =>
      finish(() => {
        if (reply.ok) resolve(reply.stored);
        else reject(failure(reply.message, reply.stack, reply.code));
      }),
    );
    /* Stay attached after settling: a second error during `worker.terminate()` must not turn into an uncaught exception. */
    worker.on("error", (error: Error & { code?: string }) =>
      finish(() => {
        /* Before "online", or with a load error, the thread did not run the book. After it, the thread ran and failed (also out of memory). */
        if (!online || LOAD_CODES.has(error.code ?? "")) reject(new ThreadUnavailable(error.message));
        else reject(failure(error.message, error.stack, error.code));
      }),
    );
    worker.once("exit", (code: number) =>
      finish(() => {
        const message = `The extract thread exited with ${code} before it sent a result.`;
        reject(online ? new Error(message) : new ThreadUnavailable(message));
      }),
    );
  });

/**
 * Reads a book's text in a short-lived thread, so the memory of the parse goes back to the system when the
 * thread exits. When no thread can start, it reads in this thread instead, as before. A thread that started and
 * then failed throws a plain error: the book is not read again here, and the next book still uses a thread.
 */
export const extractInThread = async (
  absPath: string,
  format: BookFormat,
  fingerprint: Fingerprint,
): Promise<StoredText> => {
  if (!unavailable) {
    try {
      return await inThread({ absPath, format, fingerprint });
    } catch (error) {
      if (!(error instanceof ThreadUnavailable)) throw error;
      unavailable = true;
      console.warn("Extracting in a thread failed; reading in-process:", error.message);
    }
  }
  return extractText(absPath, format, fingerprint);
};
