import { notFound } from "next/navigation";

import { Masthead } from "@/components/ui/masthead";
import { WorkshopNav } from "@/components/ui/workshop-nav";
import { breadcrumbJsonLd, JsonLd, softwareJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import { getLandingFrontmatter, getWorkshopProject, getWorkshopProjects } from "@/lib/workshop";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getWorkshopProjects().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const { title, description } = getLandingFrontmatter(slug);
  return createPageMetadata(SITE, { title, description, path: `/open-source/${slug}` });
}

export default async function WorkshopProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getWorkshopProject(slug) ?? notFound();
  const { default: Landing } = (await import(`@/content/workshop/${slug}/landing.mdx`)) as {
    default: React.ComponentType;
  };
  const path = `/open-source/${slug}`;
  return (
    <>
      <JsonLd data={softwareJsonLd(SITE, project, path)} />
      <JsonLd
        data={breadcrumbJsonLd(SITE, [
          { name: "Open source", path: "/open-source" },
          { name: project.name, path },
        ])}
      />
      <Masthead heading={project.name} details={<WorkshopNav project={project} />} />
      <article className="frame py-[clamp(3rem,7vw,6rem)]">
        <div className="prose">
          <Landing />
        </div>
      </article>
    </>
  );
}
