import { findDocument, markdownPath } from "@/lib/documents";
import { absoluteUrl } from "@/lib/seo/canonical";
import { SITE } from "@/lib/site";

const MISSING = `# Not found

> This address has no page on ${SITE.url}.

- [Everything on this site](${SITE.url}/llms.txt)
- [Archive](${SITE.url}/archive.md)
- [Content API](${SITE.url}/api/v1/content)
`;

const HEADERS = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
  "X-Robots-Tag": "noindex",
};

type Context = { params: Promise<{ path?: string[] }> };

export async function GET(_request: Request, { params }: Context) {
  const { path = [] } = await params;
  const pagePath = path.join("/") === "index" ? "/" : `/${path.join("/")}`;
  const document = findDocument(pagePath);
  if (!document) return new Response(MISSING, { status: 404, headers: HEADERS });

  return new Response(`${document.toMarkdown()}\n`, {
    headers: {
      ...HEADERS,
      "Content-Location": markdownPath(document.path),
      Link: `<${absoluteUrl(SITE, document.path)}>; rel="canonical"`,
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
