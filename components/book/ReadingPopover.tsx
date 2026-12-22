"use client";

import type { ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { Segmented } from "@/components/ui";
import type { ReadingTheme } from "@/lib/shared/types";
import { controls, defaults } from "../reader/profile";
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
export function ReadingPopover({
  appearance,
  format,
  theme,
  onTheme,
  boldStarts,
  onBoldStarts,
  font,
  onPreviewFont,
  onFont,
  defaultOpen,
}: ReadingSettingsProps & { defaultOpen?: boolean }) {
  const { profile, update, custom, customize } = appearance;
  const original = format === "pdf" && !profile.reader;
  const slider = (key: keyof typeof controls) => {
    const [label, min, max, step, unit] = controls[key];
    return (
      <label key={key} className="grid grid-cols-[95px_1fr_52px] items-center text-label text-dim">
        {label}
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={profile[key]}
          className="w-full accent-current"
          onChange={(event) => update({ [key]: event.target.valueAsNumber })}
        />
        <span className="text-right tabular-nums text-paper">
          {profile[key]}
          {unit}
        </span>
      </label>
    );
  };
  return (
    <Popover defaultOpen={defaultOpen} onOpenChange={(open) => open || onPreviewFont(undefined)}>
      <PopoverTrigger aria-label="Reading settings" title="Reading settings" className={SETTINGS_TRIGGER_CLASS}>
        Aa
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={12}
        initialFocus="input[type=checkbox]"
        aria-label="Reading settings"
        className="pop z-[60] flex max-h-[80dvh] w-[332px] overflow-y-auto max-w-[calc(100vw-24px)] flex-col gap-3 rounded-lg bg-panel-raised p-3 shadow-float outline-none"
      >
        <div className="flex items-center justify-between border-b border-line pb-2 text-label text-fog">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={custom} onChange={(e) => customize(e.target.checked)} />
            This document only
          </label>
          <button
            className="text-paper hover:underline"
            onClick={() => (custom ? customize(false) : update({ ...defaults, font: null, theme: "auto" }))}
          >
            {custom ? "Use defaults" : "Reset"}
          </button>
        </div>
        {format === "pdf" && (
          <Setting label="PDF view">
            <Segmented
              label="PDF view"
              options={[
                { value: "reader", label: "Reader" },
                { value: "original", label: "Original" },
              ]}
              value={profile.reader ? "reader" : "original"}
              onChange={(v) => update({ reader: v === "reader" })}
            />
          </Setting>
        )}
        {original ? (
          <>
            <Setting label="Fit">
              <Segmented
                label="Fit PDF"
                options={[
                  { value: "width", label: "Width" },
                  { value: "page", label: "Page" },
                ]}
                value={profile.fitPage ? "page" : "width"}
                onChange={(v) => update({ fitPage: v === "page", zoom: 100 })}
              />
            </Setting>
            {slider("zoom")}
            <label className="flex items-center gap-2 text-label text-paper">
              <input type="checkbox" checked={profile.crop} onChange={(e) => update({ crop: e.target.checked })} />
              Trim blank margins
            </label>
          </>
        ) : (
          <>
            {slider("size")}
            {slider("leading")}
            {slider("gap")}
            {slider("width")}
            <Setting label="Page">
              <Segmented label="Page colours" options={THEMES} value={theme} onChange={onTheme} />
            </Setting>
            {format === "epub" && (
              <Setting label="Text">
                <Segmented
                  label="Text style"
                  options={TEXT_STYLES}
                  value={boldStarts ? "bold-starts" : "normal"}
                  onChange={(style) => onBoldStarts(style === "bold-starts")}
                />
              </Setting>
            )}
            <div className="flex flex-col gap-2 border-t border-line pt-3">
              <span className="text-label text-dim">Font</span>
              <FontPicker font={font} onPreview={onPreviewFont} onChoose={onFont} />
            </div>
          </>
        )}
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
