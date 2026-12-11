import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { findBook } from "@/lib/server/library";
import { bookNotFound } from "@/lib/server/with-book";

const SAFE_ASSET = /^[0-9a-f]{16}\.(?:png|jpg|webp|gif|svg)$/i;
const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: NextRequest,
  ctx: { params: Promise<{ bookId: string; file: string }> },
): Promise<Response> {
  const { bookId, file } = await ctx.params;
  const found = await findBook(bookId);
  if (!found) return bookNotFound();
  if (found.book.format !== "md") {
    return Response.json({ error: "Assets are only available for Markdown resources." }, { status: 404 });
  }
  if (!file || !SAFE_ASSET.test(file)) {
    return Response.json({ error: "Invalid asset filename." }, { status: 400 });
  }
  const assetPath = path.join(/*turbopackIgnore: true*/ path.dirname(found.absPath), "assets", file);
  try {
    const bytes = await readFile(assetPath);
    const ext = path.extname(file).toLowerCase();
    return new Response(bytes, {
      status: 200,
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return Response.json({ error: "Asset not found." }, { status: 404 });
  }
}
