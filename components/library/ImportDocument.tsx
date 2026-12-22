"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BookModal } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui";

export function ImportDocument() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"web" | "word">("web");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const file = form.get("file");
      let input;
      if (kind === "word") {
        if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".docx"))
          throw new Error("Select a .docx file.");
        if (file.size > 16_000_000) throw new Error("Choose a DOCX smaller than 16 MB.");
        const { wordMarkdown } = await import("./docx");
        const bytes = await file.arrayBuffer();
        const digest = await crypto.subtle.digest("SHA-256", bytes);
        const slug = "word-" + Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, "0")).join("");
        input = { markdown: wordMarkdown(new Uint8Array(bytes)), kind: "doc", title: file.name.slice(0, -5), slug };
      } else input = { url: form.get("url") };
      const result = await fetch("/api/resources/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error || "Import failed.");
      setOpen(false);
      router.push("/book/" + data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not import this document.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="h-7 rounded-sm bg-panel-raised px-2.5 text-label font-medium text-paper shadow-chip hover:bg-panel-hover"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
      >
        Import
      </button>
      {open && (
        <BookModal
          label="Import document"
          heading="Import document"
          closeLabel="Close import"
          lightDismiss={false}
          onClose={() => {
            if (!busy) setOpen(false);
          }}
        >
          <form className="flex flex-col gap-4 p-5 text-body text-paper" onSubmit={submit}>
            <Segmented
              label="Source"
              value={kind}
              options={[
                { value: "web", label: "Web article" },
                { value: "word", label: "Word document" },
              ]}
              onChange={(value) => {
                if (!busy) {
                  setKind(value);
                  setError("");
                }
              }}
            />
            {kind === "web" ? (
              <label>
                Public article URL
                <input
                  name="url"
                  type="url"
                  required
                  disabled={busy}
                  maxLength={2048}
                  placeholder="https://…"
                  className="mt-2 block w-full rounded-md bg-tint p-2"
                />
              </label>
            ) : (
              <label>
                Word document (.docx)
                <input
                  type="file"
                  name="file"
                  accept=".docx"
                  required
                  disabled={busy}
                  className="my-2 block w-full file:mr-2 file:rounded-sm file:bg-tint file:px-2 file:py-1"
                />
                <span className="text-label text-dim">
                  Imports headings and body text. Images, equations and table layout stay in the original file.
                </span>
              </label>
            )}
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className="rounded-md bg-tint-strong p-2 font-medium hover:bg-panel-hover">
              {busy ? "Importing…" : "Import and read"}
            </button>
          </form>
        </BookModal>
      )}
    </>
  );
}
