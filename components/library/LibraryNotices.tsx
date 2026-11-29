"use client";

import { useEffect } from "react";
import { notify, SettingsNotice } from "@/components/book/settingsNotice";

/* When settings.json was damaged, the server starts again with the defaults and says so. Tell the reader once. The field may be absent. */
function useRecoveredNotice() {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/settings", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((settings: { recovered?: unknown } | null) => {
        if (settings?.recovered !== true) return;
        try {
          if (sessionStorage.getItem("margo:settings-recovered")) return;
          sessionStorage.setItem("margo:settings-recovered", "1");
        } catch {
          /* No storage: the notice may show again. */
        }
        notify("Your settings file was damaged, so Margo reset it. Check your tutor, folders and reading choices.");
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
}

/**
 * The notices of the library page: a reset settings file and a setting that was not saved. Every state of the page
 * mounts it, also when there are no books, so the reader never misses the warning.
 */
export function LibraryNotices() {
  useRecoveredNotice();
  return <SettingsNotice />;
}
