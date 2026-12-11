"use client";

import { createContext, useContext, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { X } from "lucide-react";
import clsx from "clsx";
import { isTextEntry } from "@/lib/client/keys";
import { IconButton } from ".";

/** The element that has focus now, or null. Read it before a dialog's own field can take focus. */
export const focusedElement = (): HTMLElement | null => (typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null);

/** Lets a loading shell and the real modal that replaces it share the element that had focus before either mounted. */
const ModalOpenerContext = createContext<HTMLElement | null | undefined>(undefined);

/**
 * Captures the focused element once on mount and shares it with any `BookModal` inside.
 * Use around a modal that swaps from a loading shell to its real view, so closing returns focus to the real opener.
 * Nested wrappers keep an outer opener if one is already set.
 */
export function ModalOpener({ children }: { children: ReactNode }) {
  const outer = useContext(ModalOpenerContext);
  const [captured] = useState(() => (outer !== undefined ? outer : focusedElement()));
  const opener = outer !== undefined ? outer : captured;
  return <ModalOpenerContext value={opener}>{children}</ModalOpenerContext>;
}

/**
 * A modal `<dialog>` on the top layer from the moment it mounts. The browser traps focus in it and closes it
 * on Escape; a click on the backdrop closes it too, unless `lightDismiss` is off. Unmount it to take it away.
 */
export function ModalDialog({
  onClose,
  lightDismiss = true,
  shown = true,
  opener: givenOpener,
  ...props
}: Omit<ComponentProps<"dialog">, "ref" | "open" | "onClose" | "onClick"> & {
  onClose(): void;
  lightDismiss?: boolean;
  /** Off keeps the dialog mounted, with its state, but takes it off the top layer. Only one modal is ever open. */
  shown?: boolean;
  /** Where focus goes back to on close. Pass it when a field mounts before this dialog does. Without it, the focused element at the first render. */
  opener?: HTMLElement | null;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  /* What had focus before the dialog mounted, read before a field inside it can take focus. */
  const [opener] = useState(() => (givenOpener !== undefined ? givenOpener : focusedElement()));

  /* Set when a press began and ended on the backdrop. A drag that crosses between the backdrop and the dialog does not close it, in either direction. */
  const pressOnBackdrop = useRef(false);
  const releaseOnBackdrop = useRef(false);
  /* Set while an IME composes text: its Escape ends the composition and does not close the dialog. */
  const composing = useRef(false);
  /* Set when this code closes the dialog on purpose, so the close event does not call onClose. */
  const hiding = useRef(false);

  /* No close() on cleanup: its close event would call onClose after a remount. Unmounting takes the dialog off the top layer anyway. */
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!shown) {
      if (dialog.open) {
        hiding.current = true;
        dialog.close();
      }
      return;
    }
    if (dialog.open) return;
    /* Opening moves focus to the dialog's first control. A field that took focus as it mounted keeps it, and a
       dialog that can hold focus itself takes it, so a key meant for the dialog never presses a button. */
    const held = dialog.contains(document.activeElement) ? document.activeElement : null;
    dialog.showModal();
    /* React's autoFocus runs while the dialog is still closed, so it does nothing. A field marked data-autofocus takes focus here. */
    const wanted = held instanceof HTMLElement ? held : dialog.querySelector<HTMLElement>("[data-autofocus]");
    if (wanted) wanted.focus();
    else if (dialog.hasAttribute("tabindex")) dialog.focus();
    return () => {
      /* An unmounted dialog gives no focus back. Wait one task: a remount in development keeps the dialog in the page. */
      queueMicrotask(() => {
        if (dialog.isConnected || !opener?.isConnected) return;
        const now = document.activeElement;
        if (!now || now === document.body) opener.focus({ preventScroll: true });
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the opener never changes
  }, [shown]);

  return (
    <dialog
      ref={ref}
      {...props}
      style={shown ? props.style : { ...props.style, display: "none" }}
      onClose={() => {
        if (hiding.current) hiding.current = false;
        else onClose();
      }}
      onCancel={(event) => {
        if (composing.current) event.preventDefault();
        else props.onCancel?.(event);
      }}
      onKeyDownCapture={(event) => {
        composing.current = event.nativeEvent.isComposing || event.keyCode === 229;
        props.onKeyDownCapture?.(event);
      }}
      onKeyUpCapture={(event) => {
        composing.current = false;
        props.onKeyUpCapture?.(event);
      }}
      onPointerDown={(event) => {
        pressOnBackdrop.current = event.target === event.currentTarget;
        props.onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        releaseOnBackdrop.current = event.target === event.currentTarget;
        props.onPointerUp?.(event);
      }}
      onClick={(event) => {
        if (lightDismiss && event.target === event.currentTarget && pressOnBackdrop.current && releaseOnBackdrop.current) onClose();
        pressOnBackdrop.current = false;
        releaseOnBackdrop.current = false;
      }}
    />
  );
}

/**
 * A short turn away from the book that ends back at the same place: a question to answer, cards to review, a
 * chapter's test. It sits over the book, which stays where it was behind it, and is as tall as what it holds, up to
 * most of the window. `veiled` blurs what is behind, for a turn that asks the reader to recall what the page says.
 * Escape, the close button and a click outside all end in `onClose`, which is where anything unfinished is saved.
 */
export function BookModal({
  label,
  heading,
  closeLabel,
  veiled = false,
  lightDismiss = true,
  typingKeepsEscape = false,
  shown = true,
  opener: givenOpener,
  onEscape,
  onClose,
  children,
}: {
  label: string;
  heading: ReactNode;
  closeLabel: string;
  veiled?: boolean;
  /** Off for a turn a stray click would lose, such as a test part-way through. */
  lightDismiss?: boolean;
  /** Escape pressed in a text field is left to the field. */
  typingKeepsEscape?: boolean;
  /** Off hides the modal and keeps what is inside it, such as answers typed so far. See ModalDialog. */
  shown?: boolean;
  /** Where focus goes back to on close. Falls back to `ModalOpener` when wrapped in one. */
  opener?: HTMLElement | null;
  /** Takes over Escape: the browser does not close the dialog, and this runs instead. For a close that can fail, such as a save. */
  onEscape?(): void;
  onClose(): void;
  children: ReactNode;
}) {
  const inheritedOpener = useContext(ModalOpenerContext);
  const opener = givenOpener !== undefined ? givenOpener : inheritedOpener;
  return (
    <ModalDialog
      aria-label={label}
      tabIndex={-1}
      lightDismiss={lightDismiss}
      shown={shown}
      opener={opener}
      onClose={onClose}
      onCancel={(event) => {
        const now = document.activeElement;
        /* A range input, such as the confidence rail, is not a text field: Escape still closes. */
        const range = now instanceof HTMLInputElement && now.type === "range";
        if (typingKeepsEscape && isTextEntry(now) && !range) event.preventDefault();
        else if (onEscape) {
          event.preventDefault();
          onEscape();
        }
      }}
      className={clsx(
        "mx-auto mt-[10vh] mb-auto flex max-h-[80vh] w-[min(680px,calc(100vw-32px))] flex-col overflow-hidden rounded-xl bg-page p-0 text-paper shadow-dialog outline-none backdrop:bg-scrim",
        veiled && "backdrop:backdrop-blur-md",
      )}
    >
      <div className="flex h-11 shrink-0 items-center gap-3 pl-5 pr-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">{heading}</div>
        <IconButton label={closeLabel} onClick={onClose}>
          <X />
        </IconButton>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-y-auto px-5 pb-6 pt-3">{children}</div>
    </ModalDialog>
  );
}
