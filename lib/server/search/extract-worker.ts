import { parentPort, workerData } from "node:worker_threads";
import type { BookFormat } from "@/lib/shared/types";
import { extractText, type Fingerprint, type StoredText } from "./extract";

/* Runs one book's extraction in its own thread, started by `extractInThread`. The thread exits when it is done,
   so the memory pdf.js and the parser used goes back to the system. */

export interface ExtractJob {
  absPath: string;
  format: BookFormat;
  fingerprint: Fingerprint;
}
export type ExtractReply =
  | { ok: true; stored: StoredText }
  | { ok: false; message: string; stack?: string; code?: string };

const job = workerData as ExtractJob;
extractText(job.absPath, job.format, job.fingerprint)
  .then(
    (stored): ExtractReply => ({ ok: true, stored }),
    (error): ExtractReply => ({
      ok: false,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      code:
        typeof (error as { code?: unknown })?.code === "string"
          ? (error as { code: string }).code
          : undefined,
    }),
  )
  .then((reply) => parentPort?.postMessage(reply));
