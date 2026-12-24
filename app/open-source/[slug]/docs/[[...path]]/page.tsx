import { notFound } from "next/navigation";

import { DocsMenu, DocsPager } from "@/components/ui/docs-menu";
import { Masthead } from "@/components/ui/masthead";
import { WorkshopNav } from "@/components/ui/workshop-nav";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import {
  docHref,
  getDoc,
  getDocs,
  getWorkshopProject,
  getWorkshopProjects,
} from "@/lib/workshop";

type Props = { params: Promise<{ slug: string; path?: string[] }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  getWorkshopProjects().flatMap(({ slug }) =>
    getDocs(slug).map(({ segments }) => ({ slug, path: segments })),
  );

async function findDoc(params: Props["params"]) {
  const { slug, path = [] } = await params;
  const project = getWorkshopProject(slug) ?? notFound();
  const doc = getDoc(slug, path) ?? notFound();
  return { project, doc };
}

export async function generateMetadata({ params }: Props) {
  const { project, doc } = await findDoc(params);
  return createPageMetadata(SITE, {
    title: `${doc.title}, ${project.name} documentation`,
    description: doc.description || project.description,
    path: docHref(project.slug, doc),
  });
}

export default async function DocPage({ params }: Props) {
  const { project, doc } = await findDoc(params);
  const { default: Body } = (await import(
    `@/content/workshop/${project.slug}/docs/${doc.segments.join("/") || "index"}.mdx`
  )) as { default: React.ComponentType };
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(SITE, [
          { name: "Open source", path: "/open-source" },
          { name: project.name, path: `/open-source/${project.slug}` },
          { name: doc.title, path: docHref(project.slug, doc) },
        ])}
      />
      <Masthead heading={doc.title} details={<WorkshopNav project={project} />} />
      <div className="docs frame">
        <DocsMenu slug={project.slug} current={doc} />
        <article className="min-w-0">
          <div className="prose">
            <Body />
          </div>
          <DocsPager slug={project.slug} current={doc} />
        </article>
      </div>
    </>
  );
}
