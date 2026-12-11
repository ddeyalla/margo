"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowRight, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { Button, Spinner } from "@/components/ui";
import { ModalDialog } from "@/components/ui/dialog";
import type { CourseDraftResult } from "@/lib/server/course-compiler";
import {
  scorePreCheck,
  type CourseDepth,
  type CourseHorizon,
  type Plan,
  type SittingMinutes,
} from "@/lib/shared/courses";
import type { AppSettings, ProviderId } from "@/lib/shared/types";
import { PlanChat } from "./PlanChat";

const DEPTH_OPTIONS: { id: CourseDepth; label: string; hint: string }[] = [
  { id: "beginner", label: "Beginner", hint: "Plain mental models & analogies" },
  { id: "intermediate", label: "Intermediate", hint: "Trade-offs & architecture" },
  { id: "advanced", label: "Advanced", hint: "Edge cases & failure modes" },
];

const HORIZON_OPTIONS: { id: CourseHorizon; label: string; sub: string }[] = [
  { id: "sprint", label: "Sprint", sub: "2–4 hrs" },
  { id: "focused", label: "Focused", sub: "1–2 weeks" },
  { id: "deep", label: "Deep Mastery", sub: "1+ month" },
];

const SITTING_OPTIONS: SittingMinutes[] = [15, 30, 45];

interface PreCheckQuestion {
  prompt: string;
  options: { label: string; correct: boolean }[];
}

const buildPreCheckQuestions = (topic: string): PreCheckQuestion[] => {
  const label = topic.trim() || "this topic";
  return [
    {
      prompt: `Can you explain the core problem "${label}" solves in one plain sentence without looking it up?`,
      options: [
        { label: "Not yet — I am starting fresh", correct: false },
        { label: "Yes, I know the core problem clearly", correct: true },
      ],
    },
    {
      prompt: `Have you built or debugged something using "${label}" and compared two design trade-offs?`,
      options: [
        { label: "No, I have only read about it", correct: false },
        { label: "Yes, I have weighed trade-offs in practice", correct: true },
      ],
    },
    {
      prompt: `Can you name a concrete failure mode or recent 2025/2026 shift in "${label}"?`,
      options: [
        { label: "No, that is what I want to learn", correct: false },
        { label: "Yes, I want deep edge cases and primary sources", correct: true },
      ],
    },
  ];
};

/**
 * 1-card structured Course intake (spec §3.2):
 * Goal + Depth (with optional 60-second 3-question Pre-Check) + Duration + Optional Sources.
 * Pre-validates pasted URLs before showing the outline, then compiles Unit 1 immediately.
 */
