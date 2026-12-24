import Link from "next/link";

import { IconTile } from "@/components/made/icon-tile";
import type { WorkshopProject } from "@/lib/workshop";

type ProjectPage = "Overview" | "Docs" | "Demo";

/** Names the project and leads to its other pages. */
export function ProjectBar({ project, current }: { project: WorkshopProject; current: ProjectPage }) {
  const root = `/open-source/${project.slug}`;
  const tabs = [
    { label: "Overview", href: root },
    { label: "Docs", href: `${root}/docs` },
    ...(project.hasDemo ? [{ label: "Demo", href: `${root}/demo` }] : []),
  ];
  return (
    <div className="project-bar">
      <Link href={root} className="project-bar__name">
        <IconTile slug={project.slug} title={project.name} />
        {project.name}
      </Link>
      {project.version ? <span className="project-bar__version">v{project.version}</span> : null}
      <nav aria-label={project.name}>
        {tabs.map(({ label, href }) => (
          <Link key={label} href={href} aria-current={label === current ? "page" : undefined}>
            {label}
          </Link>
        ))}
        {project.repository ? <a href={project.repository}>Source</a> : null}
      </nav>
    </div>
  );
}
