import { execFile } from "node:child_process";
import path from "node:path";
import { readCapped } from "@/lib/server/body";

let active = 0;

export async function POST(request: Request) {
  if (process.platform !== "darwin") return new Response(null, { status: 501 });
  if (request.headers.get("content-type") !== "image/jpeg") return new Response(null, { status: 415 });
  if (active >= 2) return new Response(null, { status: 429 });
  active++;
  try {
    const bytes = await readCapped(request, 6_000_000);
    if (!bytes) return new Response(null, { status: 413 });
    if (bytes[0] !== 255 || bytes[1] !== 216) return new Response(null, { status: 400 });
    const binary = path.resolve(/*turbopackIgnore: true*/ process.cwd(), "margo-ocr");
    return await new Promise<Response>((resolve) => {
      const child = execFile(binary, [], { timeout: 60_000, maxBuffer: 512000, signal: request.signal }, (error, text) =>
        resolve(error ? new Response(null, { status: 422 }) : new Response(text.trim())),
      );
      child.stdin?.on("error", () => {}).end(bytes);
    });
  } finally {
    active--;
  }
}
