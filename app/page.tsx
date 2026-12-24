import Link from "next/link";

import { LifeDesk } from "@/components/desk/life-desk";
import { MadeTile } from "@/components/made/made-tile";
import { PlayingIcons } from "@/components/made/playing-icons";
import { EntryList } from "@/components/ui/entry-list";
import { LogoLink } from "@/components/ui/logo-link";
import { Section } from "@/components/ui/section";
import { Whereabouts } from "@/components/ui/whereabouts";
import { FRAGMENTS } from "@/content/fragments";
import Career from "@/content/career.mdx";
import Introduction from "@/content/pages/home.mdx";
import { getArchive } from "@/lib/archive";
import { getEverythingMade } from "@/lib/made";
import { getPage, HOME_SLUG } from "@/lib/pages";
import { JsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

const page = getPage(HOME_SLUG);
const LATEST_COUNT = 6;

export const metadata = createPageMetadata(SITE, { description: page.description, path: "/" });

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="footer-link">
      {children}
    </Link>
  );
}

export default function HomePage() {
  const archive = getArchive();

  return (
    <>
      <JsonLd data={websiteJsonLd(SITE)} />
      <JsonLd data={personJsonLd(SITE.person)} />
      <div className="frame">
        <h1 className="welcome">{page.heading}</h1>
        <div className="hero">
          <div className="prose">
            <Introduction />
          </div>
          <Whereabouts />
        </div>
        <LifeDesk />
        <Section heading="Things I’ve made" aside={<MoreLink href="/open-source">Open source in detail</MoreLink>}>
          <PlayingIcons>
            <ul className="made">
              {getEverythingMade().map((thing) => (
                <MadeTile key={thing.slug} thing={thing} />
              ))}
            </ul>
          </PlayingIcons>
        </Section>
        <Section heading="Career" aside={<MoreLink href="/work">The full history</MoreLink>}>
          <div className="prose">
            <Career components={{ a: LogoLink }} />
          </div>
        </Section>
        <Section heading="Latest" aside={<MoreLink href="/archive">All {archive.length} entries</MoreLink>}>
          <EntryList entries={archive.slice(0, LATEST_COUNT)} />
        </Section>
        <Section heading="Fragments">
          <ul className="grid gap-3 text-stone">
            {FRAGMENTS.map(({ lines }) => (
              <li key={lines[0]}>{lines.join(" ")}</li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
