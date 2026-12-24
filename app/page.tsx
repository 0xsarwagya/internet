import Link from "next/link";

import { LifeDesk } from "@/components/desk/life-desk";
import { EntryList } from "@/components/ui/entry-list";
import { LogoLink } from "@/components/ui/logo-link";
import { ProjectIndex } from "@/components/ui/project-list";
import { Section } from "@/components/ui/section";
import { Whereabouts } from "@/components/ui/whereabouts";
import { FRAGMENTS } from "@/content/fragments";
import Introduction from "@/content/pages/home.mdx";
import { getArchive } from "@/lib/archive";
import { getPage, HOME_SLUG } from "@/lib/pages";
import { getAllProjects } from "@/lib/projects";
import { JsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

const page = getPage(HOME_SLUG);
const LATEST_COUNT = 6;
const EXPERIMENT_COUNT = 4;

export const metadata = createPageMetadata(SITE, { description: page.description, path: "/" });

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="footer-link">
      {children}
    </Link>
  );
}

export default function HomePage() {
  const featured = getAllProjects().filter((project) => project.isFeatured);
  const archive = getArchive();
  const experiments = archive.filter(({ kind }) => kind === "experiment");

  return (
    <>
      <JsonLd data={websiteJsonLd(SITE)} />
      <JsonLd data={personJsonLd(SITE.person)} />
      <div className="frame">
        <h1 className="welcome">{page.heading}</h1>
        <div className="hero">
          <div className="prose">
            <Introduction components={{ a: LogoLink }} />
          </div>
          <Whereabouts />
        </div>
        <LifeDesk />
        <Section heading="Building" aside={<MoreLink href="/open-source">All open source</MoreLink>}>
          <ProjectIndex projects={featured} />
        </Section>
        <Section heading="Latest" aside={<MoreLink href="/archive">All {archive.length} entries</MoreLink>}>
          <EntryList entries={archive.slice(0, LATEST_COUNT)} />
        </Section>
        <Section heading="Experiments" aside={<MoreLink href="/experiments">Every experiment</MoreLink>}>
          <EntryList entries={experiments.slice(0, EXPERIMENT_COUNT)} />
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
