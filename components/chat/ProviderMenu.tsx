"use client";

import clsx from "clsx";
import { Check } from "lucide-react";
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@ui-sdk/react/menu";
import { DEFAULT_MODEL_LABEL, TUTOR_MODELS } from "@/lib/shared/models";
import type { ProviderId, ProviderInfo } from "@/lib/shared/types";
import { PillBody, pillLabel, TRIGGER_CLASS, type ProviderPickerProps } from "./ProviderPillParts";

/** The radio value for "no model chosen"; the menu's values are strings. */
const DEFAULT = "default";

const STATUS_NOTE: Record<Exclude<ProviderInfo["status"], "ready">, string> = {
  "needs-auth": "Sign in required",
  missing: "Not installed",
  unavailable: "Unavailable",
};

const statusLine = (provider: ProviderInfo) =>
  provider.status === "ready"
    ? ["Ready", provider.version].filter(Boolean).join(" · ")
    : (provider.detail ?? STATUS_NOTE[provider.status]);

const itemClass =
  "flex min-h-8 cursor-default select-none items-start gap-2 rounded-sm px-2 py-1.5 text-label text-fog outline-none data-[highlighted]:bg-tint data-[highlighted]:text-paper data-[checked]:text-paper";

/**
 * The menu behind the tutor pill. It loads after the page: `ProviderPicker` shows the plain pill until then.
 * Providers that can't answer stay listed, disabled, with the reason. Both choices are saved for every book.
 */
export function ProviderMenu({ providers, current, onSelect, models, onModel, defaultOpen }: ProviderPickerProps & { defaultOpen?: boolean }) {
  const choices = current ? TUTOR_MODELS[current] : undefined;
  const model = current ? models[current] : undefined;
  const label = pillLabel({ providers, current, models });

  return (
    <Menu defaultOpen={defaultOpen}>
      <MenuTrigger aria-label={`Tutor: ${label}`} className={TRIGGER_CLASS}>
        <PillBody label={label} />
      </MenuTrigger>
      <MenuContent
        side="bottom"
        align="end"
        sideOffset={6}
        collisionPadding={12}
        className="pop z-[60] w-[280px] max-w-[calc(100vw-24px)] rounded-lg bg-panel-raised p-1 shadow-float outline-none"
      >
        <MenuRadioGroup value={current} onValueChange={(value) => value && onSelect(value as ProviderId)}>
          <MenuGroupLabel className="px-2 pb-1 pt-1.5 text-caption text-dim">Tutor</MenuGroupLabel>
          {providers === null ? <p className="px-2 py-3 text-label text-dim">Checking which tutors are available…</p> : null}
          {providers?.length === 0 ? <p className="px-2 py-3 text-label text-dim">No tutors found.</p> : null}
          {providers?.map((provider) => (
            <MenuRadioItem
              key={provider.id}
              value={provider.id}
              disabled={provider.status !== "ready"}
              closeOnSelect
              className={itemClass}
            >
              <span
                aria-hidden
                className={clsx(
                  "mt-[5px] size-1.5 shrink-0 rounded-full",
                  provider.status === "ready" ? "bg-live" : provider.status === "needs-auth" ? "bg-warn" : "bg-dim/60",
                )}
              />
              <span className={clsx("min-w-0 flex-1", provider.status !== "ready" && "opacity-60")}>
                <span className="block">{provider.label}</span>
                <span className="block text-caption leading-snug text-dim [overflow-wrap:anywhere]">{statusLine(provider)}</span>
              </span>
              <MenuItemIndicator className="mt-0.5 shrink-0">
                <Check size={13} aria-hidden />
              </MenuItemIndicator>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
        {current && choices ? (
          <>
            <MenuSeparator className="mx-1 my-1 h-px bg-line" />
            <MenuRadioGroup value={model ?? DEFAULT} onValueChange={(value) => onModel(current, value === DEFAULT ? null : (value as string))}>
              <MenuGroupLabel className="px-2 pb-1 pt-1.5 text-caption text-dim">Model</MenuGroupLabel>
              {[{ id: DEFAULT, label: DEFAULT_MODEL_LABEL[current] ?? "Default", note: null }, ...choices].map((choice) => (
                <MenuRadioItem key={choice.id} value={choice.id} closeOnSelect className={itemClass}>
                  <span className="min-w-0 flex-1">
                    <span className="block">{choice.label}</span>
                    {choice.note ? <span className="block text-caption leading-snug text-dim">{choice.note}</span> : null}
                  </span>
                  <MenuItemIndicator className="mt-0.5 shrink-0">
                    <Check size={13} aria-hidden />
                  </MenuItemIndicator>
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </>
        ) : null}
      </MenuContent>
    </Menu>
  );
}
