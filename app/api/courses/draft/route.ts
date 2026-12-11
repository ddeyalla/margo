import { draftCourseOutline } from "@/lib/server/course-compiler";
import { readObject } from "@/lib/server/with-book";
import type { CourseDepth, CourseHorizon, SittingMinutes } from "@/lib/shared/courses";
import type { BookId } from "@/lib/shared/types";

const DEPTHS = new Set<CourseDepth>(["beginner", "intermediate", "advanced"]);
const HORIZONS = new Set<CourseHorizon>(["sprint", "focused", "deep"]);
const SITTINGS = new Set<SittingMinutes>([15, 30, 45]);

/**
 * Drafts a structured Course outline from the 1-card `/plan` intake:
 * validates any pasted URLs via Slice A2 `importResource` before returning the preview.
 */
export async function POST(request: Request) {
  const body = await readObject(request);
  const goal = typeof body?.goal === "string" ? body.goal.trim() : "";
  if (!goal || goal.length > 600) {
    return Response.json({ error: "Enter a goal or topic (1 to 600 characters)." }, { status: 400 });
  }
  const depth: CourseDepth = DEPTHS.has(body?.depth as CourseDepth) ? (body?.depth as CourseDepth) : "intermediate";
  const horizon: CourseHorizon = HORIZONS.has(body?.horizon as CourseHorizon) ? (body?.horizon as CourseHorizon) : "focused";
  const sittingMinutes: SittingMinutes = SITTINGS.has(body?.sittingMinutes as SittingMinutes)
    ? (body?.sittingMinutes as SittingMinutes)
    : 30;
  const urls = Array.isArray(body?.urls)
    ? body.urls.filter((u): u is string => typeof u === "string" && u.trim().length > 0).slice(0, 8)
    : [];
  const bookIds = Array.isArray(body?.bookIds)
    ? body.bookIds.filter((id): id is BookId => typeof id === "string" && id.trim().length > 0).slice(0, 12)
    : [];

  try {
    const draft = await draftCourseOutline({ goal, depth, horizon, sittingMinutes, urls, bookIds });
    return Response.json({ draft });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not draft the course outline." },
      { status: 500 },
    );
  }
}
