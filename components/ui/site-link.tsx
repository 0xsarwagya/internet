import Link from "next/link";

type SiteLinkProps = React.ComponentProps<"a"> & { href: string };

/** A client-side link for pages of this site, a plain one for everything else. */
export function SiteLink({ href, ...anchorProps }: SiteLinkProps) {
  const isPage = href.startsWith("/") && !href.startsWith("/oss-assets/");
  return isPage ? <Link href={href} {...anchorProps} /> : <a href={href} {...anchorProps} />;
}
