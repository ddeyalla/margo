"use client";

import { useCallback, useRef, useState } from "react";
import { patchSettings } from "@/lib/client/api";
import type { AppSettings } from "@/lib/shared/types";
import { saved as trySave } from "./settingsNotice";

/** The saved settings a book page starts from. */
export type BookSettings = Pick<
  AppSettings,
  | "provider"
  | "models"
  | "pdfPage"
  | "readingMode"
  | "epubPage"
  | "boldStarts"
  | "readingFont"
  | "chaptersOpen"
  | "panelTab"
  | "readAloudVoice"
  | "readAloudRate"
  | "dailyLoad"
>;

/* The tutor is chosen and saved by useProviders. */
export type ReaderSetting = Exclude<keyof BookSettings, "provider">;

export type ChooseSetting = <K extends ReaderSetting>(key: K, value: BookSettings[K]) => void;

/**
 * The book page's settings, and `choose`, which shows a new value and saves it. Choosing the value already
 * shown saves nothing. `showUnsaved` changes what is shown without remembering it for next time.
 */
export function useBookSettings(saved: BookSettings) {
  const [settings, setSettings] = useState(saved);
  /* Kept beside the state so `choose` can stay the same function from render to render. */
  const latest = useRef(saved);
  /* What the server holds, so a refused save can show it again. */
  const stored = useRef(saved);

  const showUnsaved: ChooseSetting = useCallback((key, value) => {
    latest.current = { ...latest.current, [key]: value };
    setSettings(latest.current);
  }, []);

  const choose: ChooseSetting = useCallback(
    (key, value) => {
      if (latest.current[key] === value) return;
      showUnsaved(key, value);
      void trySave(() => patchSettings({ [key]: value }), "that setting").then((ok) => {
        if (ok) {
          stored.current = { ...stored.current, [key]: value };
        } else if (latest.current[key] === value) {
          /* Show what is really saved. A newer choice of the reader is left alone. */
          showUnsaved(key, stored.current[key]);
        }
      });
    },
    [showUnsaved],
  );

  return [settings, choose, showUnsaved] as const;
}
