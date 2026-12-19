"use client";

import { usePathname } from "next/navigation";
import { Suspense, createContext, useContext, useEffect, useState, type ReactNode } from "react";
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
  if ("opening" in event) return { ...build, sections: [event.opening] };
  if ("headings" in event) return {
    ...build, sections: event.headings.map((heading, i) =>
      i === 0 && build.sections[0]?.heading === heading ? build.sections[0] : { heading }),
  };
  const sections = build.sections.map((s, index) => {
    if ("revising" in event) return event.revising.includes(index) ? { heading: s.heading, revising: true } : s;
    return index === event.section.index ? { heading: s.heading, body: event.section.body, revised: s.revising } : s;
  });
  return { ...build, sections };
}

export const PREPARE_NEXT_AT = 0.25;
const key = "margo.lesson-request";
const pausedKey = "margo.paused-next";

// Foreground requests are resumed explicitly after reload.
function remember(request?: LessonRequest) {
  try {
    if (request) sessionStorage.setItem(key, JSON.stringify(request));
    else sessionStorage.removeItem(key);
  } catch { /* Checkpoints are also available by submitting the topic again. */ }
}

export function matchesLesson(build: Build | null, courseId: string, index: number) {
  return !!build && "courseId" in build.request && build.request.courseId === courseId && build.request.index === index;
}

function createSession() {
  const store = createStore<Build | null>(null);
  const ahead = createStore<Build | null>(null);
  let active: { controller: AbortController; target: typeof store; source?: string } | null = null;
  let scrollTop = 0;

  // Only one request can run. Changing the target promotes its buffered text
  // and all future events without cancelling or starting a second request.
  async function run(request: LessonRequest, source?: string) {
    const job = { controller: new AbortController(), target: source ? ahead : store, source };
    active = job;
    let build: Build = { request, progress: "Preparing lesson…", sections: [] };
    job.target.set(build);
    try {
      for await (const event of readEvents(request, job.controller.signal)) {
        if (active !== job) return;
        build = update(build, event);
        if (build.result && job.target === store) remember();
        if (build.error || build.result) active = null;
        job.target.set(build);
        if (build.error || build.result) return;
      }
    } catch (cause) {
      if (active !== job) return;
      active = null;
      const error = cause instanceof Error && !(cause instanceof SyntaxError)
        ? cause.message : "Could not reach Margo. Try again.";
      job.target.set({ ...build, progress: "", error });
    }
  }

  function pause() {
    if (!active) return;
    const { controller, target } = active;
    active = null;
    controller.abort();
    const build = target.get();
    if (build?.progress) {
      target.set({ ...build, progress: "" });
      if (target === ahead) {
        try { sessionStorage.setItem(pausedKey, JSON.stringify(build.request)); } catch { /* In-memory pause still applies. */ }
      }
    }
  }

  function start(request: LessonRequest) {
    if (active?.target === store) return;
    if (store.get()?.request !== request) scrollTop = 0;
    const buffered = ahead.get();
    if ("courseId" in request) {
      try {
        if (sessionStorage.getItem(pausedKey) === JSON.stringify(request)) sessionStorage.removeItem(pausedKey);
      } catch { /* Session storage may be unavailable. */ }
    }
    if (buffered && "courseId" in request && matchesLesson(buffered, request.courseId, request.index)) {
      if (buffered.result || active) {
        if (active) active.target = store;
        remember(buffered.result ? undefined : request);
        store.set(buffered.result ? { ...buffered, sections: [] } : buffered);
        ahead.set(null);
        return;
      }
    }
    pause();
    ahead.set(null);
    remember(request);
    return run(request);
  }

  function prepare(courseId: string, index: number, source: string) {
    if (active || matchesLesson(ahead.get(), courseId, index) || matchesLesson(store.get(), courseId, index)) return;
    const request = { courseId, index };
    try {
      if (sessionStorage.getItem(pausedKey) === JSON.stringify(request)) {
        ahead.set({ request, sections: [], progress: "" });
        return;
      }
    } catch { /* Session storage may be unavailable. */ }
    void run(request, source);
  }

  function leave(path: string) {
    if (active?.target !== ahead || path === "/book/" + active.source) return;
    if (path === "/learn" && active.source === store.get()?.result?.resourceId) return;
    pause();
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
    store, ahead, start, pause, restore, prepare, leave,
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

function ReadingRoute({ session }: { session: ReturnType<typeof createSession> }) {
  const path = usePathname();
  useEffect(() => session.leave(path), [session, path]);
  return null;
}

/** The layout keeps the single stream alive across client-side navigation in this window. */
export function LessonBuildProvider({ children }: { children: ReactNode }) {
  const [session] = useState(createSession);
  useEffect(() => {
    session.restore();
    return session.pause;
  }, [session]);
  return <Context value={session}>
    <Suspense fallback={null}><ReadingRoute session={session} /></Suspense>
    {children}
  </Context>;
}

export function useLessonBuild() {
  const session = useContext(Context);
  if (!session) throw new Error("Missing lesson build provider.");
  const build = useStore(session.store, (state) => state);
  const ahead = useStore(session.ahead, (state) => state);
  return { ...session, build, ahead };
}
