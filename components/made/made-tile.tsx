import { SiteLink } from "@/components/ui/site-link";
import type { Made } from "@/lib/made";

import { IconTile } from "./icon-tile";

export function MadeTile({ thing: { slug, title, kind, tagline, url } }: { thing: Made }) {
  return (
    <li className="made__item">
      <SiteLink href={url} className="made__link">
        <IconTile slug={slug} title={title} />
        <span className="made__title">{title}</span>
      </SiteLink>
      <p className="made__tagline">{tagline}</p>
      <p className="made__kind">{kind}</p>
    </li>
  );
}
