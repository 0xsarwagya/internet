import { SiteLink } from "@/components/ui/site-link";
import type { Made } from "@/lib/made";

import { MARKS } from "./marks";

export function MadeTile({ thing: { slug, title, kind, tagline, url } }: { thing: Made }) {
  return (
    <li className="made__item">
      <SiteLink href={url} className="made__link">
        <span className="made__icon" aria-hidden>
          <svg viewBox="0 0 64 64" className={`mark mark--${slug}`}>
            {MARKS[slug] ?? (
              <text x="32" y="43" textAnchor="middle" className="mark__initial">
                {title.charAt(0)}
              </text>
            )}
          </svg>
        </span>
        <span className="made__title">{title}</span>
      </SiteLink>
      <p className="made__tagline">{tagline}</p>
      <p className="made__kind">{kind}</p>
    </li>
  );
}
