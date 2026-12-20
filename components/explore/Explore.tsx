"use client";

import dynamic from "next/dynamic";

// Keep the tokenizer vocabulary out of Home, the reader and server rendering.
export const Explore = dynamic(() => import("./Workspace"), {
  ssr: false, loading: () => <p role="status" className="p-6 text-fog">Opening the workspace…</p>,
});
