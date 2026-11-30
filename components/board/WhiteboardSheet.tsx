"use client";

import type { ComponentType } from "react";
import { Spinner } from "@/components/ui";
import { createLoader, useLoader } from "@/components/ui/lazyLoad";
import type { WhiteboardProps } from "./Whiteboard";

export { OpenAsBoard, type DiagramBoards } from "./diagramBoards";

/* Excalidraw is large; the book loads it the first time a board is opened. A failed load shows a notice, never an
   error page, and the next time a board opens the load runs again. */
const loadWhiteboard = createLoader<ComponentType<WhiteboardProps>>(() => import("./Whiteboard").then((m) => m.default));

/** A chapter's whiteboard over the book. */
export function WhiteboardSheet(props: WhiteboardProps) {
  const { value: Whiteboard, failed } = useLoader(loadWhiteboard);
  if (Whiteboard) return <Whiteboard {...props} />;
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-page px-6 text-center text-label text-dim">
      {failed ? "The whiteboard could not load. Close this board and open it again." : <Spinner />}
    </div>
  );
}
