"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import { ChevronDown, Minus, Plus } from "lucide-react";
import { cssFamily, fontLabel } from "../reader/fonts";
import { Segmented } from "@/components/ui";
import { controls, defaults } from "../reader/profile";
import { FontPicker } from "./FontPicker";
import { SETTINGS_TRIGGER_CLASS, type ReadingSettingsProps } from "./readingSettingsParts";

const THEMES = [
  { value: "auto", label: "Auto", sample: "bg-linear-to-r from-[#fbfaf7] from-50% to-[#232323] to-50% text-[#1f1f1f]" },
  { value: "light", label: "Light", sample: "bg-[#fbfaf7] text-[#1f1f1f]" },
  { value: "dark", label: "Dark", sample: "bg-[#232323] text-[#dcdcdc]" },
] as const;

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
  const fontButton = useRef<HTMLButtonElement>(null);
  const [fontsOpen, setFontsOpen] = useState(false);
  const original = format === "pdf" && !profile.reader;
  const face = { fontFamily: font ? cssFamily(font) : "var(--font-literata)" };
  const field = (key: keyof typeof controls) => (
    <ReadingField key={key} control={key} value={profile[key]} onCommit={(value) => update({ [key]: value })} />
  );
  return (
    <Popover defaultOpen={defaultOpen} onOpenChange={(open) => {
      if (!open) {
        setFontsOpen(false);
        onPreviewFont(undefined);
      }
    }}>
      <PopoverTrigger aria-label="Reading settings" title="Reading settings" className={SETTINGS_TRIGGER_CLASS}>
        Aa
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={12}
        initialFocus="content"
        aria-label="Reading settings"
        className="pop z-[60] flex max-h-[80dvh] w-[344px] max-w-[calc(100vw-24px)] flex-col gap-4 overflow-y-auto overscroll-contain rounded-lg bg-panel-raised p-4 text-body text-paper [&>*]:shrink-0 shadow-float outline-none"
      >
        {format === "pdf" && (
          <div className="[&>div]:h-8 [&_button]:h-7 [&_button]:flex-1">
            <Segmented
              label="PDF view"
              options={[
                { value: "reader", label: "Reader" },
                { value: "original", label: "Original" },
              ]}
              value={profile.reader ? "reader" : "original"}
              onChange={(v) => {
                setFontsOpen(false);
                onPreviewFont(undefined);
                update({ reader: v === "reader" });
              }}
            />
          </div>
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
            <Setting label="Zoom">{field("zoom")}</Setting>
            <label className="flex items-center gap-2 text-label text-paper">
              <input type="checkbox" checked={profile.crop} onChange={(e) => update({ crop: e.target.checked })} />
              Trim blank margins
            </label>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <button
                type="button"
                ref={fontButton}
                aria-label={`Font: ${fontLabel(font)}`}
                aria-expanded={fontsOpen}
                className="group flex h-10 min-w-0 flex-1 items-center justify-between gap-2 rounded-sm px-1 text-left hover:bg-tint"
                onClick={() => {
                  setFontsOpen(!fontsOpen);
                  onPreviewFont(undefined);
                }}
              >
                <span style={face} className="truncate text-[18px]">{fontLabel(font)}</span>
                <ChevronDown aria-hidden className="size-4 shrink-0 text-fog group-aria-expanded:rotate-180" />
              </button>
              {field("size")}
            </div>
            {fontsOpen && (
              <FontPicker
                font={font}
                onPreview={onPreviewFont}
                onChoose={(choice) => {
                  onFont(choice);
                  setFontsOpen(false);
                  fontButton.current?.focus();
                }}
              />
            )}
            <div role="group" aria-label="Page colours" className="grid grid-cols-3 gap-3">
              {THEMES.map(({ value, label, sample }) => (
                <button
                  key={value}
                  aria-pressed={theme === value}
                  onClick={() => onTheme(value)}
                  className="group flex flex-col gap-2 rounded-sm text-label text-fog hover:text-paper aria-pressed:text-paper"
                >
                  <span
                    aria-hidden
                    className={`flex h-12 w-full items-center justify-center rounded-sm text-[22px] ring-1 ring-inset ring-line-strong group-aria-pressed:outline-2 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-paper ${sample}`}
                    style={face}
                  >
                    <span className={value === "auto" ? "bg-linear-to-r from-[#1f1f1f] from-50% to-[#dcdcdc] to-50% bg-clip-text text-transparent" : ""}>
                      Aa
                    </span>
                  </span>
                  <span className="self-center">{label}</span>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {field("leading")}
              {field("gap")}
              {field("width")}
            </div>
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
          </>
        )}
        <div className="flex items-center justify-between border-t border-line pt-3 text-label text-fog">
          <label className="flex items-center gap-2">
            <input className="size-3.5 accent-paper" type="checkbox" checked={custom} onChange={(e) => customize(e.target.checked)} />
            This document only
          </label>
          <button
            className="rounded-xs text-paper hover:underline"
            onClick={() => (custom ? customize(false) : update({ ...defaults, font: null, theme: "auto" }))}
          >
            {custom ? "Use defaults" : "Reset"}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-fog">{label}</span>
      {children}
    </div>
  );
}

function ReadingField({ control, value, onCommit }: {
  control: keyof typeof controls;
  value: number;
  onCommit(value: number): void;
}) {
  const id = useId();
  const [label, min, max, step, unit] = controls[control];
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? String(value);
  const decimal = text.trim().replace(",", ".");
  const parsed = Number(decimal);
  const valid = /^(?:[0-9]+[.]?[0-9]*|[.][0-9]+)$/.test(decimal) && Number.isFinite(parsed);
  const commit = (next: number) => {
    const bounded = Math.max(min, Math.min(max, Number(next.toFixed(step < 1 ? 2 : 0))));
    if (bounded !== value) onCommit(bounded);
    setDraft(null);
  };

  const stepped = control === "size" || control === "zoom";
  const adjust = (direction: 1 | -1) => {
    const increase = direction === 1;
    const Icon = increase ? Plus : Minus;
    return (
      <button
        type="button"
        aria-label={`${increase ? "Increase" : "Decrease"} ${label.toLowerCase()}`}
        disabled={increase ? value >= max : value <= min}
        className="press grid size-9 place-items-center rounded-sm text-paper hover:bg-tint disabled:opacity-30"
        onClick={() => commit(value + direction * step)}
      >
        <Icon aria-hidden className="size-4" />
      </button>
    );
  };

  return (
    <div className={stepped ? "w-36 shrink-0" : "flex min-w-0 flex-col gap-1.5"}>
      {!stepped && <label htmlFor={id} className="text-label text-fog">{label}</label>}
      <div className="flex items-center rounded-sm bg-tint">
        {stepped && adjust(-1)}
        <label className="flex h-9 cursor-text min-w-0 flex-1 items-center justify-center gap-1 rounded-sm focus-within:ring-1 focus-within:ring-accent">
          <input
            id={id}
            type="text"
            inputMode={step < 1 ? "decimal" : "numeric"}
            aria-label={label}
            title={`${min}–${max}${unit}`}
            className="min-w-0 bg-transparent text-center font-medium tabular-nums text-paper outline-none"
            style={{ width: `${Math.max(text.length, 2)}ch`, maxWidth: "6ch" }}
            value={text}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => commit(valid ? parsed : value)}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") {
                event.stopPropagation();
                setDraft(null);
              } else if (event.key === "Enter") {
                event.currentTarget.blur();
              } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault();
                const delta = event.key === "ArrowUp" ? step : -step;
                commit((valid ? parsed : value) + delta);
              }
            }}
          />
          {unit && <span className="text-label text-fog">{unit}</span>}
        </label>
        {stepped && adjust(1)}
      </div>
    </div>
  );
}
