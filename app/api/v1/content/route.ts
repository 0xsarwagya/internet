import { describeDocument } from "@/lib/content-api";
import { getDocuments } from "@/lib/documents";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const documents = getDocuments().map(describeDocument);
  return Response.json(
    { site: SITE.url, author: SITE.person.name, total: documents.length, documents },
    { headers: { "X-Robots-Tag": "noindex" } },
  );
}
