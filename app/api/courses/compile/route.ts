import { createAndCompileCourse, draftCourseOutline, openLesson, type CompilerOptions } from "@/lib/server/course-compiler";
import { readObject } from "@/lib/server/with-book";
import type { LessonEvent, LessonRequest } from "@/lib/shared/lesson-build";

async function compile(input: LessonRequest, options: CompilerOptions) {
  try {
    options.signal?.throwIfAborted();
    if ("courseId" in input) {
      const resourceId = await openLesson(input.courseId, input.index, options);
      return { status: 200, result: options.onPreview ? { resourceId, courseId: input.courseId } : { resourceId } };
    }
    const draft = await draftCourseOutline({ goal: input.goal, depth: "intermediate", horizon: "focused", sittingMinutes: 30 }, options);
    if (draft.rejectedSources.length) {
      return { status: 422, result: { error: "Could not use the supplied link. " + draft.rejectedSources[0].reason } };
    }
    options.signal?.throwIfAborted();
    const { unit1ResourceId: resourceId, course } = await createAndCompileCourse(draft, options);
    return { status: 201, result: options.onPreview ? { resourceId, courseId: course.id } : { resourceId } };
  } catch (error) {
    if (options.signal?.aborted) return { status: 499, result: { error: "Lesson cancelled." } };
    if (error instanceof Error && error.name === "TimeoutError") {
      return { status: 504, result: { error: "Lesson preparation timed out. Try again to resume any saved work." } };
    }
    if (error instanceof Error && /Claude Code can['’]t use your Claude subscription/i.test(error.message)) {
      return { status: 503, result: { error: "Claude Code could not use your subscription. Check your Claude account or choose another tutor in the book reader." } };
    }
    if (error instanceof RangeError && error.message.startsWith("Could not ")) {
      return { status: 422, result: { error: error.message } };
    }
    console.error("Lesson creation failed", error);
    const message = error instanceof Error && error.message.startsWith("Could not ")
      ? error.message : "Could not open the lesson. Check your source or tutor and try again.";
    return { status: 500, result: { error: message } };
  }
}

export async function POST(request: Request) {
  const body = await readObject(request);
  let input: LessonRequest;
  if (body?.courseId !== undefined) {
    const { courseId, index } = body;
    if (typeof courseId !== "string" || typeof index !== "number" || !Number.isSafeInteger(index) || index < 0) {
      return Response.json({ error: "Choose a valid lesson." }, { status: 400 });
    }
    input = { courseId, index };
  } else {
    const goal = typeof body?.goal === "string" ? body.goal.trim() : "";
    if (!goal || goal.length > 600) {
      return Response.json({ error: "Enter a topic or link (1 to 600 characters)." }, { status: 400 });
    }
    input = { goal };
  }

  if (!request.headers.get("Accept")?.includes("application/x-ndjson")) {
    const { status, result } = await compile(input, { signal: request.signal });
    return Response.json(result, { status });
  }

  // The last line is always the result. Older streaming clients receive progress only until then.
  const cancelled = new AbortController();
  const signal = AbortSignal.any([request.signal, cancelled.signal]);
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: LessonEvent) => {
        if (!signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(line) + "\n"));
      };
      const { result } = await compile(input, {
        signal, onProgress: (progress) => send({ progress }),
        onPreview: body?.preview === true ? send : undefined,
      });
      send(result);
      if (!cancelled.signal.aborted) controller.close();
    },
    cancel() {
      cancelled.abort();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
