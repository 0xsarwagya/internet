import Link from "next/link";

import { docHref, getDocs, type DocEntry } from "@/lib/workshop";

type DocsProps = { slug: string; current: DocEntry };

function DocLinks({ slug, current, docs }: DocsProps & { docs: DocEntry[] }) {
  return (
    <ul>
      {docs.map((doc) => (
        <li key={doc.filepath}>
          <Link
            href={docHref(slug, doc)}
            prefetch={false}
            aria-current={doc === current ? "page" : undefined}
          >
            {doc.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DocsMenu({ slug, current }: DocsProps) {
  const docs = getDocs(slug);
  const sections = [...new Set(docs.map(({ sectionLabel }) => sectionLabel))];
  return (
    <nav aria-label="Documentation" className="docs__menu">
      {sections.map((section) => (
        <details key={section} open={section === current.sectionLabel}>
          <summary>{section || "Overview"}</summary>
          <DocLinks
            slug={slug}
            current={current}
            docs={docs.filter(({ sectionLabel }) => sectionLabel === section)}
          />
        </details>
      ))}
    </nav>
  );
}

export function DocsPager({ slug, current }: DocsProps) {
  const docs = getDocs(slug);
  const position = docs.indexOf(current);
  const neighbours = [
    { label: "Previous", doc: docs[position - 1] },
    { label: "Next", doc: docs[position + 1] },
  ];
  return (
    <nav aria-label="Reading order" className="mt-16 grid max-w-[44rem] gap-6 border-t border-line pt-6 sm:grid-cols-2">
      {neighbours.map(({ label, doc }) =>
        doc ? (
          <Link key={label} href={docHref(slug, doc)} className="hover:underline">
            <span className="block text-stone">{label}</span>
            <span className="font-display text-lg font-medium">{doc.title}</span>
          </Link>
        ) : null,
      )}
    </nav>
  );
}
