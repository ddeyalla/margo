"use client";

import { useRef, useState, useSyncExternalStore, type DragEvent } from "react";
import { prepareImage, uploadImage } from "@/lib/client/images";
import { MAX_IMAGES_PER_MESSAGE } from "@/lib/shared/attachments";
import type { BookId, ImageAttachment } from "@/lib/shared/types";
import { createKeyedStore, draftKey } from "./drafts";

/** An image waiting in the composer. */
export interface DraftImage {
  key: string;
  /** A local copy of the file, shown until the message is sent. */
  preview: string;
  state: { status: "uploading" } | { status: "ready"; attachment: ImageAttachment } | { status: "failed"; error: string };
}

const imageDrafts = createKeyedStore<DraftImage[]>();
const NONE: DraftImage[] = [];

/** Drops the images of a place whose thread is gone, and frees their local copies. */
export function dropImageDraft(bookId: BookId, place: string) {
  const key = draftKey(bookId, place);
  imageDrafts.get(key)?.forEach((image) => URL.revokeObjectURL(image.preview));
  imageDrafts.set(key, undefined);
}

/**
 * The images attached to the message being written in one place (`place`: the thread list, or one thread). Each one
 * is resized and uploaded as soon as it is added. They live outside the component, so they stay when the reader
 * opens another thread or tab; they are freed when the message is sent or the image is removed.
 */
export function useImageDraft(bookId: BookId, place: string) {
  const key = draftKey(bookId, place);
  const images = useSyncExternalStore(
    imageDrafts.subscribe,
    () => imageDrafts.get(key) ?? NONE,
    () => NONE,
  );
  const [notice, setNotice] = useState<string | null>(null);
  /* The store is read at each change, so two adds in one tick still count each other. */
  const stored = () => imageDrafts.get(key) ?? NONE;
  const update = (change: (images: DraftImage[]) => DraftImage[]) => {
    const next = change(stored());
    imageDrafts.set(key, next.length ? next : undefined);
  };

  const add = (files: File[]) => {
    const offered = files.filter((file) => file.type.startsWith("image/"));
    const room = MAX_IMAGES_PER_MESSAGE - stored().length;
    const taken = offered.slice(0, Math.max(0, room));
    setNotice(
      offered.length > taken.length
        ? `Up to ${MAX_IMAGES_PER_MESSAGE} images per message.`
        : offered.length < files.length
          ? "Only images can be attached."
          : null,
    );
    for (const file of taken) {
      const imageKey = crypto.randomUUID();
      update((list) => [...list, { key: imageKey, preview: URL.createObjectURL(file), state: { status: "uploading" } }]);
      const settle = (state: DraftImage["state"]) => update((list) => list.map((image) => (image.key === imageKey ? { ...image, state } : image)));
      prepareImage(file)
        .then((prepared) => uploadImage(bookId, prepared))
        .then(
          (attachment) => settle({ status: "ready", attachment }),
          (error: unknown) => settle({ status: "failed", error: error instanceof Error ? error.message : "This image could not be attached." }),
        );
    }
  };

  const remove = (imageKey: string) => {
    const removed = stored().find((image) => image.key === imageKey);
    if (removed) URL.revokeObjectURL(removed.preview);
    update((list) => list.filter((image) => image.key !== imageKey));
    setNotice(null);
  };

  const clear = () => {
    stored().forEach((image) => URL.revokeObjectURL(image.preview));
    update(() => []);
    setNotice(null);
  };

  return {
    images,
    ready: images.flatMap((image) => (image.state.status === "ready" ? [image.state.attachment] : [])),
    uploading: images.some((image) => image.state.status === "uploading"),
    failed: images.some((image) => image.state.status === "failed"),
    /** Why the last add took fewer files than offered, or null. */
    notice,
    add,
    remove,
    clear,
  };
}

export type ImageDraft = ReturnType<typeof useImageDraft>;

const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes("Files");

/** Lets files be dropped anywhere on an element. `over` is true while files are dragged over it. */
export function useFileDrop(onFiles: (files: File[]) => void, enabled: boolean) {
  const [over, setOver] = useState(false);
  /* dragenter and dragleave fire for every child crossed; count them so the highlight doesn't flicker. */
  const depth = useRef(0);

  const accepts = (event: DragEvent) => {
    if (!enabled || !carriesFiles(event)) return false;
    event.preventDefault();
    return true;
  };

  return {
    over,
    handlers: {
      onDragEnter(event: DragEvent) {
        if (!accepts(event)) return;
        depth.current += 1;
        setOver(true);
      },
      onDragOver(event: DragEvent) {
        if (accepts(event)) event.dataTransfer.dropEffect = "copy";
      },
      onDragLeave(event: DragEvent) {
        if (!accepts(event)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      },
      onDrop(event: DragEvent) {
        if (!accepts(event)) return;
        depth.current = 0;
        setOver(false);
        onFiles([...event.dataTransfer.files]);
      },
    },
  };
}
