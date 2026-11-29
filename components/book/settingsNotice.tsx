"use client";

import { useEffect, useRef } from "react";
import { CircleAlert } from "lucide-react";
import { createStore, useStore } from "@/components/ui/store";

/** How long the notice stays. */
const NOTICE_MS = 5000;

/* An object, so the same text shown twice is two notices, each with its own timer. */
const message = createStore<{ text: string } | null>(null);

/**
 * Saves a setting or a book's state and tells the reader when it was not saved. Returns true when it was saved.
 * `save` is one of the patch helpers in lib/client/api. They never throw and give a Response.
 */
export async function saved(save: () => Promise<Response>, what: string): Promise<boolean> {
  const result = await save();
  if (result.ok) return true;
  message.set({ text: `Could not save ${what}. It will be as before when you reopen.` });
  return false;
}

/** Shows a short notice that goes away by itself. */
export function notify(text: string) {
  message.set({ text });
}

/** A short notice for a setting that was not saved. It goes away by itself. */
export function SettingsNotice() {
  const notice = useStore(message, (value) => value);
  const text = notice?.text;
  const box = useRef<HTMLDivElement>(null);
  /* A popover sits on the top layer, above a modal dialog that is open. A fixed box would be hidden behind it. */
  useEffect(() => {
    const element = box.current;
    if (!notice || !element) return;
    try {
      if (!element.matches(":popover-open")) element.showPopover();
    } catch {
      /* No popover support: the box stays a fixed box. */
    }
  }, [notice]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => message.set(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);
  if (!text) return null;
  return (
    <div
      ref={box}
      popover="manual"
      role="alert"
      className="animate-rise fixed inset-auto bottom-14 left-1/2 z-40 m-0 flex overflow-visible border-0 w-max max-w-[min(520px,calc(100%-24px))] -translate-x-1/2 items-center gap-2 rounded-full bg-panel-raised px-3.5 py-2 text-label text-fog shadow-float"
    >
      <CircleAlert aria-hidden className="size-3.5 shrink-0 text-warn" />
      <p className="min-w-0">{text}</p>
    </div>
  );
}
