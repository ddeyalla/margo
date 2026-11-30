import type { BookId, ImageAttachment } from "@/lib/shared/types";
import { createKeyedStore, draftKey } from "./drafts";

/* The images waiting in the composers. The book page frees them when a thread goes, so the store lives apart from
   the hook that fills it, and the hook's code loads with the tutor panel. */

/** An image waiting in the composer. */
export interface DraftImage {
  key: string;
  /** A local copy of the file, shown until the message is sent. */
  preview: string;
  state: { status: "uploading" } | { status: "ready"; attachment: ImageAttachment } | { status: "failed"; error: string };
}

export const imageDrafts = createKeyedStore<DraftImage[]>();
export const NONE: DraftImage[] = [];

/** Drops the images of a place whose thread is gone, and frees their local copies. */
export function dropImageDraft(bookId: BookId, place: string) {
  const key = draftKey(bookId, place);
  imageDrafts.get(key)?.forEach((image) => URL.revokeObjectURL(image.preview));
  imageDrafts.set(key, undefined);
}
