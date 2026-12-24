import Image from "next/image";
import Link from "next/link";

import { EntryList } from "@/components/ui/entry-list";
import { ProjectList } from "@/components/ui/project-list";
import { Section } from "@/components/ui/section";
import { FRAGMENTS } from "@/content/fragments";
import { getArchive } from "@/lib/archive";
import { getWeeklyDownloads } from "@/lib/npm-downloads";
import { getPage, HOME_SLUG } from "@/lib/pages";
import { getAllProjects, packageNamesOf } from "@/lib/projects";
import { JsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import palaceAtNight from "@/public/photography/palace-facade-night-mono.jpg";

const page = getPage(HOME_SLUG);
const LATEST_COUNT = 6;
const EXPERIMENT_COUNT = 4;

export const metadata = createPageMetadata(SITE, { description: page.description, path: "/" });

function Hero() {
  return (
    <header className="hero night">
      <Image
        src={palaceAtNight}
        alt="Ludwigsburg Palace at night, its windows lit against a black sky"
        className="hero__photo"
        sizes="(max-width: 767px) 100vw, 50vw"
        fetchPriority="high"
        preload
      />
      <div className="hero__inner frame">
        <h1 className="hero__heading">{page.heading}</h1>
        <p className="hero__intro">{page.body}</p>
      </div>
    </header>
  );
}

function Fragments() {
  return (
    <section className="night" aria-label="Fragments">
      <ul className="frame grid gap-x-6 gap-y-14 py-[clamp(4rem,10vw,9rem)] md:grid-cols-2">
        {FRAGMENTS.map(({ lines }) => (
          <li
            key={lines[0]}
            className="max-w-[20ch] font-display text-[clamp(1.5rem,3vw,2.375rem)] leading-[1.15] tracking-[-0.02em]"
          >
            {lines.join(" ")}
          </li>
        ))}
      </ul>
    </section>
  );
}

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-link inline-flex min-h-11 items-center">
      {children}
    </Link>
  );
}

export default async function HomePage() {
  const projects = getAllProjects();
  const featured = projects.filter((project) => project.isFeatured);
  const archive = getArchive();
  const experiments = archive.filter(({ kind }) => kind === "experiment");
  const downloads = await getWeeklyDownloads(packageNamesOf(featured));

  return (
    <>
      <JsonLd data={websiteJsonLd(SITE)} />
      <JsonLd data={personJsonLd(SITE.person)} />
      <Hero />
      <div className="frame">
        <Section heading="Building" aside={<MoreLink href="/open-source">All open source</MoreLink>}>
          <ProjectList projects={featured} downloads={downloads} />
        </Section>
        <Section heading="Latest" aside={<MoreLink href="/archive">All {archive.length} entries</MoreLink>}>
          <EntryList entries={archive.slice(0, LATEST_COUNT)} />
        </Section>
      </div>
      <Fragments />
      <div className="frame">
        <Section heading="Experiments" aside={<MoreLink href="/experiments">Every experiment</MoreLink>}>
          <EntryList entries={experiments.slice(0, EXPERIMENT_COUNT)} />
        </Section>
      </div>
    </>
  );
}
