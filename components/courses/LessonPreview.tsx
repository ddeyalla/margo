"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Pause } from "lucide-react";
import { Spinner } from "@/components/ui";
import { DraftProse } from "@/components/reader/MarkdownReader";
import { bookHref } from "@/components/search/arrival";
import { splitMarkdownBlocks } from "@/lib/shared/markdown-resource";
import type { BookId } from "@/lib/shared/types";
import type { LessonOutline } from "@/lib/shared/lesson-build";
import { type Build, matchesLesson, PREPARE_NEXT_AT, useLessonBuild } from "./LessonBuild";

const action = "press inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-3 py-2 text-body font-medium text-on-accent hover:bg-accent/90";
const quiet = "press inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-body font-medium text-fog hover:bg-tint hover:text-paper";

function Contents({ outline, ready, nextStatus }: { outline: LessonOutline; ready: boolean; nextStatus?: string }) {
  return (
    <ol className="space-y-1 text-body">
      {outline.lessons.map((title, i) => (
        <li key={i} aria-current={i === outline.index ? "step" : undefined}
          className="flex gap-3 rounded-md px-3 py-2.5 text-fog aria-current:bg-tint aria-current:font-medium aria-current:text-paper">
          <span className="pt-px text-label tabular-nums text-dim">{String(i + 1).padStart(2, "0")}</span>
          <span>{title}{i === outline.index && <span className="mt-1 flex items-center gap-1 text-caption font-medium text-dim">
            {ready ? <><Check className="size-3" />Ready</> : "Current lesson"}
          </span>}{i === outline.index + 1 && nextStatus && (
            <span className="mt-1 block text-caption font-medium text-dim">{nextStatus}</span>
          )}</span>
        </li>
      ))}
    </ol>
  );
}

// A section may finish before its predecessor. Keep it buffered until its heading belongs next.
// A rejected section already reached by the reader keeps its slot during revisions.
function available(sections: Build["sections"]) {
  const shown = [];
  let block = 1; // The published lesson title occupies block zero.
  for (const section of sections) {
    if (!section.body && !section.revising) break;
    shown.push({ ...section, block });
    block += 1 + (section.body ? splitMarkdownBlocks(section.body).blocks.length : 0);
  }
  return shown;
}

function visibleBlock(view: HTMLElement) {
  const top = view.getBoundingClientRect().top;
  return Array.from(view.querySelectorAll<HTMLElement>("[data-draft-block]"))
    .find((el) => el.getBoundingClientRect().bottom > top + 8);
}

