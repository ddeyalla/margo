import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/courses/compile/route";
import type { CompilerOptions } from "@/lib/server/course-compiler";

const compiler = vi.hoisted(() => ({
  draftCourseOutline: vi.fn(),
  createAndCompileCourse: vi.fn(),
  openLesson: vi.fn(),
}));

vi.mock("@/lib/server/course-compiler", () => compiler);

const request = (body: unknown, signal?: AbortSignal) => new Request("http://localhost/api/courses/compile", {
  method: "POST", headers: { Accept: "application/x-ndjson" }, body: JSON.stringify(body), signal,
});

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

describe("Lesson progress", () => {
  it("validates input before starting a stream and only sends progress and the published ID", async () => {
    expect((await POST(request({ goal: "  " }))).status).toBe(400);
    expect(compiler.draftCourseOutline).not.toHaveBeenCalled();
    const draft = { rejectedSources: [], name: "Private draft" };
    compiler.draftCourseOutline.mockImplementationOnce((_, options: CompilerOptions) => {
      options.onProgress?.("Planning lessons");
      return draft;
    });
    compiler.createAndCompileCourse.mockImplementationOnce((_, options: CompilerOptions) => {
      expect(options.onPreview).toBeUndefined();
      options.onProgress?.("Reviewing");
      return { course: draft, unit1ResourceId: "ready" };
    });
    const response = await POST(request({ goal: "A topic" }));
    expect(response.headers.get("Content-Type")).toContain("application/x-ndjson");
    expect((await response.text()).trim().split("\n").map((line) => JSON.parse(line))).toEqual([
      { progress: "Planning lessons" }, { progress: "Reviewing" }, { resourceId: "ready" },
    ]);
  });

  it("sends opted-in sections before review finishes and exposes the course ID only on publication", async () => {
    compiler.draftCourseOutline.mockResolvedValue({ rejectedSources: [] });
    const review = Promise.withResolvers<void>();
    const early = [
      { outline: { course: "Gains", lessons: ["Changing base"], index: 0, objectives: ["Compute a gain"] } },
      { headings: ["Base", "Worked example", "Exercise"] },
      { section: { index: 0, body: "A loss changes the base.\n\nCompare against what remains." } },
      { revising: [0] },
    ];
    compiler.createAndCompileCourse.mockImplementationOnce(async (_, options: CompilerOptions) => {
      for (const event of early) options.onPreview!(event);
      await review.promise;
      options.onPreview!({ section: { index: 0, body: "Corrected" } });
      return { course: { id: "new", private: "never shown" }, unit1ResourceId: "ready" };
    });
    const response = await POST(request({ goal: "Gains", preview: true }));
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
    for (const event of early) expect(JSON.parse((await reader.read()).value!)).toEqual(event);
    review.resolve();
    expect(JSON.parse((await reader.read()).value!)).toEqual({ section: { index: 0, body: "Corrected" } });
    expect(JSON.parse((await reader.read()).value!)).toEqual({ resourceId: "ready", courseId: "new" });
    expect((await reader.read()).done).toBe(true);
  });

  it("opens an already saved lesson without preview events and keeps plain JSON compatible", async () => {
    const body = { courseId: "existing", index: 1, preview: true };
    compiler.openLesson.mockResolvedValue("saved");
    expect(await (await POST(request(body))).json()).toEqual({ resourceId: "saved", courseId: "existing" });
    const json = await POST(new Request("http://localhost/api/courses/compile", {
      method: "POST", body: JSON.stringify(body),
    }));
    expect(await json.json()).toEqual({ resourceId: "saved" });
    expect(compiler.openLesson.mock.calls[1][2].onPreview).toBeUndefined();
  });

  it("reports a pending lesson failure in the final line", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    compiler.openLesson.mockImplementationOnce((_, __, options: CompilerOptions) => {
      options.onProgress?.("Writing");
      throw new Error("Could not review. Try again.");
    });
    const response = await POST(request({ courseId: "course", index: 2 }));
    expect((await response.text()).trim().split("\n").map((line) => JSON.parse(line))).toEqual([
      { progress: "Writing" }, { error: "Could not review. Try again." },
    ]);
  });

  it.each([
    [new DOMException("The operation was aborted due to timeout", "TimeoutError"), 504, "resume any saved work"],
    [new Error("Claude Code can't use your Claude subscription, usually because a payment is past due"), 503, "Check your Claude account"],
  ] as const)("explains a provider failure over JSON and streaming (%s)", async (error, status, advice) => {
    compiler.draftCourseOutline.mockRejectedValue(error);
    const body = { goal: "ai product management" };
    const json = await POST(new Request("http://localhost/api/courses/compile", { method: "POST", body: JSON.stringify(body) }));
    expect(json.status).toBe(status);
    const result = await json.json();
    expect(result.error).toContain(advice);
    expect(result.error).not.toContain("past due");
    const stream = await POST(request(body));
    expect(JSON.parse(await stream.text())).toEqual(result);
    expect(compiler.createAndCompileCourse).not.toHaveBeenCalled();
  });

  it.each(["reader", "request"])("stops work if the %s is cancelled during planning", async (cancellation) => {
    const active = new AbortController();
    let aborted = false;
    compiler.draftCourseOutline.mockImplementationOnce((_, options: CompilerOptions) => {
      options.onProgress?.("Planning lessons");
      return new Promise((resolve) => options.signal!.addEventListener("abort", () => {
        aborted = true;
        resolve({ rejectedSources: [] });
      }));
    });
    const response = await POST(request({ goal: "A topic" }, active.signal));
    const reader = response.body!.getReader();
    expect(new TextDecoder().decode((await reader.read()).value)).toContain("Planning lessons");
    if (cancellation === "reader") await reader.cancel();
    else {
      active.abort();
      expect((await reader.read()).done).toBe(true);
    }
    expect(aborted).toBe(true);
    expect(compiler.createAndCompileCourse).not.toHaveBeenCalled();
  });
});
