import { resolveStaleCard } from "@/lib/server/freshness";
import { readObject } from "@/lib/server/with-book";
import type { BookId } from "@/lib/shared/types";

/**
 * Resolves a "What Changed?" stale-card refutation card on Today:
 * `{ id, bookId, cardSetId, cueId, action: "update" | "dismiss", newClaim? }`.
 */
export async function POST(request: Request) {
  const body = await readObject(request);
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const bookId = typeof body?.bookId === "string" ? (body.bookId.trim() as BookId) : null;
  const cardSetId = typeof body?.cardSetId === "string" ? body.cardSetId.trim() : "";
  const cueId = typeof body?.cueId === "string" ? body.cueId.trim() : "";
  const action = body?.action === "update" || body?.action === "dismiss" ? body.action : null;
  const newClaim = typeof body?.newClaim === "string" ? body.newClaim : undefined;

  if (!id || !bookId || !cardSetId || !cueId || !action) {
    return Response.json(
      { error: 'Expected { id, bookId, cardSetId, cueId, action: "update" | "dismiss", newClaim? }.' },
      { status: 400 },
    );
  }

  try {
    const result = await resolveStaleCard({ id, bookId, cardSetId, cueId, action, newClaim });
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Could not resolve stale card update." },
      { status: 500 },
    );
  }
}
