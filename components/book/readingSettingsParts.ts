import type { ReadingFont, ReadingTheme } from "@/lib/shared/types";

export interface ReadingSettingsProps {
  appearance: import("./useAppearance").Appearance;
  format: import("@/lib/shared/types").BookFormat;
  theme: ReadingTheme;
  onTheme(theme: ReadingTheme): void;
  boldStarts: boolean;
  onBoldStarts(on: boolean): void;
  font: ReadingFont;
  /** The font to show on the page for now, or undefined for the chosen one. */
  onPreviewFont(font: ReadingFont | undefined): void;
  onFont(font: ReadingFont): void;
}

/** The look of the "Aa" button. The plain button and the popover's trigger share it. */
export const SETTINGS_TRIGGER_CLASS =
  "press flex h-7 shrink-0 items-center justify-center rounded-sm px-2 font-reading text-callout leading-none text-dim outline-none transition-colors duration-[var(--duration-fast)] hover:bg-tint hover:text-paper focus-visible:outline-2 focus-visible:outline-accent data-[open]:bg-panel-raised data-[open]:text-paper data-[open]:shadow-chip";
