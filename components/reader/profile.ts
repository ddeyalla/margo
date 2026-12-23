import { isReadingFont, isReadingTheme, type ReadingFont, type ReadingTheme } from "@/lib/shared/types";

export const defaults = {
  size: 20,
  leading: 1.65,
  gap: 0.85,
  width: 710,
  reader: true,
  crop: true,
  fitPage: false,
  zoom: 100,
};

export type Layout = typeof defaults;
export type Profile = Layout & { font: ReadingFont; theme: ReadingTheme };

export const controls = {
  size: ["Text size", 14, 36, 1, "px"],
  leading: ["Line height", 1.2, 2.2, 0.05, ""],
  gap: ["Paragraph gap", 0, 2, 0.05, "em"],
  width: ["Column width", 420, 1100, 10, "px"],
  zoom: ["Zoom", 50, 250, 10, "%"],
} as const;

export function parseProfile(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (!p || !isReadingFont(p.font) || !isReadingTheme(p.theme)) return null;
    for (const key of ["reader", "crop", "fitPage", "zoom", "size", "gap", "width", "leading"] as const) {
      if (typeof defaults[key] === "boolean") {
        if (typeof p[key] !== "boolean") return null;
      } else {
        const [, min, max] = controls[key as keyof typeof controls];
        if (!Number.isFinite(p[key]) || p[key] < min || p[key] > max) return null;
      }
    }
    return p;
  } catch {
    return null;
  }
}
