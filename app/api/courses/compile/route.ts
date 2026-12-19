import { createAndCompileCourse, draftCourseOutline, openLesson } from "@/lib/server/course-compiler";
import { readObject } from "@/lib/server/with-book";

export async function POST(request: Request) {
  const body = await readObject(request);
  const goal = typeof body?.goal === "string" ? body.goal.trim() : "";
  try {
    if (body?.courseId !== undefined) {
      const { courseId, index } = body;
      if (typeof courseId !== "string" || typeof index !== "number" || !Number.isSafeInteger(index) || index < 0) {
        return Response.json({ error: "Choose a valid lesson." }, { status: 400 });
      }
      return Response.json({ resourceId: await openLesson(courseId, index) });
    }
    if (!goal || goal.length > 600) {
      return Response.json({ error: "Enter a topic or link (1 to 600 characters)." }, { status: 400 });
    }
    const draft = await draftCourseOutline({ goal, depth: "intermediate", horizon: "focused", sittingMinutes: 30 });
    if (draft.rejectedSources.length) {
      return Response.json({ error: "Could not use the supplied link. " + draft.rejectedSources[0].reason }, { status: 422 });
    }
    const { unit1ResourceId } = await createAndCompileCourse(draft);
    return Response.json({ resourceId: unit1ResourceId }, { status: 201 });
  } catch (error) {
    console.error("Lesson creation failed", error);
    return Response.json({ error: error instanceof Error && error.message.startsWith("Could not ")
      ? error.message : "Could not open the lesson. Check your source or tutor and try again." }, { status: 500 });
  }
}
