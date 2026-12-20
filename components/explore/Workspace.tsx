"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { MicButton, DictationNote } from "@/components/chat/MicButton";
import { useDictation } from "@/components/chat/useDictation";
import { validFrames } from "@/lib/shared/explore";
import { usePlayback } from "./usePlayback";
import { Experiment } from "./Experiment";
import { corpus, experiment, frames } from "./model";
import { fresh, restore, type Session } from "./session";

const button = "rounded-lg bg-tint px-3 py-2 text-body hover:bg-tint-strong disabled:opacity-40";
const primary = "rounded-lg bg-accent px-4 py-2 text-body font-medium text-on-accent disabled:opacity-40";
// Keep drafts recoverable on reopening a passage even when storage is full.
const pending = new Map<string, string>();
const demo = "How language models predict text";

export default function Workspace({ passage, scope = "home" }: { passage?: string; scope?: string }) {
  const preference = "margo.explore.v1." + scope + ".view";
  const [guided, setGuided] = useState(() => {
    try { return localStorage.getItem(preference) === "guide"; } catch { return false; }
  });
  const local = !passage || /\b(tokeniz\w*|tokens?|llms?|language models?)\b/i.test(passage);
  return <Scene key={String(guided)} passage={passage} local={local && !guided}
    storageKey={"margo.explore.v1." + scope + (local && !guided ? ".demo" : ".guide")}
    switchView={local ? () => {
      try { localStorage.setItem(preference, guided ? "demo" : "guide"); } catch { /* Best effort. */ }
      setGuided(!guided);
    } : undefined} />;
}

