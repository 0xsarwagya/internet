import type { Metadata } from "next";

import type { SiteIdentity } from "./types";

export function absoluteUrl(site: Pick<SiteIdentity, "url">, path: string): string {
  return new URL(path, site.url).toString();
}

export function canonicalAlternates(
  site: SiteIdentity,
  path: string,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: path,
    types: {
      "text/markdown": path === "/" ? "/index.md" : `${path}.md`,
      ...(site.feedPath
        ? { "application/rss+xml": [{ url: site.feedPath, title: site.name }] }
        : {}),
    },
  };
}
