import { MARKS } from "./marks";

/** The animated mark of something made, or its first letter until it has one. */
export function IconTile({ slug, title }: { slug: string; title: string }) {
  return (
    <span className="icon-tile" aria-hidden>
      <svg viewBox="0 0 64 64" className={`mark mark--${slug}`}>
        {MARKS[slug] ?? (
          <text x="32" y="43" textAnchor="middle" className="mark__initial">
            {title.charAt(0)}
          </text>
        )}
      </svg>
    </span>
  );
}
