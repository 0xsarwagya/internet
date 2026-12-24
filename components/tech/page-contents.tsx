import type { PageHeading } from "@/lib/markdown";

const FEWEST_WORTH_LISTING = 2;

export function PageContents({ headings }: { headings: readonly PageHeading[] }) {
  if (headings.length < FEWEST_WORTH_LISTING) return <div className="page-contents" />;
  return (
    <nav aria-labelledby="page-contents-label" className="page-contents">
      <p id="page-contents-label">On this page</p>
      <ul>
        {headings.map(({ id, text, depth }) => (
          <li key={id} data-depth={depth}>
            <a href={`#${id}`}>{text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
