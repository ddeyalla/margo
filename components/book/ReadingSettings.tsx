"use client";

import { createLoader } from "@/components/ui/lazyLoad";
import { deferTrigger, shellHandlers, type ShellProps } from "@/components/ui/lazyView";
import { SETTINGS_TRIGGER_CLASS, type ReadingSettingsProps } from "./readingSettingsParts";

/* The EPUB's reading settings behind one "Aa" button, the way Apple Books groups them. The button is on screen at
   first paint, the popover is not. The popover code loads when the browser is idle, or when the pointer or the
   focus reaches the button. A click before it has loaded opens the popover as soon as it is ready. */

const loadPopover = createLoader(() => import("./ReadingPopover").then((m) => m.ReadingPopover));

function PlainButton(props: ReadingSettingsProps & ShellProps) {
  return (
    <button type="button" aria-label="Reading settings" title={props.failed ? "The settings did not load. Click to try again." : "Reading settings"} aria-haspopup="dialog" aria-expanded={false} className={SETTINGS_TRIGGER_CLASS} {...shellHandlers(props)}>
      Aa
    </button>
  );
}

export const ReadingSettings = deferTrigger(loadPopover, PlainButton);
