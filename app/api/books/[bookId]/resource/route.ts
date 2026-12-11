import { getConfig } from "@/lib/server/config";
import { readResourcePayload } from "@/lib/server/resources";
import { withBook } from "@/lib/server/with-book";

export const GET = withBook(async ({ book, absPath }) => {
  if (book.format !== "md") {
    return Response.json({ error: "Not a Markdown resource." }, { status: 400 });
  }
  const { dataDir } = getConfig();
  const payload = await readResourcePayload(book.id, absPath, dataDir);
  return Response.json(payload, {
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
});
