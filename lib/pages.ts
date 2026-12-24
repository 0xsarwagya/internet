import { readContentFiles, requireDate, requireText } from "./frontmatter";

export type SitePage = {
  slug: string;
  path: string;
  /** Browser and search title. */
  title: string;
  /** The H1. */
  heading: string;
  description: string;
  updated: string;
  body: string;
};

export const HOME_SLUG = "home";

let cachedPages: SitePage[] | null = null;

export function getAllPages(): SitePage[] {
  cachedPages ??= readContentFiles("content/pages").map((file) => ({
    slug: file.slug,
    path: file.slug === HOME_SLUG ? "/" : `/${file.slug}`,
    title: requireText(file, "title"),
    heading: requireText(file, "heading"),
    description: requireText(file, "description"),
    updated: requireDate(file, "updated"),
    body: file.body,
  }));
  return cachedPages;
}

export function getPage(slug: string): SitePage {
  const page = getAllPages().find((candidate) => candidate.slug === slug);
  if (!page) throw new Error(`No content/pages/${slug}.mdx`);
  return page;
}
