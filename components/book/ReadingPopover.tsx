"use client";

import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { Segmented } from "@/components/ui";
import type { ReadingTheme } from "@/lib/shared/types";
import { FontPicker } from "./FontPicker";
import { SETTINGS_TRIGGER_CLASS, type ReadingSettingsProps } from "./readingSettingsParts";

const THEMES: { value: ReadingTheme; label: string; title?: string }[] = [
  { value: "auto", label: "Auto", title: "Match the app's light or dark theme" },
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
];

const TEXT_STYLES: { value: "normal" | "bold-starts"; label: string; title?: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "bold-starts", label: "Bold starts", title: "Bionic-style reading: bolds the start of each word" },
];

/**
 * The popover behind the "Aa" button. It loads after the page: `ReadingSettings` shows the plain button until then.
 * A font previewed but not chosen goes away when the popover closes, by Esc or otherwise.
 */
export function ReadingPopover({ theme, onTheme, boldStarts, onBoldStarts, font, onPreviewFont, onFont, defaultOpen }: ReadingSettingsProps & { defaultOpen?: boolean }) {
  return (
    <Popover defaultOpen={defaultOpen} onOpenChange={(open) => open || onPreviewFont(undefined)}>
      <PopoverTrigger
        aria-label="Reading settings"
        title="Reading settings"
        className={SETTINGS_TRIGGER_CLASS}
      >
        Aa
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={12}
        initialFocus="[data-font-search]"
        aria-label="Reading settings"
        className="pop z-[60] flex w-[300px] max-w-[calc(100vw-24px)] flex-col gap-3 rounded-lg bg-panel-raised p-3 shadow-float outline-none"
      >
        <Setting label="Page">
          <Segmented label="Page colours" options={THEMES} value={theme} onChange={onTheme} />
        </Setting>
        <Setting label="Text">
          <Segmented
            label="Text style"
            options={TEXT_STYLES}
            value={boldStarts ? "bold-starts" : "normal"}
            onChange={(style) => onBoldStarts(style === "bold-starts")}
          />
        </Setting>
        <div className="flex flex-col gap-2 border-t border-line pt-3">
          <span className="text-label text-dim">Font</span>
          <FontPicker font={font} onPreview={onPreviewFont} onChoose={onFont} />
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-label text-dim">{label}</span>
      {children}
    </div>
  );
}