export function PlanIntake({
  initialGoal,
  initialPlan,
  provider,
  models,
}: {
  initialGoal: string | null;
  initialPlan: Plan | null;
  provider: ProviderId | null;
  models: AppSettings["models"];
}) {
  const router = useRouter();
  const [showChat, setShowChat] = useState(Boolean(initialPlan));
  const [goal, setGoal] = useState(initialGoal ?? "");
  const [depth, setDepth] = useState<CourseDepth>("intermediate");
  const [horizon, setHorizon] = useState<CourseHorizon>("focused");
  const [sittingMinutes, setSittingMinutes] = useState<SittingMinutes>(30);
  const [urlsText, setUrlsText] = useState("");
  const [preCheckOpen, setPreCheckOpen] = useState(false);
  const [preCheckAnswers, setPreCheckAnswers] = useState<(boolean | null)[]>([null, null, null]);
  const [drafting, setDrafting] = useState(false);
  const [compiling, setCompiling] = useState(false);
  const [draft, setDraft] = useState<CourseDraftResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (showChat) {
    return (
      <div className="flex flex-col gap-4">
        {!initialPlan ? (
          <div>
            <button
              type="button"
              onClick={() => setShowChat(false)}
              className="text-label text-fog underline underline-offset-2 hover:text-paper"
            >
              ← Back to structured Course intake
            </button>
          </div>
        ) : null}
        <PlanChat initialPlan={initialPlan} firstMessage={goal.trim() || null} provider={provider} models={models} />
      </div>
    );
  }

  const questions = buildPreCheckQuestions(goal);
  const allPreCheckAnswered = preCheckAnswers.every((a) => a !== null);

  const applyPreCheck = () => {
    const scored = scorePreCheck(preCheckAnswers.map((a) => ({ correct: a === true })));
    setDepth(scored);
    setPreCheckOpen(false);
  };

  const handleDraft = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = goal.trim();
    if (!trimmed || drafting || compiling) return;
    setDrafting(true);
    setError(null);
    setDraft(null);
    try {
      const urls = urlsText
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean);
      const response = await fetch("/api/courses/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: trimmed, depth, horizon, sittingMinutes, urls }),
      });
      const data = (await response.json().catch(() => null)) as { draft?: CourseDraftResult; error?: string } | null;
      if (!response.ok || !data?.draft) {
        throw new Error(data?.error ?? `Could not draft the course (${response.status}).`);
      }
      setDraft(data.draft);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not draft the course.");
    } finally {
      setDrafting(false);
    }
  };

  const handleStartUnit1 = async () => {
    if (!draft || compiling) return;
    setCompiling(true);
    setError(null);
    try {
      const response = await fetch("/api/courses/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft }),
      });
      const data = (await response.json().catch(() => null)) as {
        course?: { id: string };
        unit1ResourceId?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.unit1ResourceId) {
        throw new Error(data?.error ?? `Could not compile Unit 1 (${response.status}).`);
      }
      router.push(`/book/${data.unit1ResourceId}`);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not compile Unit 1.");
      setCompiling(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleDraft} className="flex flex-col gap-5 rounded-xl bg-panel p-5 shadow-canvas">
        <label className="flex flex-col gap-1.5">
          <span className="text-label font-medium text-fog">Goal</span>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="e.g. Understand LLM inference KV-caching and speculative decoding"
            className="rounded-lg bg-panel-raised px-3 py-2 text-callout text-paper outline-none ring-1 ring-line placeholder:text-dim focus:ring-line-strong"
            required
          />
        </label>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-label font-medium text-fog">Depth</span>
            <button
              type="button"
              onClick={() => {
                setPreCheckAnswers([null, null, null]);
                setPreCheckOpen(true);
              }}
              className="inline-flex items-center gap-1 text-label text-fog underline underline-offset-2 hover:text-paper"
            >
              <Sparkles aria-hidden className="size-3.5" />
              Not sure? Take a 60-second 3-question check
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Course depth">
            {DEPTH_OPTIONS.map((opt) => {
              const active = depth === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setDepth(opt.id)}
                  className={`flex flex-col items-start rounded-lg px-3 py-2 text-left transition-colors ${
                    active ? "bg-panel-hover text-paper ring-1 ring-paper/40" : "bg-panel-raised text-fog hover:text-paper"
                  }`}
                >
                  <span className="text-callout font-medium">{opt.label}</span>
                  <span className="text-label text-dim">{opt.hint}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-label font-medium text-fog">Duration</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Course duration">
            {HORIZON_OPTIONS.map((opt) => {
              const active = horizon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setHorizon(opt.id)}
                  className={`flex flex-col items-start rounded-lg px-3 py-2 text-left transition-colors ${
                    active ? "bg-panel-hover text-paper ring-1 ring-paper/40" : "bg-panel-raised text-fog hover:text-paper"
                  }`}
                >
                  <span className="text-callout font-medium">{opt.label}</span>
                  <span className="text-label text-dim">{opt.sub}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-label text-dim">Daily sitting:</span>
            {SITTING_OPTIONS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setSittingMinutes(mins)}
                className={`rounded-md px-2.5 py-1 text-label font-medium transition-colors ${
                  sittingMinutes === mins ? "bg-panel-hover text-paper ring-1 ring-paper/40" : "bg-panel-raised text-fog hover:text-paper"
                }`}
              >
                {mins} min
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-label font-medium text-fog">Optional sources (one URL per line — docs, arXiv, blogs, GitHub)</span>
          <textarea
            rows={2}
            value={urlsText}
            onChange={(e) => setUrlsText(e.target.value)}
            placeholder="https://arxiv.org/abs/2211.17192"
            className="resize-y rounded-lg bg-panel-raised px-3 py-2 text-callout text-paper outline-none ring-1 ring-line placeholder:text-dim focus:ring-line-strong"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button type="submit" variant="primary" size="md" disabled={drafting || compiling || !goal.trim()}>
            {drafting ? <Spinner /> : <Compass aria-hidden className="size-4" />}
            {drafting ? "Validating sources & drafting…" : "Find sources & draft plan"}
          </Button>
          <button
            type="button"
            onClick={() => setShowChat(true)}
            className="text-label text-dim underline underline-offset-2 hover:text-paper"
          >
            Or plan in tutor chat
          </button>
        </div>
      </form>

      {error ? (
        <p role="alert" className="text-label text-danger">
          {error}
        </p>
      ) : null}

      {draft ? (
        <section aria-label="Course outline preview" className="flex flex-col gap-4 rounded-xl bg-panel p-5 shadow-canvas">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="text-title font-semibold text-paper">{draft.name}</h2>
              <p className="text-label text-fog">
                {draft.depth} · {draft.horizon} · {draft.units.length} units · ~{draft.sittingMinutes} min/unit (max {draft.budget.maxWordsPerUnit} words/unit)
              </p>
            </div>
            <Button type="button" variant="primary" size="md" onClick={handleStartUnit1} disabled={compiling}>
              {compiling ? <Spinner /> : <ArrowRight aria-hidden className="size-4" />}
              {compiling ? "Compiling Unit 1…" : "Start Unit 1"}
            </Button>
          </div>

          {draft.verifiedSources.length ? (
            <div className="flex flex-col gap-1.5 rounded-lg bg-panel-raised p-3">
              <p className="flex items-center gap-1.5 text-label font-medium text-paper">
                <CheckCircle2 aria-hidden className="size-3.5 text-live" />
                Verified sources ({draft.verifiedSources.length})
              </p>
              <ul className="flex flex-col gap-1 text-label text-fog">
                {draft.verifiedSources.map((src, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-paper">{src.title}</span>
                    <span className="rounded bg-panel px-1.5 py-0.5 text-[11px] tabular-nums text-dim">
                      {src.publishedAt.slice(0, 4)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {draft.rejectedSources.length ? (
            <div className="flex flex-col gap-1 rounded-lg bg-panel-raised p-3 ring-1 ring-danger/40">
              <p className="flex items-center gap-1.5 text-label font-medium text-danger">
                <AlertTriangle aria-hidden className="size-3.5" />
                Skipped sources ({draft.rejectedSources.length})
              </p>
              <ul className="flex flex-col gap-1 text-label text-fog">
                {draft.rejectedSources.map((rej, i) => (
                  <li key={i}>
                    <span className="text-paper">{rej.url}</span> — {rej.reason}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <ol className="flex flex-col gap-2.5">
            {draft.units.map((unit, idx) => (
              <li key={idx} className="flex flex-col gap-1 rounded-lg bg-panel-raised px-3.5 py-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-callout font-medium text-paper">
                    Unit {idx + 1}: {unit.title}
                  </p>
                  <span className="shrink-0 text-label tabular-nums text-dim">~{unit.estimatedMinutes ?? draft.sittingMinutes} min</span>
                </div>
                {unit.concepts.length ? <p className="text-label text-dim">{unit.concepts.join(" · ")}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {preCheckOpen ? (
        <ModalDialog
          onClose={() => setPreCheckOpen(false)}
          aria-label="60-second Depth Pre-Check"
          className="w-full max-w-lg rounded-xl bg-panel p-5 text-paper shadow-float"
        >
          <div className="flex flex-col gap-4">
            <h2 className="text-title font-semibold text-paper">60-second Depth Pre-Check</h2>
            <p className="text-callout text-fog">Answer 3 quick questions to pick the right starting depth.</p>
            {questions.map((q, qIdx) => (
              <fieldset key={qIdx} className="flex flex-col gap-1.5">
                <legend className="text-callout font-medium text-paper">
                  {qIdx + 1}. {q.prompt}
                </legend>
                <div className="flex flex-col gap-1.5">
                  {q.options.map((opt, oIdx) => {
                    const chosen = preCheckAnswers[qIdx] === opt.correct;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() =>
                          setPreCheckAnswers((prev) => prev.map((val, idx) => (idx === qIdx ? opt.correct : val)))
                        }
                        className={`rounded-lg px-3 py-2 text-left text-label transition-colors ${
                          chosen ? "bg-panel-hover text-paper ring-1 ring-paper/40" : "bg-panel-raised text-fog hover:text-paper"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button type="button" variant="ghost" size="sm" onClick={() => setPreCheckOpen(false)}>
                Cancel
              </Button>
              <Button type="button" variant="primary" size="sm" disabled={!allPreCheckAnswered} onClick={applyPreCheck}>
                Set depth
              </Button>
            </div>
          </div>
        </ModalDialog>
      ) : null}
    </div>
  );
}
