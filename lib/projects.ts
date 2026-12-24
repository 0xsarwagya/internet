import {
  optionalText,
  readContentFiles,
  requireDate,
  requireOneOf,
  requireText,
  requireUrl,
} from "./frontmatter";

const SHELVES = ["open-source", "experiment"] as const;
const STATUSES = [
  "stable",
  "beta",
  "experimental",
  "early development",
  "live",
  "stopped",
] as const;

export type Project = {
  slug: string;
  title: string;
  summary: string;
  /** One short line, for places too small for the summary. */
  tagline: string;
  shelf: (typeof SHELVES)[number];
  /** What to call it when the shelf name is not the right word. */
  label?: string;
  status: (typeof STATUSES)[number];
  /** The day the repository or site went public. */
  date: string;
  url: string;
  repository?: string;
  license?: string;
  packageName?: string;
  /** The start of every package name, for a project published as many packages. */
  packageFamily?: string;
};

let cachedProjects: Project[] | null = null;

export function getAllProjects(): Project[] {
  cachedProjects ??= readContentFiles("content/projects")
    .map((file) => ({
      slug: file.slug,
      title: requireText(file, "title"),
      summary: requireText(file, "summary"),
      tagline: requireText(file, "tagline"),
      shelf: requireOneOf(file, "shelf", SHELVES),
      label: optionalText(file, "label"),
      status: requireOneOf(file, "status", STATUSES),
      date: requireDate(file, "date"),
      url: requireUrl(file, "url"),
      repository: optionalText(file, "repository"),
      license: optionalText(file, "license"),
      packageName: optionalText(file, "package"),
      packageFamily: optionalText(file, "packageFamily"),
    }))
    .sort((left, right) => right.date.localeCompare(left.date));
  return cachedProjects;
}

export function getProjectsOnShelf(shelf: Project["shelf"]): Project[] {
  return getAllProjects().filter((project) => project.shelf === shelf);
}
