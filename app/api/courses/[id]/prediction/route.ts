import { updateCourses } from "@/lib/server/courses/store";
import { readObject } from "@/lib/server/with-book";

/**
 * Saves the Learner's Prediction Prompt guess or skip state for a Unit in a Course.
 * Zero grade, zero penalty.
 */
export async function POST(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await readObject(request);
  const unitIndex = typeof body?.unitIndex === "number" && Number.isInteger(body.unitIndex) ? body.unitIndex : -1;
  const guess = typeof body?.guess === "string" ? body.guess.trim().slice(0, 500) : undefined;
  const skipped = body?.skipped === true;

  if (unitIndex < 0 || (!skipped && !guess)) {
    return Response.json({ error: "Expected { unitIndex, guess } or { unitIndex, skipped: true }." }, { status: 400 });
  }

  let updated = false;
  await updateCourses((current) => ({
    ...current,
    courses: current.courses.map((course) => {
      if (course.id !== id || !course.units[unitIndex]) return course;
      updated = true;
      return {
        ...course,
        updatedAt: new Date().toISOString(),
        units: course.units.map((unit, idx) =>
          idx === unitIndex
            ? {
                ...unit,
                ...(guess !== undefined ? { predictionGuess: guess, predictionSkipped: false } : {}),
                ...(skipped ? { predictionSkipped: true } : {}),
              }
            : unit,
        ),
      };
    }),
  }));

  if (!updated) return Response.json({ error: "Course or Unit not found." }, { status: 404 });
  return Response.json({ ok: true });
}
