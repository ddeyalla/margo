"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Spinner } from "@/components/ui";

function useLesson() {
  const router = useRouter();
  const [preparing, setPreparing] = useState(false);
  const [navigating, navigate] = useTransition();
  const busy = preparing || navigating;
  const [error, setError] = useState("");
  const open = async (body: { goal: string } | { courseId: string; index: number }) => {
    if (busy) return;
    setPreparing(true);
    setError("");
    try {
      const response = await fetch("/api/courses/compile", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.resourceId) {
        throw new Error(result?.error || "Could not create the lesson. Try again.");
      }
      navigate(() => router.push("/book/" + encodeURIComponent(result.resourceId)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reach Margo. Try again.");
    } finally {
      setPreparing(false);
    }
  };
  return { open, busy, error };
}

export function StartLearningBox({ initialGoal = "" }: { initialGoal?: string }) {
  const { open, busy, error } = useLesson();
  return (
    <form className="mx-auto mb-14 max-w-2xl" onSubmit={(event) => {
      event.preventDefault();
      const goal = String(new FormData(event.currentTarget).get("q") ?? "").trim();
      if (goal) void open({ goal });
    }}>
      <label htmlFor="learn-topic" className="mb-5 block text-center font-reading text-[clamp(26px,4vw,38px)] leading-tight tracking-tight text-paper">
        What do you want to learn?
      </label>
      <div className="flex items-center gap-2 rounded-2xl bg-panel p-2 pl-5 shadow-canvas ring-1 ring-line-strong focus-within:ring-accent">
        <input id="learn-topic" name="q" defaultValue={initialGoal} required pattern=".*\S.*" maxLength={600}
          placeholder="Enter a topic, question or link" autoComplete="off" readOnly={busy}
          className="h-10 min-w-0 flex-1 bg-transparent text-base text-paper outline-none placeholder:text-dim" />
        <button disabled={busy} aria-label={busy ? "Preparing lesson" : "Start learning"} className="press flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-on-accent hover:bg-accent/90">
          {busy ? <Spinner /> : <ArrowRight className="size-5" />}
        </button>
      </div>
      {busy && <p role="status" className="mt-3 text-center text-body text-fog">Preparing your first lesson…</p>}
      {error && <p role="alert" className="mt-3 text-body text-danger">{error}</p>}
    </form>
  );
}

export function GenerateLesson({ courseId, index, label }: { courseId: string; index: number; label: string }) {
  const { open, busy, error } = useLesson();
  return (
    <span className="flex flex-wrap items-center justify-end gap-2">
      {error && <span role="alert" className="text-label text-danger">{error}</span>}
      <button disabled={busy} onClick={() => void open({ courseId, index })}
        className="press rounded-md bg-panel-raised px-3 py-1.5 text-body font-medium text-paper shadow-chip hover:bg-panel-hover">
        {busy ? "Preparing lesson…" : label}
      </button>
    </span>
  );
}