export function LessonPreview() {
  const { build, start, pause, getScroll, saveScroll, prepare, ahead } = useLessonBuild();
  const router = useRouter();
  const view = useRef<HTMLDivElement>(null);
  const place = useRef<{ section: number; offset: number } | null>(null);
  const [queued, setQueued] = useState<Build["request"] | null>(null);
  const sections = build?.sections;
  const shown = useMemo(() => available(sections ?? []), [sections]);
  const outline = build?.outline;
  const result = build?.result;
  const next = outline ? outline.index + 1 : 0;
  const nextTitle = outline?.lessons[next];
  const buffered = result?.courseId && matchesLesson(ahead, result.courseId, next) ? ahead : null;
  const nextStatus = !buffered ? undefined : buffered.result ? "Ready" : buffered.progress ? "Preparing" : "Paused";
  const waiting = !!build && queued === build.request && !!nextTitle;

  useEffect(() => {
    if (!result) return;
    if (!sections?.length) {
      router.replace("/book/" + encodeURIComponent(result.resourceId));
    } else if (waiting && result.courseId) {
      void start({ courseId: result.courseId, index: next });
    }
  }, [result, router, sections, start, waiting, next]);

  // A partial draft can be much shorter than the finished chapter. Measure
  // against the full page on publication and again when the reader scrolls.
  useEffect(() => {
    const node = view.current;
    const courseId = result?.courseId;
    if (!node || !courseId || !result || !nextTitle || waiting || !sections?.length) return;
    const check = () => {
      const travel = node.scrollHeight - node.clientHeight;
      if (travel > 0 && node.scrollTop >= travel * PREPARE_NEXT_AT) prepare(courseId, next, result.resourceId);
    };
    check();
    node.addEventListener("scroll", check);
    return () => node.removeEventListener("scroll", check);
  }, [next, nextTitle, result, waiting, prepare, sections]);

  // Restore after switching pages and when a retried request replays its saved sections.
  useLayoutEffect(() => {
    place.current = null;
    if (view.current) view.current.scrollTop = getScroll();
  }, [getScroll, build?.request, waiting]);

  useLayoutEffect(() => {
    const scroller = view.current;
    if (!scroller || waiting) return;
    const anchor = place.current;
    if (!anchor) {
      scroller.scrollTop = getScroll();
      return;
    }
    // Keep a later section in place when an earlier one is withdrawn or corrected.
    const node = scroller.querySelector<HTMLElement>(`[data-section="${anchor.section}"]`);
    if (node) {
      const offset = shown[anchor.section]?.revising ? Math.max(0, anchor.offset) : anchor.offset;
      scroller.scrollTop += node.getBoundingClientRect().top - scroller.getBoundingClientRect().top - offset;
    }
  }, [shown, getScroll, waiting, outline]);

  const home = <Link href="/" className={quiet}><ArrowLeft className="size-4" />Library</Link>;
  if (!build) return (
    <main className="mx-auto max-w-xl px-5 py-16 text-center">
      <p className="mb-3 text-body text-fog">There’s no lesson in progress in this window.</p>
      {home}
    </main>
  );
  const { request, progress, error } = build;
  const title = outline?.lessons[outline.index] ?? ("goal" in request ? request.goal : `Lesson ${request.index + 1}`);
  const openingOnly = sections?.length === 1 && !result;
  const pending = sections?.[shown.length];
  const corrections = shown.filter((s) => s.revising).length;
  const revised = shown.filter((s) => s.revised);
  const stopped = !result && !progress;
  const status = result ? "Reviewed and saved" : stopped ? "Lesson paused" : progress;
  const open = () => {
    if (!result) return;
    const el = view.current && visibleBlock(view.current);
    const block = Number(el?.dataset.draftBlock ?? 0);
    const id = result.resourceId as BookId;
    router.replace(block > 0 ? bookHref(id, { kind: "md", block, start: 0, end: 0, heading: null }) : "/book/" + encodeURIComponent(id));
  };
  const control = result ? (
    <button type="button" className={action} onClick={open}>Open reader <ArrowRight className="size-3.5" /></button>
  ) : stopped ? (
    <button type="button" className={action} onClick={() => void start(request)}>{error ? "Retry" : "Resume"}</button>
  ) : (
    <button type="button" onClick={pause} className={quiet}><Pause className="size-3.5" />Pause</button>
  );

  return (
    <div className="flex h-dvh flex-col bg-ink text-paper">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2">
        {home}
        <div role="status" className="order-last flex w-full items-center justify-center gap-2 text-center text-label text-fog sm:order-none sm:w-auto sm:flex-1">
          {progress && <Spinner />}
          {buffered?.progress && <Spinner />}
          {result && !buffered?.progress && <Check aria-hidden className="size-4 text-live" />}
          <span>{buffered?.progress ? "Preparing next lesson" : buffered?.result ? "Next lesson ready" : status}</span>
          {buffered?.progress && <button type="button" className={quiet} aria-label="Pause next lesson" onClick={pause}><Pause className="size-3.5" />Pause</button>}
          {!buffered?.progress && !!sections?.length && !openingOnly && <span className="shrink-0 tabular-nums text-dim">
            {corrections ? `${corrections} to revise` : `${shown.length} of ${sections.length} sections`}
          </span>}
        </div>
        {control}
      </header>
      {error && <p role="alert" className="px-4 pb-3 text-center text-body text-danger">{error}</p>}
      <div className="flex min-h-0 flex-1 gap-2 px-2 pb-2">
        {outline && (
          <aside className="hidden w-64 shrink-0 overflow-y-auto px-1 py-7 lg:block xl:w-72" aria-label="Course outline">
            <h2 className="mx-3 mb-4 text-callout font-semibold">{outline.course}</h2>
            <Contents outline={outline} ready={!!result} nextStatus={nextStatus} />
            {nextTitle && <p className="mx-3 mt-5 text-label text-dim">Margo prepares one lesson ahead as you read.</p>}
          </aside>
        )}
        <div ref={view} className="min-w-0 flex-1 overflow-y-auto rounded-xl bg-page shadow-canvas [overflow-anchor:none]"
          onScroll={(event) => {
            const node = event.currentTarget;
            if (waiting || !shown.length) return;
            saveScroll(node.scrollTop);
            const top = node.getBoundingClientRect().top;
            const current = Array.from(node.querySelectorAll<HTMLElement>("[data-section]"))
              .find((el) => el.getBoundingClientRect().bottom > top);
            place.current = current ? { section: Number(current.dataset.section), offset: current.getBoundingClientRect().top - top } : null;
          }}>
          {waiting ? (
            <main className="mx-auto max-w-xl px-6 pt-[16vh] text-center">
              <p className="text-label text-dim">Lesson {next + 1}</p>
              <h1 className="mt-3 text-display">{nextTitle}</h1>
              <p className="my-5 text-body text-fog">{stopped ? "Resume this lesson to continue." : "Finishing the current lesson’s review. This lesson will start here as soon as it’s saved."}</p>
              <button className={quiet} onClick={() => setQueued(null)}><ArrowLeft className="size-4" />Keep reading</button>
            </main>
          ) : (
            <main className="mx-auto max-w-[780px] px-5 pb-20 pt-8 sm:px-10 sm:pt-12">
              {outline && (
                <details className="mb-6 border-b border-line pb-3 lg:hidden">
                  <summary className="flex cursor-pointer items-center justify-between gap-3 text-body text-fog">{outline.course}<ChevronDown className="size-4 shrink-0" /></summary>
                  <div className="mt-3"><Contents outline={outline} ready={!!result} nextStatus={nextStatus} /></div>
                </details>
              )}
              <div className="mb-3 flex flex-wrap items-center gap-2 text-label text-page-dim">
                {outline ? <span>Lesson {outline.index + 1} of {outline.lessons.length}</span> : "Preparing your lesson"}
                {outline?.approach && <span>· {{ explain: "Concept", guided: "Guided practice", project: "Project" }[outline.approach]}</span>}
                {!!shown.length && !result && <span>· Draft · Text may change during review</span>}
              </div>
              <h1 className="text-large [overflow-wrap:anywhere]" data-draft-block="0">{title}</h1>
              {outline?.project && <p className="mt-4 text-callout text-fog">{outline.project}</p>}
              {!!outline?.objectives.length && (
                <ul className="mt-4 space-y-1 border-l-2 border-line-strong pl-4 text-callout text-fog">
                  {outline.objectives.map((goal) => <li key={goal}>{goal}</li>)}
                </ul>
              )}
              <article className="font-reading text-reading text-prose [overflow-wrap:anywhere]">
                {shown.map((section, i) => (
                  <section key={section.heading} data-section={i} className="pt-8">
                    <h2 data-draft-block={section.block} className="mb-3 font-sans text-headline font-semibold text-paper">
                      {section.heading}
                      {section.revised && <span className="ml-2 text-caption font-medium text-page-dim">Revised</span>}
                    </h2>
                    {section.body ? <DraftProse body={section.body} firstBlock={section.block + 1} /> : (
                      <p className="font-sans text-body text-page-dim">{stopped ? "This section needs a correction." : "Revising this section…"}</p>
                    )}
                  </section>
                ))}
              </article>
              <footer className="mt-8 border-t border-line pt-6 text-body text-fog">
                {result ? (
                  <>
                    <p className="mb-4">Your lesson is ready. Open the reader here to take notes, inspect sources or test your understanding.</p>
                    {!!revised.length && <div className="mb-4 flex flex-col items-start gap-2">
                      {shown.map((s, i) => s.revised && <button key={s.heading} className="text-left underline underline-offset-4"
                        onClick={() => view.current?.querySelector(`[data-section="${i}"]`)?.scrollIntoView()}>Revised · {s.heading}</button>)}
                    </div>}
                    {control}
                  </>
                ) : stopped ? (
                  <div className="flex flex-wrap items-center gap-3">{control}<span>{error || "Pick up from the last saved section."}</span></div>
                ) : (
                  <div className="flex items-start gap-3">
                    <Spinner />
                    <div>
                      <p className="text-callout font-medium text-paper">{pending ? `Writing “${pending.heading}”` : !shown.length ? "Your first section will appear here" : openingOnly ? "Preparing the next section" : corrections ? "Revising the lesson" : "Checking the lesson"}</p>
                      <p className="mt-1">{pending || openingOnly ? "The next section will appear here automatically." : !shown.length ? "You can browse the library while you wait. Choose View lesson to return." : "You can keep reading while Margo checks the examples and solutions."}</p>
                    </div>
                  </div>
                )}
                {buffered && <div className="mt-5 flex flex-wrap items-center gap-2 text-label">
                  <span>{buffered.result ? "Next lesson ready" : buffered.progress ? "Preparing next lesson" : buffered.error ? "Couldn’t prepare the next lesson. Choose Next to retry." : "Next lesson paused"}</span>
                </div>}
                {nextTitle && !openingOnly && !pending && !!shown.length && !stopped && (
                  <button type="button" className="mt-6 flex w-full items-center justify-between gap-4 border-t border-line pt-5 text-left"
                    onClick={() => {
                      if (buffered?.result) router.push("/book/" + encodeURIComponent(buffered.result.resourceId));
                      else if (result?.courseId) void start({ courseId: result.courseId, index: next });
                      else setQueued(request);
                    }}>
                    <span>Next lesson<span className="mt-1 block text-callout font-medium text-paper">{nextTitle}</span></span>
                    <ArrowRight className="size-4 shrink-0" />
                  </button>
                )}
              </footer>
            </main>
          )}
        </div>
      </div>
    </div>
  );
}
