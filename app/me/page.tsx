import { IconTile } from "@/components/made/icon-tile";
import { PlayingIcons } from "@/components/made/playing-icons";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { SiteLink } from "@/components/ui/site-link";
import { ThemeSwitch } from "@/components/ui/theme-switch";
import { FILM_PROFILE, PROFILES, type Profile } from "@/content/links";
import { CURRENT_PLACE } from "@/content/places";
import { getDoorways, type Doorway } from "@/lib/doorways";
import { getPage } from "@/lib/pages";
import { JsonLd, personJsonLd } from "@/lib/seo/json-ld";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata("me");

function DoorwayRow({ doorway: { title, detail, url, mark } }: { doorway: Doorway }) {
  return (
    <li>
      <SiteLink href={url} className="doorway">
        <IconTile slug={mark} title={title} />
        <span className="doorway__text">
          <span className="doorway__title">{title}</span>
          <span className="doorway__detail">{detail}</span>
        </span>
      </SiteLink>
    </li>
  );
}

function ProfileIcon({ profile: { label, url, icon } }: { profile: Profile }) {
  return (
    <li>
      <a href={url} rel="me" title={label} className="me__profile">
        <span aria-hidden className="me__icon" style={{ maskImage: `url(/logos/${icon}.svg)` }} />
        <span className="sr-only">{label}</span>
      </a>
    </li>
  );
}

export default function MePage() {
  const { city, country } = CURRENT_PLACE;
  return (
    <div className="me">
      <JsonLd data={personJsonLd(SITE.person)} />
      <header className="me__top">
        <p lang="hi" className="me__name">
          सर्वज्ञ
        </p>
        <h1>{getPage("me").heading}</h1>
        <PageBody slug="me" />
        <p className="me__place">
          {city}, {country.name}
        </p>
      </header>
      <PlayingIcons>
        <ul className="me__doorways">
          {getDoorways().map((doorway) => (
            <DoorwayRow key={doorway.url} doorway={doorway} />
          ))}
        </ul>
        <ul className="me__profiles" aria-label="Profiles">
          {[...PROFILES, FILM_PROFILE].map((profile) => (
            <ProfileIcon key={profile.url} profile={profile} />
          ))}
        </ul>
        <ThemeSwitch />
      </PlayingIcons>
    </div>
  );
}
