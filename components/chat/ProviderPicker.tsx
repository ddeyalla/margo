"use client";

import { createLoader } from "@/components/ui/lazyLoad";
import { deferTrigger, shellHandlers, type ShellProps } from "@/components/ui/lazyView";
import { PillBody, pillLabel, TRIGGER_CLASS, type ProviderPickerProps } from "./ProviderPillParts";

/* The tutor pill is on screen at first paint, the menu behind it is not. The pill shows at once as a plain button.
   The menu code loads when the browser is idle, or when the pointer or the focus reaches the pill. A click before
   it has loaded opens the menu as soon as it is ready. */

const loadMenu = createLoader(() => import("./ProviderMenu").then((m) => m.ProviderMenu));

function PlainPill({ providers, current, models, ...shell }: ProviderPickerProps & ShellProps) {
  const label = pillLabel({ providers, current, models });
  /* A click tries the load again. Say so, as the menu will not open until it works. */
  const retry = shell.failed ? "The menu did not load. Click to try again." : undefined;
  return (
    <button type="button" aria-label={retry ? `Tutor: ${label}. ${retry}` : `Tutor: ${label}`} title={retry} aria-haspopup="menu" aria-expanded={false} className={TRIGGER_CLASS} {...shellHandlers(shell)}>
      <PillBody label={label} />
    </button>
  );
}

export const ProviderPicker = deferTrigger(loadMenu, PlainPill);
