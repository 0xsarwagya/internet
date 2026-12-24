import { notFound } from "next/navigation";

import { Masthead } from "@/components/ui/masthead";
import { WorkshopNav } from "@/components/ui/workshop-nav";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import { getWorkshopProject, getWorkshopProjects } from "@/lib/workshop";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  getWorkshopProjects()
    .filter(({ hasDemo }) => hasDemo)
    .map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getWorkshopProject(slug) ?? notFound();
  return createPageMetadata(SITE, {
    title: `${project.name} demo`,
    description: `Try ${project.name} in this browser. ${project.description}`,
    path: `/open-source/${slug}/demo`,
  });
}

export default async function DemoPage({ params }: Props) {
  const { slug } = await params;
  const project = getWorkshopProject(slug) ?? notFound();
  const { default: Demo } = (await import(`@/content/workshop/${slug}/demo/index.tsx`)) as {
    default: React.ComponentType;
  };
  return (
    <>
      <Masthead heading={`${project.name} demo`} details={<WorkshopNav project={project} />} />
      <div className="frame py-[clamp(3rem,7vw,6rem)]">
        <p className="mb-10 max-w-[44rem]">
          This runs the published package in your browser, and says so plainly when the browser cannot
          do something.
        </p>
        <Demo />
      </div>
    </>
  );
}
