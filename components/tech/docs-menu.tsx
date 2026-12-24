import Link from "next/link";

import { docHref, getDocs, getDocSections, type DocEntry } from "@/lib/workshop";

type DocsProps = { slug: string; current: DocEntry };

export function DocsMenu({ slug, current }: DocsProps) {
  return (
    <details className="docs-menu">
      <summary>All pages</summary>
      <nav aria-label="Documentation">
        {getDocSections(slug).map(({ label, docs }) => (
          <details key={label} open={label === current.sectionLabel}>
            <summary>{label}</summary>
            <ul>
              {docs.map((doc) => (
                <li key={doc.file}>
                  <Link
                    href={docHref(slug, doc)}
                    prefetch={false}
                    aria-current={doc.file === current.file ? "page" : undefined}
                  >
                    {doc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
    </details>
  );
}

export function DocsPager({ slug, current }: DocsProps) {
  const docs = getDocs(slug);
  const position = docs.findIndex(({ file }) => file === current.file);
  const neighbours = [
    { label: "Previous", doc: docs[position - 1] },
    { label: "Next", doc: docs[position + 1] },
  ];
  return (
    <nav aria-label="Reading order" className="docs-pager">
      {neighbours.map(({ label, doc }) =>
        doc ? (
          <Link key={label} href={docHref(slug, doc)}>
            <span>{label}</span>
            {doc.title}
          </Link>
        ) : null,
      )}
    </nav>
  );
}
