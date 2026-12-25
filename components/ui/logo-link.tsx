import { SiteLink } from "./site-link";

type Logo = { source: string; aspectRatio: number };

const LOGOS: Readonly<Record<string, Logo>> = {
  "actimi.com": { source: "/logos/actimi.svg", aspectRatio: 1.2 },
  "docs.ovok.com": { source: "/logos/ovok.svg", aspectRatio: 1.57 },
  "vestcodes.com": { source: "/logos/vestcodes.svg", aspectRatio: 0.84 },
  "sap.com": { source: "/logos/sap.svg", aspectRatio: 2 },
  "deutschebahn.com": { source: "/logos/deutschebahn.svg", aspectRatio: 1.3 },
  "cisco.com": { source: "/logos/cisco.svg", aspectRatio: 1.85 },
  "github.com/Esportzvio": { source: "/logos/esportzvio.svg", aspectRatio: 2 },
  "polar.sh": { source: "/logos/polar.svg", aspectRatio: 1 },
};

const addressOf = (href: string) => href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");

/** A link that carries the company's mark when there is one, tinted like the text. */
export function LogoLink({ href = "", children }: React.ComponentProps<"a">) {
  const logo = LOGOS[addressOf(href)];
  if (!logo) return <SiteLink href={href}>{children}</SiteLink>;
  const { source, aspectRatio } = logo;
  return (
    <span className="whitespace-nowrap">
      <span aria-hidden className="logo" style={{ aspectRatio, maskImage: `url(${source})` }} />
      <SiteLink href={href}>{children}</SiteLink>
    </span>
  );
}
