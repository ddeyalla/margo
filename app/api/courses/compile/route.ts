import { createAndCompileCourse, type CourseDraftResult } from "@/lib/server/course-compiler";
import { readObject } from "@/lib/server/with-book";

/**
 * Creates a Course from a structured draft and compiles Unit 1 immediately (Unit-1-first),
 * while Units 2..N compile in the background.
 */
export async function POST(request: Request) {
  const body = await readObject(request);
  const draft = body?.draft as CourseDraftResult | undefined;
  if (!draft || typeof draft !== "object" || typeof draft.name !== "string" || !Array.isArray(draft.units) || !draft.units.length) {
    return Response.json({ error: "Expected a valid { draft } with at least one unit." }, { status: 400 });
  }

  try {
    const result = await createAndCompileCourse(draft);
    return Response.json(result, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not compile Unit 1." },
      { status: 500 },
    );
  }
}
