"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { Spinner } from "@/components/ui";
import { useLessonBuild } from "./LessonBuild";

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

export function GenerateLesson({ courseId, index, label }: { courseId: string; index: number; label: string }) {
  const router = useRouter();
  const { build, start } = useLessonBuild();
  const same = build && "courseId" in build.request && build.request.courseId === courseId && build.request.index === index;
  const action = "press rounded-md bg-panel-raised px-3 py-1.5 text-body font-medium text-paper shadow-chip hover:bg-panel-hover";
  if (same && build.result) return <Link className={action} href={`/book/${build.result.resourceId}`}>{label}</Link>;
  if (build?.progress || same) return (
    <Link className={action} href="/learn">
      {same ? build.progress ? "View lesson in progress" : "Resume lesson" : "View active lesson"}
    </Link>
  );
  return (
    <button type="button" onClick={() => {
      void start({ courseId, index });
      router.push("/learn");
    }} className={action}>{label}</button>
  );
}
