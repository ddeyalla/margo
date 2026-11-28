"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui";

/** How long the second click stays armed. */
const ARMED_MS = 4000;

/** Removes the Course after a second click. Its books, cards and notes are untouched. */
export function DeleteCourse({ id }: { id: string }) {
  const router = useRouter();
  const [armed, setArmed] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* Some browsers do not focus a button on click, so blur alone may never disarm it. */
  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), ARMED_MS);
    return () => clearTimeout(timer);
  }, [armed]);

  const remove = async () => {
    if (removing) return;
    setRemoving(true);
    setError(null);
    const response = await fetch(`/api/courses/${id}`, { method: "DELETE" }).catch(() => null);
    if (response?.ok) {
      /* Replace, so Back does not return to the page of a Course that is gone. */
      router.replace("/");
      return;
    }
    setRemoving(false);
    setArmed(false);
    setError("The course could not be removed.");
  };
  return (
    <span className="inline-flex items-center gap-2">
      <Button
        variant="ghost"
        disabled={removing}
        onClick={() => (armed ? void remove() : setArmed(true))}
        onBlur={() => setArmed(false)}
        /* A touch pointer always leaves after the tap, so only a mouse disarms here. The timer disarms the rest. */
        onPointerLeave={(event) => event.pointerType === "mouse" && setArmed(false)}
      >
        <Trash2 />
        {armed ? "Click again to remove" : "Remove course"}
      </Button>
      {error ? (
        <span role="alert" className="text-label text-danger">
          {error}
        </span>
      ) : null}
    </span>
  );
}
