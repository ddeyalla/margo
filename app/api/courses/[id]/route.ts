import { updateCourses } from "@/lib/server/courses/store";

/** Removes a Course. Its books, cards and quiz results stay; the planning chat stays too, free to approve again. */
export async function DELETE(_request: Request, { params }: RouteContext<"/api/courses/[id]">) {
  const { id } = await params;
  await updateCourses((current) => {
    return {
      courses: current.courses.filter((course) => course.id !== id),
      plans: current.plans.map((plan) => (plan.courseId === id ? { ...plan, courseId: null } : plan)),
    };
  });
  /* Removing a Course that is already gone is done: a retried or doubled request is not a failure. */
  return new Response(null, { status: 204 });
}
