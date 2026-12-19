import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/courses/draft/route";
import { createAndCompileCourse, draftCourseOutline, openLesson } from "@/lib/server/course-compiler";
import * as generation from "@/lib/server/courses/generation";
import { importResource } from "@/lib/server/scrape";
import { readBookState } from "@/lib/server/store";
import type { Provider } from "@/lib/server/tutor/types";
import type { BookId } from "@/lib/shared/types";

let dataDir: string;
beforeEach(async () => {
  dataDir = await mkdtemp(path.join(os.tmpdir(), "margo-course-sources-"));
});
afterEach(async () => {
  vi.restoreAllMocks();
  await rm(dataDir, { recursive: true, force: true });
});

const input = { goal: "Rainfall", horizon: "focused", depth: "intermediate", sittingMinutes: 15 } as const;
const paragraph = "Water enters the upper basin through a network of tributaries. Measurements from the local gauge show that the river level rises most rapidly after heavy rain on saturated ground. A dry basin absorbs more of the incoming water before the river level changes.";
const add = (title: string, markdown: string) => importResource({ title, markdown }, { dataDir, indexForSearch: false });

const outlineTutor = (assignments: number[][]) => {
  let prompt = "";
  const provider: Provider = {
    id: "claude", label: "Mock", probe: async () => ({ status: "ready", detail: null, version: null }),
    async *run({ messages }) {
      prompt = messages[0].content;
      yield { type: "text", delta: JSON.stringify({
        name: "Catchments", depth: "intermediate", units: assignments.map((sourceIndices, i) => ({
          title: `River gauge ${i}`, concepts: ["Rainfall"], prerequisites: [], sourceIndices,
          objectives: [`Read gauge ${i}`], misconception: "All basins fill at the same rate.",
          mastery: `Predict high water at station ${i}.`,
        })),
      }) };
    },
  };
  return { options: { dataDir, booksDir: null, notesDir: null, synthesizeProvider: provider }, prompt: () => prompt };
};

describe("Course source selection", () => {
  it("samples every explicit book even when the first dominates the digest and extra books match the topic", async () => {
    const bookIds = [];
    for (let i = 1; i <= 6; i++) {
      const source = await add(`Basin ${i}`, `## Station ${i}\n\n` + (paragraph + "\n\n").repeat(i === 1 ? 130 : 1));
      bookIds.push(source.id);
    }
    await add("Rainfall", "## Unselected station\n\n" + paragraph);
    const tutor = outlineTutor([[1, 2, 3, 4, 5, 6]]);
    const calls = vi.spyOn(tutor.options.synthesizeProvider, "run");
    const draft = await draftCourseOutline({ ...input, bookIds }, { ...tutor.options, onPreview: vi.fn() });
    expect(calls).toHaveBeenCalledOnce();
    expect(calls.mock.calls[0][0].messages[0].content).toContain("COURSE_OUTLINE_TASK");
    expect(draft.units[0].sources?.map((s) => s.resourceId)).toEqual(bookIds);
    bookIds.forEach((_, i) => expect(tutor.prompt()).toContain(`[Source ${i + 1}] Station ${i + 1}`));

    const write = vi.spyOn(generation, "generateLesson").mockResolvedValue({
      id: "sample", sections: [{ heading: "Gauge network", body: "Station measurements" }], glances: [],
    });
    const { unit1ResourceId } = await createAndCompileCourse(draft, tutor.options);
    const excerpts = write.mock.calls[0][0].excerpts;
    expect(excerpts).toHaveLength(6);
    expect(excerpts[0]).toContain(paragraph + "\n\n" + paragraph);
    expect(excerpts[5]).toContain("Station 6");
    const file = (await readBookState(unit1ResourceId, dataDir)).meta!.relPath;
    const meta = JSON.parse(await readFile(path.join(dataDir, path.dirname(file), "meta.json"), "utf8"));
    expect(meta.citations[0].quote).toEqual(paragraph);
  });

  it("partitions each shared book independently of the other books used for that lesson", async () => {
    const a = await add("Basin A", `## Upstream\n\n${paragraph}\n\n## Downstream\n\n${paragraph}`);
    const b = await add("Basin B", `## Side channel\n\n${paragraph}`);
    const tutor = outlineTutor([[1, 2], [1]]);
    const draft = await draftCourseOutline({ ...input, bookIds: [a.id, b.id] }, tutor.options);
    const write = vi.spyOn(generation, "generateLesson").mockResolvedValue({
      id: "sample", sections: [{ heading: "Gauge network", body: "Station measurements" }], glances: [],
    });
    const { course } = await createAndCompileCourse(draft, tutor.options);
    await openLesson(course.id, 1, tutor.options);
    const [first, second] = write.mock.calls.map(([context]) => context.excerpts.join("\n"));
    expect(first).toContain("Upstream");
    expect(first).toContain("Side channel");
    expect(first).not.toContain("Downstream");
    expect(second).toContain("Downstream");
    expect(second).not.toContain("Side channel");
  });

  it("refuses to generate with a missing explicit source at draft or write time", async () => {
    const a = await add("Basin A", `## River\n\n${paragraph}`);
    const b = await add("Basin B", `## Stream\n\n${paragraph}`);
    const tutor = outlineTutor([[1, 2]]);
    await expect(draftCourseOutline({ ...input, bookIds: [a.id, "f".repeat(40) as BookId] }, tutor.options))
      .rejects.toThrow("supplied source");
    const draft = await draftCourseOutline({ ...input, bookIds: [a.id, b.id] }, tutor.options);
    await rm(b.absPath);
    await expect(createAndCompileCourse(draft, tutor.options)).rejects.toThrow("sources");
  });

  it("reports over-limit requests before fetching, including URLs pasted into the goal", async () => {
    const send = (body: unknown) => POST(new Request("http://localhost/api/courses/draft", {
      method: "POST", body: JSON.stringify(body),
    }));
    const urls = Array.from({ length: 8 }, (_, i) => `https://example.org/${i}`);
    const bookIds = Array.from({ length: 13 }, (_, i) => String(i).padStart(40, "0"));
    expect((await send({ goal: "Study https://example.org/more", urls })).status).toBe(400);
    expect((await send({ goal: "Rainfall", bookIds })).status).toBe(400);
    expect((await send({ goal: "Rainfall", bookIds: ["invalid"] })).status).toBe(400);
  });
});
