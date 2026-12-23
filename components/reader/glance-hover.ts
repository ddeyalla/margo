import { selectedRange } from "./dom";

export interface GlanceHoverOptions {
  /** Element or document receiving mousemove, mouseleave, contextmenu, and pointerdown events. */
  surface: Document | HTMLElement;
  /** Event target receiving Alt keydown/keyup events (usually `window` or the iframe `Document`). */
  keyTarget: Window | Document;
  /** Returns whether glance mode (⌘⇧G) is currently active. */
  glanceMode(): boolean;
  /** Returns true if a text selection is active and right-click should not trigger a glance. */
  hasSelection(): boolean;
  /** Optional quick check for pre-annotated dotted terms on Alt-hover. Return true if handled. */
  onDottedMove?(target: EventTarget | null): boolean;
  /** Look up and emit a glance at viewport coordinates `(x, y)`. Return the glanced term if emitted, else null. */
  glanceAtPoint(x: number, y: number, target: EventTarget | null, lastTerm: string | null): string | null;
  /** Clear the currently shown glance. */
  clearGlance(): void;
  /** Optional predicate to ignore mousemove/Alt when another modifier (e.g. Ctrl for citations) is held. */
  ignoreEvent?(event: MouseEvent | KeyboardEvent): boolean;
}

/**
 * Shared hover-glance listener used by both EPUB and Markdown readers:
 * Option/Alt + hover, glance mode (⌘⇧G) dwell, and right-click on a word.
 */
export function attachGlanceHover(options: GlanceHoverOptions): () => void {
  const { surface, keyTarget, glanceMode, hasSelection, onDottedMove, glanceAtPoint, clearGlance, ignoreEvent } = options;
  let disposed = false;
  let dwell: ReturnType<typeof setTimeout> | undefined;
  let glanced: string | null = null;
  let pointer: { x: number; y: number; target: EventTarget | null } | null = null;

  const triggerAt = (x: number, y: number, target: EventTarget | null): boolean => {
    const term = glanceAtPoint(x, y, target, glanced);
    if (!term) return false;
    glanced = term;
    return true;
  };

  const onMouseMove = (event: Event) => {
    const e = event as MouseEvent;
    clearTimeout(dwell);
    pointer = { x: e.clientX, y: e.clientY, target: e.target };
    if (ignoreEvent?.(e)) return;
    if (e.altKey) {
      if (onDottedMove?.(e.target)) {
        const term = glanceAtPoint(e.clientX, e.clientY, e.target, glanced);
        if (term) glanced = term;
        return;
      }
      const { clientX, clientY, target } = e;
      dwell = setTimeout(() => !disposed && triggerAt(clientX, clientY, target), 120);
    } else if (glanceMode()) {
      const { clientX, clientY, target } = e;
      const delay = onDottedMove?.(e.target) ? 180 : 400;
      dwell = setTimeout(() => !disposed && triggerAt(clientX, clientY, target), delay);
    }
  };

  const onMouseLeave = () => {
    clearTimeout(dwell);
    pointer = null;
  };

  const onKeyDown = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.key === "Alt" && !ignoreEvent?.(e) && !e.repeat && pointer) {
      triggerAt(pointer.x, pointer.y, pointer.target);
    }
  };

  const onKeyUp = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.key !== "Alt" || glanceMode()) return;
    clearTimeout(dwell);
    glanced = null;
    clearGlance();
  };

  const onContextMenu = (event: Event) => {
    const e = event as MouseEvent;
    if (hasSelection()) return;
    if (triggerAt(e.clientX, e.clientY, e.target)) e.preventDefault();
  };

  const onPointerDown = () => {
    if (!glanced) return;
    glanced = null;
    clearGlance();
  };

  surface.addEventListener("mousemove", onMouseMove, { passive: true });
  surface.addEventListener("mouseleave", onMouseLeave);
  keyTarget.addEventListener("keydown", onKeyDown);
  keyTarget.addEventListener("keyup", onKeyUp);
  surface.addEventListener("contextmenu", onContextMenu);
  surface.addEventListener("pointerdown", onPointerDown, { passive: true });

  return () => {
    disposed = true;
    clearTimeout(dwell);
    surface.removeEventListener("mousemove", onMouseMove);
    surface.removeEventListener("mouseleave", onMouseLeave);
    keyTarget.removeEventListener("keydown", onKeyDown);
    keyTarget.removeEventListener("keyup", onKeyUp);
    surface.removeEventListener("contextmenu", onContextMenu);
    surface.removeEventListener("pointerdown", onPointerDown);
  };
}

export const hasDocumentSelection = (doc: Document) => Boolean(selectedRange(doc));
