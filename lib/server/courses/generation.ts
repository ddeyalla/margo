import { createHash, randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import type { LessonPreviewEvent } from "@/lib/shared/lesson-build";
import { readJson, serialized, serializedFile, writeFileAtomic } from "../store";
import { pooled } from "../tutor/structured";
import type { Provider } from "../tutor/types";
import { designCurriculum, parseCurriculum, type CurriculumInput } from "./curriculum";
import {
  parseLessonPlan, parseWrittenSection, planLesson, reviewLesson, writeSection,
  type LessonContext, type LessonPlan, type WrittenSection,
} from "./teaching";

type Tutor = { provider: Provider; model: string | null };
type Progress = (message: string) => void;

// Include the teaching contract version. Reuse work only for identical model inputs.
function key(tutor: Tutor, input: unknown) {
  return createHash("sha256").update(JSON.stringify([1, tutor.provider.id, tutor.model, input])).digest("hex");
}

const checkpoint = (dataDir: string, id: string) => path.join(/*turbopackIgnore: true*/ dataDir, "course-drafts", id + ".json");

export async function clearDraft(dataDir: string, token: string) {
  const [id, owner] = token.split(".");
  if (!/^[a-f0-9]{64}$/.test(id) || !owner) return;
  const file = checkpoint(dataDir, id);
  await serializedFile(file, async () => {
    // An identical submission may already be using this checkpoint for another attempt.
    if ((await readDraft<{ owner: string }>(file))?.owner === owner) await unlink(file);
  }).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "ENOENT") console.warn("Could not remove a completed lesson draft.", error.code);
  });
}

async function readDraft<T>(file: string) {
  try {
    return await readJson<T>(file);
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}

export async function prepareCurriculum(input: CurriculumInput, tutor: Tutor, dataDir: string, signal: AbortSignal) {
  const id = key(tutor, input);
  const file = checkpoint(dataDir, id);
  return serializedFile(file, async () => {
    signal.throwIfAborted();
    const owner = randomUUID();
    const saved = await readDraft<{ text: string }>(file);
    let text = typeof saved?.text === "string" ? saved.text : "";
    const cached = text && parseCurriculum(text, input);
    const outline = typeof cached === "string"
      ? await designCurriculum(input, tutor, signal, (reply) => { text = reply; })
      : cached;
    await writeFileAtomic(file, JSON.stringify({ owner, text }));
    return { ...outline, outlineKey: id + "." + owner };
  });
}

interface LessonDraft {
  plan: LessonPlan;
  sections: (WrittenSection | null)[];
  feedback: (string | null)[];
}

/** Keep drafts outside resources so an interrupted write can never appear on the shelf. */
export async function generateLesson(
  context: LessonContext,
  dataDir: string,
  progress?: Progress,
  preview?: (event: LessonPreviewEvent) => void,
) {
  const { course, index, excerpts } = context;
  const id = key(context, [course.goal, course.name, course.depth, course.units.map((u) => u.title), index, course.units[index], excerpts]);
  const file = checkpoint(dataDir, id);
  return serializedFile(file, async () => {
    const owner = randomUUID();
    const stop = new AbortController();
    const signal = AbortSignal.any([context.signal, stop.signal]);
    const ctx = { ...context, signal };
    signal.throwIfAborted();
    const saved = await readDraft<LessonDraft>(file);
    const parsed = saved?.plan && parseLessonPlan(JSON.stringify(saved.plan));
    const resume = parsed && typeof parsed !== "string" ? parsed : null;
    progress?.(resume ? "Resuming the lesson…" : "Planning examples and practice…");
    // The opening has one home, alongside the other sections. A revision must
    // never leave a stale copy embedded in the plan or in future writer prompts.
    const { opening, ...plan } = resume ?? await planLesson(ctx);
    const sections = plan.sections.map((_, i) => {
      if (!resume && i === 0 && opening) return opening;
      const item = resume && saved?.sections?.[i];
      if (!item) return null;
      const section = parseWrittenSection(JSON.stringify(item), excerpts.length);
      return typeof section === "string" ? null : section;
    });
    const feedback = plan.sections.map((_, i) => {
      const note = resume && saved?.feedback?.[i];
      return typeof note === "string" && note.trim() ? note : null;
    });
    const save = () => serialized(file + ".save", () => writeFileAtomic(file, JSON.stringify({ owner, plan, sections, feedback })));
    await save();
    signal.throwIfAborted();
    if (preview) {
      preview({ headings: plan.sections.map((s) => s.heading) });
      const revising = feedback.flatMap((note, i) => note ? [i] : []);
      if (revising.length) preview({ revising });
      sections.forEach((section, index) => {
        if (section && !feedback[index]) preview({ section: { index, body: section.body } });
      });
    }

    // Catch inside the pool so all workers settle before the file lock is released.
    async function write() {
      const jobs = sections.flatMap((s, i) => !s || feedback[i] ? [i] : []);
      if (jobs.length) {
        // Preview readers count the consecutive sections they can actually read.
        const action = jobs.some((i) => feedback[i]) ? "Revising" : "Writing";
        progress?.(preview ? `${action} the lesson…` : `${action} ${jobs.length} ${jobs.length === 1 ? "section" : "sections"}…`);
      }
      let done = 0;
      await pooled(jobs, 3, async (index) => {
        if (signal.aborted) return;
        try {
          const note = feedback[index];
          const others = note ? sections.flatMap((s, i) => s && i !== index ? [plan.sections[i].heading + "\n" + s.body] : []) : undefined;
          const section = await writeSection(ctx, plan, index, note ?? undefined, sections[index] ?? undefined, others);
          signal.throwIfAborted();
          if (note && section.body === sections[index]?.body) {
            throw new Error("Could not revise a rejected section. Retry to continue the lesson.");
          }
          sections[index] = section;
          feedback[index] = null;
          await save();
          signal.throwIfAborted();
          preview?.({ section: { index, body: section.body } });
          done++;
          if (!preview) progress?.(`${note ? "Revised" : "Written"} ${done} of ${jobs.length} sections…`);
        } catch (error) {
          stop.abort(error);
        }
      });
      signal.throwIfAborted();
      return sections.map((s) => {
        if (!s) throw new Error("Could not complete every section. Please retry.");
        return s;
      });
    }

    // After the normal revision, allow one last targeted fix within the same deadline.
    // Wider unresolved problems and repeated failures stay paused for explicit retry.
    for (let attempt = 0; attempt < 3; attempt++) {
      const complete = await write();
      progress?.(attempt ? "Checking the revised lesson…" : "Checking the reasoning, examples and practice problem…");
      const repairs = await reviewLesson(ctx, plan, complete);
      signal.throwIfAborted();
      if (!repairs.length) return {
        id: id + "." + owner,
        sections: complete.map((s, i) => ({ heading: plan.sections[i].heading, body: s.body })),
        glances: complete.flatMap((s) => s.glances),
      };
      // A rejected section must be rewritten even after cancellation or restart.
      for (const repair of repairs) feedback[repair.index] = repair.feedback;
      preview?.({ revising: repairs.map((repair) => repair.index) });
      await save();
      if (attempt === 1 && repairs.length > 1) break;
    }
    throw new Error("Could not pass the lesson review. Try again to revise the saved draft.");
  });
}
