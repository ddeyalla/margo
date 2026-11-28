import { stat } from "node:fs/promises";
import { ConfigError, getFolders } from "./config";
import { NotesPathError } from "./notes-folder";
import { GeneratedFileError } from "./notes";

/** Answers a notes request with the notes folder, or explains why there is none to use. Path errors become 400s. */
export const withNotes = async (handler: (notesDir: string) => Promise<Response>): Promise<Response> => {
  let notesDir: string | null;
  try {
    notesDir = getFolders().notes.path;
  } catch (error) {
    /* A folder setting that is not an absolute path. Say so, rather than fail every notes request. */
    if (error instanceof ConfigError) return Response.json({ error: error.message }, { status: 409 });
    throw error;
  }
  if (!notesDir) return Response.json({ error: "Choose a notes folder in settings first." }, { status: 409 });
  if (!(await stat(notesDir).catch(() => null))?.isDirectory()) {
    return Response.json({ error: `The notes folder "${notesDir}" is not there. Choose it again in settings.` }, { status: 409 });
  }
  try {
    return await handler(notesDir);
  } catch (error) {
    if (error instanceof GeneratedFileError) return Response.json({ error: error.message }, { status: 403 });
    if (error instanceof NotesPathError) return Response.json({ error: error.message }, { status: 400 });
    throw error;
  }
};
