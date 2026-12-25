import Link from "next/link";

import { LifeDesk } from "@/components/desk/life-desk";
import { MadeTile } from "@/components/made/made-tile";
import { PlayingIcons } from "@/components/made/playing-icons";
import { CaseStudyList } from "@/components/ui/case-study-list";
import { EntryList } from "@/components/ui/entry-list";
import { Invitation } from "@/components/ui/invitation";
import { LogoLink } from "@/components/ui/logo-link";
import { Section } from "@/components/ui/section";
import { Whereabouts } from "@/components/ui/whereabouts";
import { FRAGMENTS } from "@/content/fragments";
import Career from "@/content/career.mdx";
import Introduction from "@/content/pages/home.mdx";
import { getArchive } from "@/lib/archive";
import { getEverythingElseMade } from "@/lib/made";
import { getPage, HOME_SLUG } from "@/lib/pages";
import { JsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

const page = getPage(HOME_SLUG);
const LATEST_COUNT = 6;
const BEST_WORK_ID = "best-work";

export const metadata = createPageMetadata(SITE, { description: page.description, path: "/" });

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="footer-link">
      {children}
    </Link>
  );
}

function HeroActions() {
  return (
    <p className="hero__actions">
      <Link href="/contact" className="primary-button">
        Write to me
      </Link>
      <a href={`#${BEST_WORK_ID}`} className="text-link">
        Three things worth your time
      </a>
    </p>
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
          <div>
            <div className="prose">
              <Introduction />
            </div>
            <HeroActions />
          </div>
          <Whereabouts />
        </div>
        <LifeDesk />
        <section id={BEST_WORK_ID} className="best-work">
          <h2>Three to start with</h2>
          <CaseStudyList />
        </section>
        <Section heading="Career" aside={<MoreLink href="/work">The full history</MoreLink>}>
          <div className="prose">
            <Career components={{ a: LogoLink }} />
          </div>
        </Section>
        <Section heading="Everything else I’ve made" aside={<MoreLink href="/open-source">Open source in detail</MoreLink>}>
          <PlayingIcons>
            <ul className="made">
              {getEverythingElseMade().map((thing) => (
                <MadeTile key={thing.slug} thing={thing} />
              ))}
            </ul>
          </PlayingIcons>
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
        <Invitation />
      </div>
    </>
  );
}
