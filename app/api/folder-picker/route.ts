import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

/** What the dialog asks for each folder. */
const PROMPTS = {
  books: "Choose the folder that holds your EPUB and PDF books",
  notes: "Choose the folder for your notes, such as one in your Obsidian vault",
} as const;

/** AppleScript's "User canceled." */
const CANCELLED = /-128/;

/** The dialog that is open now. A second request for the same folder waits for the same answer. */
let open: { kind: string; answer: Promise<string> } | null = null;

/**
 * Opens the Mac's own folder dialog and answers with the chosen folder's path, or null when cancelled. The server
 * runs on the reader's Mac, so this gives a browser tab the same Finder picker the Mac app has; a page alone can
 * never learn a folder's full path. The proxy limits /api to this app's own pages.
 */
export async function POST(request: Request) {
  if (process.platform !== "darwin") return Response.json({ error: "The folder dialog needs a Mac." }, { status: 501 });
  const body = (await request.json().catch(() => null)) as { kind?: unknown } | null;
  const kind = body?.kind === "notes" ? "notes" : "books";
  try {
    /* `activate` brings the dialog in front of the browser rather than behind it. */
    /* One dialog at a time: a request for another folder while one is open would stack a second Finder dialog. */
    if (open && open.kind !== kind)
      return Response.json({ error: "Another folder dialog is open. Finish it first." }, { status: 409 });
    if (!open) {
      const answer = run("osascript", ["-e", "activate", "-e", `POSIX path of (choose folder with prompt "${PROMPTS[kind]}")`], { timeout: 10 * 60_000 })
        .then(({ stdout }) => stdout)
        .finally(() => {
          if (open?.answer === answer) open = null;
        });
      open = { kind, answer };
    }
    const stdout = await open.answer;
    const chosen = stdout.trim().replace(/(.)\/$/, "$1");
    return Response.json({ path: chosen || null });
  } catch (error) {
    if (CANCELLED.test(String((error as { stderr?: unknown }).stderr ?? ""))) return Response.json({ path: null });
    console.error("The folder dialog failed", error);
    return Response.json({ error: "The folder dialog could not open." }, { status: 500 });
  }
}