function Scene({ storageKey: key, local, passage, switchView }: {
  storageKey: string; local: boolean; passage?: string; switchView?: () => void;
}) {
  const [session, setSession] = useState(() => {
    try { return restore(pending.get(key) ?? localStorage.getItem(key) ?? null); } catch { return restore(pending.get(key) ?? null); }
  });
  const [confirmClear, setConfirmClear] = useState(false);
  const [unsaved, setUnsaved] = useState(false);

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const history = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const { step, input, turns, draft, reading } = session;
  const source = passage?.trim().slice(0, 2000);
  const sequence = session.frames ?? (local ? frames : []);
  const scene = sequence[step];
  const last = sequence.length - 1;
  const result = useMemo(() => local ? experiment(input) : null, [local, input]);
  const topic = source || (local ? demo : session.topic);

  const { playing, play, speed, setSpeed, narrate, toggleNarration, problem } =
    usePlayback(step, last, scene ? scene.title + ". " + scene.explanation : "", next => setSession(prev => ({ ...prev, step: next })));

  function change(patch: Partial<Session>) {
    play(false);
    setSession(prev => ({ ...prev, ...patch }));
  }
  const mic = useDictation(words => setSession(prev => ({ ...prev, draft: (prev.draft + " " + words).trim().slice(0, 1200) })));

  useEffect(() => {
    try {
      if (JSON.stringify(session) === JSON.stringify(fresh())) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(session));
      pending.delete(key);
    } catch {
      pending.set(key, JSON.stringify(session));
      queueMicrotask(() => setUnsaved(true));
    }
  }, [key, session]);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [turns]);
  function stop() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
  }

  async function send(action: "guide" | "ask") {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    play(false);
    setBusy(true);
    setError("");
    try {
      const frame = JSON.stringify({ step: step + 1, scene, reading,
        ...(result && { input, tokens: result.tokens, ...(step >= 2 && { corpus, options: result.options }) }) });
      const payload = action === "guide" ? { action, topic: source || session.topic } :
        { action, topic, frame, question: draft, history: turns.slice(-6) };
      const response = await fetch("/api/explore", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        setError(data.error || "Try again.");
      } else if (action === "guide" && validFrames(data.frames)) {
        change({ frames: data.frames, step: 0, reading: false });
      } else if (action === "ask" && typeof data.answer === "string") {
        change({ turns: [...turns.slice(-29), { question: draft, answer: data.answer, step, input }], draft: "" });
      } else setError("Unexpected tutor response. Try again.");
    } catch {
      if (!controller.signal.aborted) setError("Couldn't reach the tutor. Try again.");
    } finally {
      if (request.current === controller) stop();
    }
  }

  function prompt(text: string) {
    change({ draft: text });
    field.current?.focus();
  }

  return (
    <div className="w-full min-w-0 space-y-5 break-words pb-3 text-paper">
      {switchView && <button className="text-body text-fog underline underline-offset-4" onClick={switchView}>
        {local ? source ? "Explore the passage with your tutor" : "Explore another topic with AI →" : "← Local token experiment"}
      </button>}
      {source ? <blockquote className="max-h-28 overflow-y-auto border-l-2 border-line-strong pl-4 font-reading text-fog">{source}
        {passage && passage.length > source.length && "… (first 2,000 characters)"}</blockquote> :
        <h1 className="font-reading text-[clamp(24px,4vw,36px)] leading-tight">{session.frames || local ? topic : "Explore a topic"}</h1>}
      {!local && !session.frames && <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); void send("guide"); }}>
        {!source && <input aria-label="Another topic" placeholder="Explore another topic…" maxLength={600} value={session.topic} disabled={busy}
          onChange={e => change({ topic: e.target.value })} className="min-w-0 flex-1 rounded-lg bg-panel-raised px-3 text-body ring-1 ring-line" />}
        <button className={button} disabled={busy || !(source || session.topic.trim())}>{source ? "Visualize passage with AI" : "Visualize with AI"}</button>
      </form>}
      {scene && <>
        <div className="flex flex-wrap items-center gap-2 text-label text-fog">
          <span className="mr-auto">{local ? "Local experiment" : "AI walkthrough · Check against your source"} · {step + 1} / {sequence.length}</span>
          <button className={button} onClick={() => change({ reading: !reading })}>{reading ? "Show steps" : "Read explanation"}</button>
        </div>
        <section className="rounded-2xl bg-panel-raised p-4 shadow-chip sm:p-6">
          {reading ? <div className="space-y-6 font-reading leading-relaxed">
            {sequence.map((f, i) => <article key={i} className={i === step ? "border-l-2 border-select pl-3" : ""}>
              <button className="text-left text-lg underline decoration-line-strong underline-offset-4" onClick={() => change({ step: i, reading: false })}>
                {i + 1}. {f.title} ↗
              </button>
              <p className="mt-2">{f.explanation}</p><p className="mt-2 text-fog">{f.detail}</p>
              <button className={button + " mt-2 font-sans"} disabled={busy || !!draft} onClick={() => {
                change({ step: i }); prompt("Can you unpack “" + f.title + "”?");
              }}>Ask about this</button>
            </article>)}
          </div> : <>
            <h2 className="mb-4 font-reading text-xl">{scene.title}</h2>
            {result ? <Experiment input={input} step={step} result={result} inspect={busy || draft ? undefined : prompt} edit={input => change({ input })} /> :
              <div key={step} className="my-8 flex flex-wrap items-center justify-center gap-2">
                {scene.nodes.map((node, i) => <div key={i} className="flex max-w-full items-center gap-2">
                  {i > 0 && <span aria-hidden>→</span>}
                  <button disabled={busy || !!draft} className="explore-token min-w-0 bg-select-soft text-body"
                    style={{ animationDelay: i * 200 + "ms" }} onClick={() => prompt("Explain “" + node + "” in this example.")}>{node}</button>
                </div>)}
              </div>}
            <p className="mt-5 font-reading leading-relaxed">{scene.explanation}</p>
            <details key={"detail" + step} className="mt-3 text-body text-fog" onToggle={e => { if (e.currentTarget.open) play(false); }}>
              <summary>Go deeper</summary><p className="mt-2">{scene.detail}</p>
            </details>
            <label className="mt-4 flex items-center gap-2 text-body text-fog">
              <input type="checkbox" checked={narrate} onChange={toggleNarration} /> Narrate steps during playback
            </label>
            {problem && <p role="alert" className="text-body text-fog">{problem}</p>}
            <div className="mt-3 flex items-center gap-1 border-t border-line pt-4 sm:gap-2">
              <button className={button} aria-label="Previous step" disabled={!step} onClick={() => change({ step: step - 1 })}><ChevronLeft size={16}/></button>
              <button className={primary} aria-label={playing ? "Pause" : step === last ? "Replay" : "Play"} onClick={() => {
                if (!playing && step === last) change({ step: 0 });
                play(!playing);
              }}>{playing ? <Pause size={16}/> : step === last ? <RotateCcw size={16}/> : <Play size={16}/>}</button>
              <input className="min-w-0 flex-1 accent-accent" aria-label="Step" type="range" min={0} max={last} value={step} onChange={e => change({ step: Number(e.target.value) })}/>
              <button className={button} aria-label="Next step" disabled={step === last} onClick={() => change({ step: step + 1 })}><ChevronRight size={16}/></button>
              <select className="w-14 bg-panel-raised text-body" aria-label="Playback speed" value={speed} onChange={e => setSpeed(Number(e.target.value))}>
                {[0.5, 1, 2].map(v => <option key={v} value={v}>{v}×</option>)}
              </select>
            </div>
          </>}
        </section>
      </>}
      {(scene || source) && <section className="space-y-3" onFocus={() => play(false)} onPointerDown={() => play(false)}>
        <h2 className="font-reading text-lg">Talk it through</h2>
        <div ref={history} className="max-h-72 space-y-3 overflow-y-auto" aria-live="polite">{turns.map((turn, i) =>
          <div key={i} className="whitespace-pre-wrap text-body">
            <p className="mb-1 text-fog">You · {turn.question}</p>
            <p>{turn.answer}</p>
            {scene && <button className="text-label underline" onClick={() => change({ step: turn.step, input: turn.input, reading: false })}>Return to step {turn.step + 1}</button>}
          </div>)}</div>
        <div className="flex flex-wrap gap-2">{["Simplify this", "Show a counterexample", "Let me teach you"].map(p =>
          <button className={button} key={p} disabled={busy || !!draft} onClick={() => prompt(p)}>{p}</button>)}</div>
        <form className="flex items-end gap-2 rounded-xl bg-panel-raised p-2 shadow-chip" onSubmit={e => { e.preventDefault(); void send("ask"); }}>
          <textarea ref={field} rows={2} placeholder="What’s unclear?" aria-label="Ask Margo" className="min-w-0 flex-1 resize-y p-2 text-body"
            disabled={busy} maxLength={1200} value={draft} onChange={e => change({ draft: e.target.value })}/>
          <MicButton dictation={mic} disabled={busy} className="size-9"/>
          {busy ? <button key="stop" type="button" className={button} onClick={stop}>Stop</button> :
            <button key="ask" type="submit" className={primary} disabled={!draft.trim() || mic.phase !== "idle"}>Ask</button>}
        </form>
        <DictationNote dictation={mic}/>
      </section>}
      {busy && <div role="status">Waiting for Margo… {!scene && !source && <button className={button} onClick={stop}>Stop</button>}</div>}
      {error && <p role="alert" className="text-danger">{error}</p>}
      <div className="flex flex-wrap items-center gap-3 text-label text-fog">
        <span className="mr-auto">{unsaved ? "Local storage unavailable. Changes may be lost." : "Last 30 exchanges saved on this device."} Your tutor receives the current example and up to six prior exchanges when you ask.</span>
        {confirmClear ? <>
          Clear questions and answers too?
          <button className={button} onClick={() => setConfirmClear(false)}>Keep</button>
          <button className={button} onClick={() => {
            stop(); mic.cancel(); setError(""); setConfirmClear(false); change(fresh());
          }}>Clear now</button>
        </> : <button className="underline" onClick={() => setConfirmClear(true)}>Clear exploration</button>}
      </div>
    </div>
  );
}
