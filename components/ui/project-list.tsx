import { IconTile } from "@/components/made/icon-tile";
import type { Project } from "@/lib/projects";

import { SiteLink } from "./site-link";

function projectFacts(project: Project, weeklyDownloads: number | undefined): string[] {
  return [
    project.status,
    project.license,
    weeklyDownloads === undefined ? undefined : `${weeklyDownloads.toLocaleString("en")} npm downloads last week`,
  ].filter((fact) => fact !== undefined);
}

function ProjectRow({ project, weeklyDownloads }: { project: Project; weeklyDownloads: number | undefined }) {
  return (
    <article className="project">
      <IconTile slug={project.slug} title={project.title} />
      <div>
      <h3 className="project__title">
        <SiteLink href={project.url}>{project.title}</SiteLink>
      </h3>
      <p className="project__summary">{project.summary}</p>
      <ul className="fact-row">
        {projectFacts(project, weeklyDownloads).map((fact) => (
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
      </div>
    </article>
  );
}

export function ProjectList({
  projects,
  downloadsBySlug = {},
}: {
  projects: readonly Project[];
  downloadsBySlug?: Readonly<Record<string, number>>;
}) {
  return (
    <ul className="project-list">
      {projects.map((project) => (
        <li key={project.slug}>
          <ProjectRow project={project} weeklyDownloads={downloadsBySlug[project.slug]} />
        </li>
      ))}
    </ul>
  );
}
