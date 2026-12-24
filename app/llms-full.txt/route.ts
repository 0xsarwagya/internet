import { getDocuments } from "@/lib/documents";
import { absoluteUrl } from "@/lib/seo/canonical";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const pages = getDocuments().map(
    (document) => `Source: ${absoluteUrl(SITE, document.path)}\n\n${document.toMarkdown()}`,
  );
  return new Response(`${pages.join("\n\n---\n\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
