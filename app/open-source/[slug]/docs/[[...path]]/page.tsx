import { readFileSync } from "node:fs";

import matter from "gray-matter";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DocsMenu, DocsPager } from "@/components/tech/docs-menu";
import { PageContents } from "@/components/tech/page-contents";
import { ProjectBar } from "@/components/tech/project-bar";
import { getPageHeadings } from "@/lib/markdown";
import { breadcrumbJsonLd, JsonLd, techArticleJsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";
import {
  docHref,
  docPageTitle,
  docSourceUrl,
  getDoc,
  getDocs,
  getWorkshopProject,
  getWorkshopProjects,
  type DocEntry,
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
    title: docPageTitle(project, doc),
    description: doc.description || project.description,
    path: docHref(project.slug, doc),
  });
}

const readHeadings = ({ filepath }: DocEntry) =>
  getPageHeadings(matter(readFileSync(filepath, "utf8"), {}).content, filepath);

export default async function DocPage({ params }: Props) {
  const { project, doc } = await findDoc(params);
  const { default: Body } = (await import(
    `@/content/workshop/${project.slug}/docs/${doc.file}.mdx`
  )) as { default: React.ComponentType };
  const root = `/open-source/${project.slug}`;
  const path = docHref(project.slug, doc);
  const sourceUrl = docSourceUrl(project, doc);
  return (
    <div className="tech">
      <JsonLd data={techArticleJsonLd(SITE, { title: doc.title, description: doc.description, path }, project)} />
      <JsonLd
        data={breadcrumbJsonLd(SITE, [
          { name: "Open source", path: "/open-source" },
          { name: project.name, path: root },
          { name: doc.title, path },
        ])}
      />
      <ProjectBar project={project} current="Docs" />
      <div className="docs">
        <DocsMenu slug={project.slug} current={doc} />
        <article className="docs__article">
          <header className="docs__header">
            <nav aria-label="Breadcrumb" className="breadcrumb">
              <Link href="/open-source">Open source</Link>
              <Link href={root}>{project.name}</Link>
              <span>{doc.sectionLabel}</span>
            </nav>
            <h1>{doc.title}</h1>
            {doc.description ? <p>{doc.description}</p> : null}
          </header>
          <div className="prose tech-prose">
            <Body />
          </div>
          {sourceUrl ? <p className="docs__source"><a href={sourceUrl}>View this page’s source</a></p> : null}
          <DocsPager slug={project.slug} current={doc} />
        </article>
        <PageContents headings={readHeadings(doc)} />
      </div>
    </div>
  );
}
