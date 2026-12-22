import { useMemo, useSyncExternalStore } from "react";
import { defaults, parseProfile, type Profile } from "../reader/profile";
import type { BookSettings, ChooseSetting } from "./useBookSettings";

const globalKey = "margo.appearance.v1";
const subscribe = (notify: () => void) => {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
};
const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const server = () => null;

export function useAppearance(id: string, settings: BookSettings, choose: ChooseSetting) {
  const key = globalKey + "." + id;
  const shared = useSyncExternalStore(subscribe, () => read(globalKey), server);
  const local = useSyncExternalStore(subscribe, () => read(key), server);
  const override = useMemo(() => parseProfile(local), [local]);
  const profile = useMemo(
    () =>
      override ?? {
        ...(parseProfile(shared) ?? defaults),
        font: settings.readingFont,
        theme: settings.epubPage,
      },
    [override, shared, settings.readingFont, settings.epubPage],
  );

  function save(target: string, value: Profile | null) {
    try {
      if (value) localStorage.setItem(target, JSON.stringify(value));
      else localStorage.removeItem(target);
      window.dispatchEvent(new StorageEvent("storage", { key: target }));
    } catch {
      window.alert("Margo could not save reading preferences on this device.");
    }
  }

  function update(change: Partial<Profile>) {
    if (!override) {
      if (change.font !== undefined) choose("readingFont", change.font);
      if (change.theme !== undefined) choose("epubPage", change.theme);
    }
    save(override ? key : globalKey, { ...profile, ...change });
  }
  return { profile, update, custom: !!override, customize: (on: boolean) => save(key, on ? profile : null) };
}

export type Appearance = ReturnType<typeof useAppearance>;
