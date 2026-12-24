import { SiteLink } from "../ui/site-link";

type ProjectLinksProps = Partial<Record<"docs" | "demo" | "repository" | "npm", string>>;

export function ProjectLinks({ docs, demo, repository, npm }: ProjectLinksProps) {
  const links = [
    { label: "Documentation", href: docs },
    { label: "Demo", href: demo },
    { label: "Source", href: repository },
    { label: "npm", href: npm },
  ].filter((link): link is { label: string; href: string } => Boolean(link.href));

  return (
    <nav aria-label="Project links" className="flex flex-wrap gap-x-6">
      {links.map(({ label, href }) => (
        <SiteLink key={label} href={href} className="text-link inline-flex min-h-11 items-center">
          {label}
        </SiteLink>
      ))}
    </nav>
  );
}
