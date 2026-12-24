import { modernHref } from "./legacy.mjs";
import { resolveWorkshopHref } from "./workshop-links.mjs";

const LINK_ATTRIBUTES = new Set(["src", "poster", "href", "url", "docs", "demo"]);
const WORKSHOP_FILE = /content\/workshop\/([^/]+)\//;

function hrefResolver(filepath) {
  const projectSlug = WORKSHOP_FILE.exec(filepath)?.[1];
  return projectSlug ? (href) => resolveWorkshopHref(href, projectSlug) : modernHref;
}

function rewriteLinks(node, resolveHref) {
  if (node.type === "image" || node.type === "link" || node.type === "definition") {
    node.url = resolveHref(node.url);
  }
  for (const attribute of node.attributes ?? []) {
    if (LINK_ATTRIBUTES.has(attribute.name) && typeof attribute.value === "string") {
      attribute.value = resolveHref(attribute.value);
    }
  }
  for (const child of node.children ?? []) rewriteLinks(child, resolveHref);
}

const isPageTitle = (node) => node.type === "heading" && node.depth === 1;

/** The page template renders the title, so a body never carries its own h1. */
export default function remarkSite() {
  return (tree, file) => {
    tree.children = tree.children.filter((node) => !isPageTitle(node));
    rewriteLinks(tree, hrefResolver(file.path ?? ""));
  };
}
