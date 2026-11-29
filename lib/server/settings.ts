import { rename, stat } from "node:fs/promises";
import path from "node:path";
import {
  cleanLoad,
  isLibraryView,
  isPanelTab,
  isReadAloudRate,
  isReadAloudVoice,
  isReadingFont,
  isReadingMode,
  isReadingTheme,
  type AppSettings,
  type DailyLoad,
  type SettingsChange,
} from "@/lib/shared/types";
import { getFolders, savedFolder } from "./config";
import { readJson, serializedFile, updateJson } from "./store";
import { isProviderId } from "./tutor/providers";
import type { ProviderId } from "@/lib/shared/types";
import { isObject } from "./validate";

const settingsFile = () =>
  path.join(/*turbopackIgnore: true*/ getFolders().dataDir, "settings.json");

const normalize = (raw: unknown): AppSettings => {
  const value = isObject(raw) ? raw : {};
  const models: AppSettings["models"] = {};
  if (isObject(value.models)) {
    for (const [id, model] of Object.entries(value.models)) {
      if (isProviderId(id) && typeof model === "string" && model.trim())
        models[id] = model.trim();
    }
  }
  return {
    provider: isProviderId(value.provider) ? value.provider : null,
    models,
    /* pdfDarkPages and epubTheme are the older settings, saved when the app was always dark: their
       dark pages matched the app, so they become auto, and a light page the reader picked stays light. */
    pdfPage: isReadingTheme(value.pdfPage)
      ? value.pdfPage
      : value.pdfDarkPages === false
        ? "light"
        : "auto",
    readingMode: isReadingMode(value.readingMode)
      ? value.readingMode
      : "scroll",
    epubPage: isReadingTheme(value.epubPage)
      ? value.epubPage
      : value.epubTheme === "light"
        ? "light"
        : "auto",
    boldStarts: value.boldStarts === true,
    readingFont: isReadingFont(value.readingFont) ? value.readingFont : null,
    chaptersOpen: value.chaptersOpen === true,
    panelTab: isPanelTab(value.panelTab) ? value.panelTab : "chat",
    readAloudVoice: isReadAloudVoice(value.readAloudVoice)
      ? value.readAloudVoice
      : null,
    readAloudRate: isReadAloudRate(value.readAloudRate)
      ? value.readAloudRate
      : 1,
    libraryView: isLibraryView(value.libraryView) ? value.libraryView : "shelf",
    booksDir: savedFolder(value.booksDir),
    notesDir: savedFolder(value.notesDir),
    dailyLoad: cleanLoad(value.dailyLoad),
  };
};

/**
 * A settings file that is not JSON is kept as settings.json.bad, and the settings start from their defaults. An
 * earlier .bad file is never replaced: the next one gets a time in its name. `reset` stays set until the server
 * restarts, so the settings answer can tell the reader that their settings were reset.
 */
const reset = ((globalThis as { [key: symbol]: unknown })[
  Symbol.for("margo.settings-reset")
] ??= { at: null as string | null }) as { at: string | null };

const setAside = async (file: string, error: unknown): Promise<void> => {
  if (!(error instanceof SyntaxError)) throw error;
  /* The move is done under the lock of the file. A writer that holds the lock then cannot lose its update to the backup. */
  await serializedFile(file, async () => {
    /* Read again under the lock: another writer may have saved a good file since the failed read. */
    try {
      await readJson(file);
      return;
    } catch (again) {
      if (!(again instanceof SyntaxError)) throw again;
    }
    const taken = await stat(`${file}.bad`).then(
      () => true,
      () => false,
    );
    const target = taken
      ? `${file}.${new Date().toISOString().replace(/[:.]/g, "-")}.bad`
      : `${file}.bad`;
    console.warn(
      `settings.json could not be read. It is kept as ${path.basename(target)} and the defaults are used.`,
    );
    const moved = await rename(file, target).then(
      () => true,
      () => false,
    );
    if (moved) reset.at = target;
  });
};

/** True when a settings file that could not be read was set aside since the server started. */
export const settingsRecovered = (): boolean => reset.at !== null;

export const readSettings = async (): Promise<AppSettings> => {
  const file = settingsFile();
  try {
    return normalize(await readJson(file));
  } catch (error) {
    await setAside(file, error);
    return normalize(null);
  }
};

/** Changes to settings that are merged into the saved value inside the save, so two changes made at once both stay. */
export interface SettingsMerge {
  /** A model for each tutor named; null goes back to the tutor's default. */
  models?: Partial<Record<ProviderId, string | null>>;
  /** The limits named; one left out keeps its saved value. */
  dailyLoad?: Partial<DailyLoad>;
}

export const saveSettings = async (
  change: SettingsChange,
  merge: SettingsMerge = {},
): Promise<AppSettings> => {
  const file = settingsFile();
  const save = () =>
    updateJson(
      file,
      () => normalize(null),
      (current) => {
        const saved = normalize(current);
        const models = { ...(change.models ?? saved.models) };
        for (const [id, model] of Object.entries(merge.models ?? {}) as [
          ProviderId,
          string | null,
        ][]) {
          if (model === null) delete models[id];
          else models[id] = model;
        }
        return {
          ...saved,
          ...change,
          models,
          dailyLoad: cleanLoad(
            { ...(change.dailyLoad ?? {}), ...(merge.dailyLoad ?? {}) },
            change.dailyLoad ?? saved.dailyLoad,
          ),
        };
      },
    );
  try {
    return await save();
  } catch (error) {
    await setAside(file, error);
    return save();
  }
};

/** When settings.json last changed, in ms, or 0 if it was never written. */
export const settingsUpdatedAt = async (): Promise<number> => {
  try {
    return (await stat(settingsFile())).mtimeMs;
  } catch {
    return 0;
  }
};

export type FolderCheck =
  { ok: true; path: string | null } | { ok: false; error: string };

/** A folder for settings: an absolute path to a folder that exists, or null where `optional` allows it. */
export const checkFolder = async (
  name: string,
  value: unknown,
  optional: boolean,
): Promise<FolderCheck> => {
  if (value === null && optional) return { ok: true, path: null };
  const wanted = `${name} must be ${optional ? "null or " : ""}an absolute path to a folder that exists.`;
  if (typeof value !== "string" || !path.isAbsolute(value.trim()))
    return { ok: false, error: wanted };
  const folder = path.resolve(value.trim());
  const info = await stat(folder).catch(() => null);
  return info?.isDirectory()
    ? { ok: true, path: folder }
    : { ok: false, error: `${wanted} "${folder}" is not.` };
};
