import { importResource, ResourceImportError } from "@/lib/server/scrape";
import { isObject, shortText } from "@/lib/server/validate";
import { normalizeCitation, type ResourceKind } from "@/lib/shared/markdown-resource";

const ALLOWED_KINDS = new Set<ResourceKind>(["snapshot", "unit", "article", "doc", "paper", "video"]);

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!isObject(raw)) {
    return Response.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const url = shortText(raw.url, 2048) ?? undefined;
  const markdown = typeof raw.markdown === "string" && raw.markdown.trim() ? raw.markdown : undefined;
  const title = shortText(raw.title, 300) ?? undefined;
  const author = shortText(raw.author, 200);
  const publishedAt = shortText(raw.publishedAt, 40);
  const canonicalUrl = shortText(raw.canonicalUrl, 2048);
  const folder = shortText(raw.folder, 120) ?? undefined;
  const slug = shortText(raw.slug, 120) ?? undefined;
  const rawKind = shortText(raw.kind, 32);
  const kind = rawKind && ALLOWED_KINDS.has(rawKind as ResourceKind) ? (rawKind as ResourceKind) : undefined;
  const citations = Array.isArray(raw.citations)
    ? raw.citations.map(normalizeCitation).filter((c) => c !== null)
    : undefined;

  let glances: Record<string, string> | undefined;
  if (isObject(raw.glances)) {
    glances = {};
    for (const [k, v] of Object.entries(raw.glances)) {
      if (typeof v === "string" && v.trim()) glances[k] = v;
    }
  }

  try {
    const imported = await importResource({
      url,
      markdown,
      title,
      author,
      publishedAt,
      canonicalUrl,
      kind,
      folder,
      slug,
      citations,
      glances,
    });
    return Response.json(imported, { status: 201 });
  } catch (error) {
    if (error instanceof ResourceImportError) {
      return Response.json(
        { error: error.message, ...(error.validation ? { validation: error.validation } : {}) },
        { status: error.status },
      );
    }
    console.error("Resource import failed:", error);
    return Response.json({ error: "Could not import resource." }, { status: 500 });
  }
}
