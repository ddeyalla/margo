import { ArrowRight } from "lucide-react";
import { MAX_MESSAGE } from "@/lib/server/validate";

/**
 * Primary topic and URL entry on Home. Submits straight to `/plan?q=...` so the static Home shell stays instant
 * with zero extra client bundle.
 */
export function StartLearningBox() {
  return (
    <section aria-labelledby="start-learning" className="mb-12 flex flex-col gap-3">
      <h2 id="start-learning" className="text-section text-fog">
        Start learning
      </h2>
      <form
        action="/plan"
        method="get"
        className="flex flex-col gap-2.5 rounded-xl bg-panel p-3 shadow-canvas ring-1 ring-inset ring-line focus-within:ring-line-strong sm:flex-row sm:items-center"
      >
        <label htmlFor="learn-topic-input" className="sr-only">
          What do you want to learn?
        </label>
        <input
          id="learn-topic-input"
          name="q"
          type="text"
          required
          maxLength={MAX_MESSAGE}
          placeholder="What do you want to learn? Enter a topic or paste links."
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-2 py-1.5 text-body text-paper placeholder:text-dim focus:outline-none"
        />
        <button
          type="submit"
          className="press inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-4 text-body font-semibold text-on-accent hover:bg-accent/90"
        >
          Plan course
          <ArrowRight aria-hidden className="size-4" />
        </button>
      </form>
    </section>
  );
}
