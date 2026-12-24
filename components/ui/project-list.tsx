import type { Project } from "@/lib/projects";

import { SiteLink } from "./site-link";

export type DownloadsByPackage = Readonly<Record<string, number>>;

function projectFacts(project: Project, downloads: DownloadsByPackage): string[] {
  const weekly = project.packageName ? downloads[project.packageName] : undefined;
  return [
    project.status,
    project.license,
    weekly === undefined ? undefined : `${weekly.toLocaleString("en")} npm downloads last week`,
  ].filter((fact) => fact !== undefined);
}

function ProjectRow({ project, downloads }: { project: Project; downloads: DownloadsByPackage }) {
  return (
    <article className="project">
      <h3 className="project__title">
        <SiteLink href={project.url}>{project.title}</SiteLink>
      </h3>
      <p className="project__summary">{project.summary}</p>
      <ul className="fact-row">
        {projectFacts(project, downloads).map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
        {project.repository && project.repository !== project.url ? (
          <li>
            <a href={project.repository} className="text-link">
              Source<span className="sr-only"> of {project.title}</span>
            </a>
          </li>
        ) : null}
      </ul>
    </article>
  );
}

/** Names and one-liners only. */
export function ProjectIndex({ projects }: { projects: readonly Project[] }) {
  return (
    <ul className="project-index">
      {projects.map(({ slug, url, title, summary }) => (
        <li key={slug}>
          <SiteLink href={url} className="text-link">
            {title}
          </SiteLink>
          <p className="text-stone">{summary}</p>
        </li>
      ))}
    </ul>
  );
}

export function ProjectList({
  projects,
  downloads = {},
}: {
  projects: readonly Project[];
  downloads?: DownloadsByPackage;
}) {
  return (
    <ul className="project-list">
      {projects.map((project) => (
        <li key={project.slug}>
          <ProjectRow project={project} downloads={downloads} />
        </li>
      ))}
    </ul>
  );
}
