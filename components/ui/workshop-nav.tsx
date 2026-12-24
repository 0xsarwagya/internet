import type { WorkshopProject } from "@/lib/workshop";

import { SiteLink } from "./site-link";

export function WorkshopNav({ project }: { project: WorkshopProject }) {
  const root = `/open-source/${project.slug}`;
  const links = [
    { label: "Overview", href: root },
    { label: "Documentation", href: `${root}/docs` },
    { label: "Demo", href: project.hasDemo ? `${root}/demo` : undefined },
    { label: "Source", href: project.repository },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <nav aria-label={project.name} className="flex flex-wrap gap-x-6">
      {links.map(({ label, href }) => (
        <SiteLink key={label} href={href} className="text-link inline-flex min-h-11 items-center">
          {label}
        </SiteLink>
      ))}
    </nav>
  );
}
