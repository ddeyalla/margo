"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createStore, useStore } from "@/components/ui/store";
import { takeLines } from "@/lib/client/chat";
import type { LessonEvent, LessonOutline, LessonRequest, LessonResult } from "@/lib/shared/lesson-build";

interface Section {
  heading: string;
  body?: string;
  revising?: boolean;
  revised?: boolean;
}

export interface Build {
  request: LessonRequest;
  progress: string;
  outline?: LessonOutline;
  sections: Section[];
  result?: LessonResult;
  error?: string;
}

async function* readEvents(request: LessonRequest, signal: AbortSignal): AsyncGenerator<LessonEvent> {
  const response = await fetch("/api/courses/compile", {
    method: "POST", headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
    body: JSON.stringify({ ...request, preview: true }), signal,
  });
  if (!response.ok || !response.headers.get("Content-Type")?.includes("application/x-ndjson")) {
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.resourceId) throw new Error(result?.error || "Could not create the lesson. Try again.");
    yield result;
    return;
  }
  if (!response.body) throw new Error("Could not reach Margo. Try again.");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    for (;;) {
      const { value, done } = await reader.read();
      const { lines, rest } = takeLines(buffer + (done ? "\n" : value));
      buffer = rest;
      for (const line of lines) yield JSON.parse(line);
      if (done) throw new Error("Lesson preparation was interrupted. Try again.");
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function update(build: Build, event: LessonEvent): Build {
  if ("error" in event) return { ...build, progress: "", error: event.error };
  if ("resourceId" in event) return { ...build, progress: "", result: event };
  if ("progress" in event) return { ...build, progress: event.progress };
  if ("outline" in event) return { ...build, outline: event.outline };
  if ("headings" in event) return { ...build, sections: event.headings.map((heading) => ({ heading })) };
  const sections = build.sections.map((s, index) => {
    if ("revising" in event) return event.revising.includes(index) ? { heading: s.heading, revising: true } : s;
    return index === event.section.index ? { heading: s.heading, body: event.section.body, revised: s.revising } : s;
  });
  return { ...build, sections };
}

const key = "margo.lesson-request";

// Only the original request survives reload. A learner must choose Resume to spend another tutor call.
function remember(request?: LessonRequest) {
  try {
    if (request) sessionStorage.setItem(key, JSON.stringify(request));
    else sessionStorage.removeItem(key);
  } catch { /* Checkpoints are also available by submitting the topic again. */ }
}

function createSession() {
  const store = createStore<Build | null>(null);
  let active: AbortController | null = null;
  let scrollTop = 0;

  async function start(request: LessonRequest) {
    if (active) return;
    const controller = new AbortController();
    active = controller;
    if (store.get()?.request !== request) scrollTop = 0;
    let build: Build = { request, progress: "Preparing lesson…", sections: [] };
    store.set(build);
    remember(request);
    try {
      for await (const event of readEvents(request, controller.signal)) {
        if (controller.signal.aborted) return;
        build = update(build, event);
        if (build.result) remember();
        if (build.error || build.result) active = null;
        store.set(build);
        if (build.error || build.result) return;
      }
    } catch (cause) {
      if (controller.signal.aborted) return;
      active = null;
      const error = cause instanceof Error && !(cause instanceof SyntaxError)
        ? cause.message : "Could not reach Margo. Try again.";
      store.set({ ...build, progress: "", error });
    }
  }

  function pause() {
    active?.abort();
    active = null;
    const build = store.get();
    if (build?.progress) store.set({ ...build, progress: "" });
  }

  function restore() {
    if (store.get()) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
      if (!saved) return;
      const request = typeof saved.goal === "string" ? { goal: saved.goal }
        : typeof saved.courseId === "string" && Number.isSafeInteger(saved.index)
          ? { courseId: saved.courseId, index: saved.index } : null;
      if (request) store.set({ request, progress: "", sections: [] });
    } catch { /* No usable request in this window. */ }
  }

  return {
    store, start, pause, restore,
    getScroll: () => scrollTop,
    saveScroll: (value: number) => { scrollTop = value; },
    dismiss() {
      pause();
      remember();
      store.set(null);
    },
  };
}

const Context = createContext<ReturnType<typeof createSession> | null>(null);

/** The layout keeps the single stream alive across client-side navigation in this window. */
export function LessonBuildProvider({ children }: { children: ReactNode }) {
  const [session] = useState(createSession);
  useEffect(() => {
    session.restore();
    return session.pause;
  }, [session]);
  return <Context value={session}>{children}</Context>;
}

export function useLessonBuild() {
  const session = useContext(Context);
  if (!session) throw new Error("Missing lesson build provider.");
  const build = useStore(session.store, (state) => state);
  return { ...session, build };
}
