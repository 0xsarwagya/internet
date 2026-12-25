import Link from "next/link";
import { notFound } from "next/navigation";

import { CommandLine } from "@/components/mdx/install";
import { PROJECT_STAGES } from "@/components/stage/project-stages";
import { DocsIndex } from "@/components/tech/docs-index";
import { ProjectBar } from "@/components/tech/project-bar";
import { SpecTable } from "@/components/tech/spec-table";
import { findCaseStudy } from "@/lib/case-studies";
import { breadcrumbJsonLd, JsonLd, softwareJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import {
  getLandingFrontmatter,
  getWorkshopProject,
  getWorkshopProjects,
  installCommand,
} from "@/lib/workshop";

type Props = { params: Promise<{ slug: string }> };
type LandingModule = { default: React.ComponentType<{ components: Record<string, () => null> }> };

export const dynamicParams = false;

export const generateStaticParams = () => getWorkshopProjects().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getWorkshopProject(slug) ?? notFound();
  const { title, description } = getLandingFrontmatter(slug);
  return createPageMetadata(SITE, {
    title: title === project.name ? `${title}: open-source ${project.language ?? "TypeScript"} project` : title,
    description,
    path: `/open-source/${slug}`,
  });
}

const nothing = () => null;

/** The page around the text already shows these. */
const SHOWN_BY_THE_PAGE = { Install: nothing, ProjectLinks: nothing };

export default async function WorkshopProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getWorkshopProject(slug) ?? notFound();
  const { default: Landing } = (await import(`@/content/workshop/${slug}/landing.mdx`)) as LandingModule;
  const path = `/open-source/${slug}`;
  const caseStudy = findCaseStudy(slug);
  const command = installCommand(project);
  return (
    <div className="tech">
      <JsonLd data={softwareJsonLd(SITE, project, path)} />
      <JsonLd
        data={breadcrumbJsonLd(SITE, [
          { name: "Open source", path: "/open-source" },
          { name: project.name, path },
        ])}
      />
      <ProjectBar project={project} current="Overview" />
      <header className="tech-hero">
        <div>
          <h1>{project.name}</h1>
          <p className="tech-hero__description">{project.description}</p>
          {command ? <CommandLine command={command} /> : null}
        </div>
        <SpecTable project={project} />
      </header>
      {PROJECT_STAGES[slug]}
      <div className="tech-body">
        <article className="prose tech-prose">
          <Landing components={SHOWN_BY_THE_PAGE} />
          {caseStudy ? (
            <p>
              <Link href={caseStudy.path}>How {caseStudy.name} was made, and what I got wrong</Link>
            </p>
          ) : null}
        </article>
        <DocsIndex slug={slug} />
      </div>
    </div>
  );
}
