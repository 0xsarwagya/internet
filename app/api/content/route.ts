import { getDocuments, markdownPath } from "@/lib/documents";
import { absoluteUrl } from "@/lib/seo/canonical";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const documents = getDocuments().map(({ kind, path, title, description, published, updated }) => ({
    kind,
    title,
    description,
    url: absoluteUrl(SITE, path),
    markdownUrl: absoluteUrl(SITE, markdownPath(path)),
    published,
    updated,
  }));
  return Response.json(
    { site: SITE.url, author: SITE.person.name, total: documents.length, documents },
    { headers: { "X-Robots-Tag": "noindex" } },
  );
}
