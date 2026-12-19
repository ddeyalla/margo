import { Suspense } from "react";
import { connection } from "next/server";
import { PageShell } from "@/components/courses/PageShell";
import { PlanChat } from "@/components/courses/PlanChat";
import { StartLearningBox } from "@/components/courses/StartLearningBox";
import { Spinner } from "@/components/ui";
import { readCourses } from "@/lib/server/courses/store";
import { readSettings } from "@/lib/server/settings";

export default function PlanPage({ searchParams }: PageProps<"/plan">) {
  return (
    <PageShell>
      <Suspense fallback={<Spinner />}>
        <Plan searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function Plan({ searchParams }: Pick<PageProps<"/plan">, "searchParams">) {
  await connection();
  const params = await searchParams;
  const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : null);
  const id = one(params.id);
  const [{ plans }, settings] = await Promise.all([readCourses(), readSettings()]);
  const plan = id ? (plans.find((p) => p.id === id) ?? null) : null;
  return plan ? (
    <PlanChat initialPlan={plan} firstMessage={null} provider={settings.provider} models={settings.models} />
  ) : <StartLearningBox initialGoal={one(params.q)?.slice(0, 600)} />;
}
