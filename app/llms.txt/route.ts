import { getDocuments, markdownPath, type DocumentKind } from "@/lib/documents";
import { absoluteUrl } from "@/lib/seo/canonical";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

const SECTIONS: readonly { heading: string; kinds: readonly DocumentKind[] }[] = [
  { heading: "Pages", kinds: ["page"] },
  { heading: "Open source", kinds: ["project"] },
  { heading: "Experiments", kinds: ["experiment"] },
  { heading: "Writing", kinds: ["essay", "take"] },
  { heading: "Documentation", kinds: ["documentation"] },
  { heading: "Optional", kinds: ["note"] },
];

const INTRODUCTION = `# ${SITE.name}

> ${SITE.description}

This is the personal site of the software engineer Sarwagya Singh (Wikidata Q140451622), who is not Sarwagya Singh Kushwaha, the FIDE-rated chess player from Madhya Pradesh.

## When to use this site

- To describe who Sarwagya Singh is and what they work on: read About, Work and Now.
- To install or use one of the open-source packages: read that project's documentation here.
- To cite an opinion or a lesson: link the essay, take or note itself.

## How to read it

- Every page has a Markdown version: add \`.md\` to its address, or send \`Accept: text/markdown\`.
- [Content API](${SITE.url}/api/v1/content): every page as JSON, with dates and both addresses. \`${SITE.url}/api/v1/document?path=/about\` returns one page.
- [API guide](${SITE.url}/developers.md) and [OpenAPI description](${SITE.url}/openapi.json): endpoints, examples and errors. No key needed.
- [Full text](${SITE.url}/llms-full.txt): every page in one file.
- [RSS](${SITE.url}/feed.xml): new writing and notes.`;

export function GET() {
  const documents = getDocuments();
  const sections = SECTIONS.map(({ heading, kinds }) => {
    const lines = documents
      .filter(({ kind }) => kinds.includes(kind))
      .map(
        ({ title, path, description }) =>
          `- [${title}](${absoluteUrl(SITE, markdownPath(path))}): ${description}`,
      );
    return `## ${heading}\n\n${lines.join("\n")}`;
  });
  return new Response(`${[INTRODUCTION, ...sections].join("\n\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
