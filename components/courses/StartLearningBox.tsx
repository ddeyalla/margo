"use client";

import { useEffect } from "react";
import type { PlaceStore } from "@/components/book/place";
import { useStore } from "@/components/ui/store";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { Spinner } from "@/components/ui";
import { matchesLesson, PREPARE_NEXT_AT, useLessonBuild } from "./LessonBuild";

export function StartLearningBox({ initialGoal = "" }: { initialGoal?: string }) {
  const router = useRouter();
  const { build, start, dismiss } = useLessonBuild();
  const busy = !!build?.progress;
  const topic = build && "goal" in build.request ? build.request.goal : "";
  const title = build?.outline?.lessons[build.outline.index] || topic || "Lesson";
  return (
    <form className="mx-auto mb-14 max-w-2xl" onSubmit={(event) => {
      event.preventDefault();
      const goal = String(new FormData(event.currentTarget).get("q") ?? "").trim();
      if (!goal || busy) return;
      void start({ goal });
      router.push("/learn");
    }}>
      <label htmlFor="learn-topic" className="mb-5 block text-center font-reading text-[clamp(26px,4vw,38px)] leading-tight tracking-tight text-paper">
        What do you want to learn?
      </label>
      <div className="flex items-center gap-2 rounded-2xl bg-panel p-2 pl-5 shadow-canvas ring-1 ring-line-strong focus-within:ring-accent">
        <input id="learn-topic" name="q" defaultValue={initialGoal || (build?.result ? "" : topic)} required pattern=".*\S.*" maxLength={600}
          placeholder="Enter a topic, question or link" autoComplete="off" readOnly={busy}
          className="h-10 min-w-0 flex-1 bg-transparent text-base text-paper outline-none placeholder:text-dim" />
        <button disabled={busy} aria-label={busy ? "Preparing lesson" : "Start learning"} className="press flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent hover:bg-accent/90">
          {busy ? <Spinner /> : <ArrowRight className="size-5" />}
        </button>
      </div>
      <div className="mt-4 text-center text-body">
        <Link href="/explore" prefetch={false} className="text-fog hover:text-paper hover:underline">
          Explore how language models work or bring your own topic →
        </Link>
      </div>
      {build && (
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-panel px-4 py-3 text-body shadow-chip">
          <Link href="/learn" className="min-w-0 flex-1">
            <span className="block truncate font-medium text-paper">{title}</span>
            <span role="status" className="text-fog">{build.progress || (build.result ? "Lesson ready" : "Lesson paused")}</span>
            {build.error && <span role="alert" className="block text-danger">{build.error}</span>}
          </Link>
          <Link href="/learn" className="shrink-0 font-medium text-paper hover:underline">
            {busy ? "View lesson" : build.result ? "Read lesson" : "Resume"} →
          </Link>
          {!busy && <button type="button" onClick={dismiss} aria-label="Dismiss lesson status" className="p-1 text-dim hover:text-paper"><X className="size-4" /></button>}
        </div>
      )}
    </form>
  );
}

interface LessonLink {
  courseId: string;
  index: number;
  label: string;
}

/** Only the reader subscribes to the threshold. Browsing a course list never starts a lesson. */
export function ReaderNextLesson({ spot, source, ...link }: LessonLink & { spot: PlaceStore; source: string }) {
  const { prepare, build } = useLessonBuild();
  const reached = useStore(spot, (value) => (value?.position.fraction ?? 0) >= PREPARE_NEXT_AT);
  const { courseId, index } = link;
  useEffect(() => {
    if (reached && !build?.progress) prepare(courseId, index, source);
  }, [reached, build?.progress, courseId, index, source, prepare]);
  return <GenerateLesson {...link} />;
}

export function GenerateLesson({ courseId, index, label }: LessonLink) {
  const router = useRouter();
  const { build, start, ahead, pause } = useLessonBuild();
  const same = matchesLesson(build, courseId, index);
  const buffered = matchesLesson(ahead, courseId, index) ? ahead : null;
  const action = "press rounded-md bg-panel-raised px-3 py-1.5 text-body font-medium text-paper shadow-chip hover:bg-panel-hover";
  const ready = same ? build?.result : buffered?.result;
  if (ready) return <Link className={action} href={`/book/${ready.resourceId}`}>{label}</Link>;
  if (build?.progress || same) return (
    <Link className={action} href="/learn">
      {same ? build?.progress ? "View lesson in progress" : "Resume lesson" : "View active lesson"}
    </Link>
  );
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {buffered?.progress && <button type="button" className="press text-label text-fog hover:text-paper" onClick={pause}
        aria-label="Pause next lesson" title={buffered.progress}>Preparing next · Pause</button>}
      <button type="button" className={action} onClick={() => {
        void start({ courseId, index });
        router.push("/learn");
      }}>{buffered?.error ? "Retry lesson" : buffered && !buffered.progress ? "Resume lesson" : label}</button>
    </span>
  );
}
