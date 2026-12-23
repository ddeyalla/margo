import { ChevronDown, Sparkles } from "lucide-react";
import { CODEX_DEFAULT_MODEL, DEFAULT_MODEL_LABEL, TUTOR_MODELS } from "@/lib/shared/models";
import type { AppSettings, ProviderId, ProviderInfo } from "@/lib/shared/types";

/* The pill that names the tutor. The plain button and the menu's trigger both use it, so the page looks the same
   before and after the menu loads. */

export interface ProviderPickerProps {
  providers: ProviderInfo[] | null;
  current: ProviderId | null;
  onSelect(id: ProviderId): void;
  models: AppSettings["models"];
  onModel(id: ProviderId, model: string | null): void;
}

export const TRIGGER_CLASS =
  "press flex h-8 min-w-0 max-w-full items-center gap-1.5 rounded-sm bg-tint px-2.5 text-label text-fog outline-none transition-colors duration-[var(--duration-base)] hover:bg-tint-strong hover:text-paper focus-visible:outline-2 focus-visible:outline-accent data-[open]:bg-tint-strong data-[open]:text-paper";

/** The words on the pill: the tutor and its model. */
export const pillLabel = ({ providers, current, models }: Pick<ProviderPickerProps, "providers" | "current" | "models">): string => {
  const active = providers?.find((p) => p.id === current) ?? null;
  const choices = current ? TUTOR_MODELS[current] : undefined;
  const model = current ? models[current] : undefined;
  const modelLabel = current === "codex" && (!model || model === CODEX_DEFAULT_MODEL)
    ? DEFAULT_MODEL_LABEL.codex
    : choices?.find((m) => m.id === model)?.label;
  return providers === null ? "Checking…" : active ? [active.label, modelLabel].filter(Boolean).join(" · ") : "No tutor";
};

export function PillBody({ label }: { label: string }) {
  return (
    <>
      <Sparkles size={12} aria-hidden className="shrink-0 text-dim" />
      <span className="flex-1 truncate text-left">{label}</span>
      <ChevronDown size={11} aria-hidden className="shrink-0 text-dim" />
    </>
  );
}
