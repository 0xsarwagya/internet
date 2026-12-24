import Link from "next/link";

import { docHref, getDocSections } from "@/lib/workshop";

const PREVIEWED_PAGES = 4;

/** The way into the documentation from a project's landing page. */
export function DocsIndex({ slug }: { slug: string }) {
  return (
    <section className="docs-index" aria-labelledby="docs-index-heading">
      <h2 id="docs-index-heading">Documentation</h2>
      <div className="docs-index__sections">
        {getDocSections(slug).map(({ label, docs }) => (
          <div key={label}>
            <h3>{label}</h3>
            <ul>
              {docs.slice(0, PREVIEWED_PAGES).map((doc) => (
                <li key={doc.file}>
                  <Link href={docHref(slug, doc)} prefetch={false}>{doc.title}</Link>
                </li>
              ))}
            </ul>
            {docs.length > PREVIEWED_PAGES ? (
              <p>and {docs.length - PREVIEWED_PAGES} more</p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
