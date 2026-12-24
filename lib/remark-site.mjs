import GithubSlugger from "github-slugger";

import { modernHref } from "./legacy.mjs";
import { resolveWorkshopHref } from "./workshop-links.mjs";

const LINK_ATTRIBUTES = new Set(["src", "poster", "href", "url", "docs", "demo"]);
const WORKSHOP_FILE = /content\/workshop\/(.+)$/;

function hrefResolver(filepath) {
  const sourcePath = WORKSHOP_FILE.exec(filepath)?.[1];
  return sourcePath ? (href) => resolveWorkshopHref(href, sourcePath) : modernHref;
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

const textOf = (node) => node.value ?? (node.children ?? []).map(textOf).join("");

function nameHeadings(tree) {
  const slugger = new GithubSlugger();
  for (const node of tree.children) {
    if (node.type === "heading") node.data = { ...node.data, hProperties: { id: slugger.slug(textOf(node)) } };
  }
}

const isPageTitle = (node) => node.type === "heading" && node.depth === 1;

/** The page template renders the title, so a body never carries its own h1. */
export default function remarkSite() {
  return (tree, file) => {
    tree.children = tree.children.filter((node) => !isPageTitle(node));
    nameHeadings(tree);
    rewriteLinks(tree, hrefResolver(file.path ?? ""));
  };
}
