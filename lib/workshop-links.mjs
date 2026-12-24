import { modernHref } from "./legacy.mjs";

const ASSET_PATH = /^(?:\.\/)?assets\//;

/**
 * Project repositories write links for their own documentation root.
 * This resolves one of them to its address on this site.
 */
export function resolveWorkshopHref(href, projectSlug) {
  if (ASSET_PATH.test(href)) {
    return `/oss-assets/${projectSlug}/${href.replace(ASSET_PATH, "")}`;
  }
  if (href === "/docs" || href.startsWith("/docs/")) {
    return `/open-source/${projectSlug}${href}`;
  }
  if (href.startsWith("/") && !href.startsWith("/open-source/")) {
    return `/open-source${href}`;
  }
  return modernHref(href);
}
