import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/courses/PageShell";
import { PlanIntake } from "@/components/courses/PlanIntake";
import { Spinner } from "@/components/ui";
import { readCourses } from "@/lib/server/courses/store";
import { readSettings } from "@/lib/server/settings";
import { MAX_MESSAGE } from "@/lib/server/validate";

/** The home chat that plans a Course. `?q=` starts it with that message; `?id=` reopens a chat. */
export default function PlanPage({ searchParams }: PageProps<"/plan">) {
  return (
    <PageShell>
      <h1 className="mb-6 text-display text-paper">Plan a course</h1>
      <Suspense fallback={<Spinner />}>
        <Plan searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

/** The `?q=` message, unless it is longer than the server takes: it would only fail, and again at each reload. */
const startText = (text: string | null) => (text && text.length <= MAX_MESSAGE ? text : null);

async function Plan({ searchParams }: Pick<PageProps<"/plan">, "searchParams">) {
  await connection();
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : null);
  const id = one(params.id);
  const [{ plans }, settings] = await Promise.all([readCourses(), readSettings()]);
  const plan = id ? (plans.find((p) => p.id === id) ?? null) : null;
  return (
    <PlanIntake
      initialGoal={plan ? null : startText(one(params.q))}
      initialPlan={plan}
      provider={settings.provider}
      models={settings.models}
    />
  );
}
