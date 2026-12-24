import { modernHref } from "./legacy.mjs";

const PLACEHOLDER_ORIGIN = "https://workshop.invalid";
const RELATIVE_PATH = /^\.{1,2}\//;
const ASSET_PATH = /^(?:\.\/)?assets\//;

function resolveRelativeHref(href, sourcePath) {
  const { pathname, hash } = new URL(href, `${PLACEHOLDER_ORIGIN}/open-source/${sourcePath}`);
  return pathname.replace(/\.mdx?$/, "").replace(/\/(?:index)?$/, "") + hash;
}

/**
 * Project repositories write links for their own documentation root.
 * This resolves one of them to its address on this site.
 * `sourcePath` is the file below content/workshop that holds the link.
 */
export function resolveWorkshopHref(href, sourcePath) {
  const [projectSlug] = sourcePath.split("/");
  if (ASSET_PATH.test(href)) {
    return `/oss-assets/${projectSlug}/${href.replace(ASSET_PATH, "")}`;
  }
  if (RELATIVE_PATH.test(href)) return resolveRelativeHref(href, sourcePath);
  if (href === "/docs" || href.startsWith("/docs/")) {
    return `/open-source/${projectSlug}${href}`;
  }
  if (href.startsWith("/") && !href.startsWith("/open-source/")) {
    return `/open-source${href}`;
  }
  return modernHref(href);
}
