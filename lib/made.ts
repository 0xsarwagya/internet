import { SHELF_ORDER, VENTURES } from "../content/ventures";
import { getCaseStudies } from "./case-studies";
import { getAllProjects, type Project } from "./projects";

export type Made = { slug: string; title: string; kind: string; tagline: string; url: string };

const KIND_BY_SHELF: Readonly<Record<Project["shelf"], string>> = {
  "open-source": "Open source",
  experiment: "Experiment",
};

/** A project missing from the order goes last instead of disappearing. */
function shelfPosition({ slug }: Made): number {
  const position = SHELF_ORDER.indexOf(slug);
  return position === -1 ? SHELF_ORDER.length : position;
}

/** The shelf without the projects a case study already covers. */
export function getEverythingElseMade(): Made[] {
  const toldInFull = new Set(getCaseStudies().map(({ slug }) => slug));
  return getEverythingMade().filter(({ slug }) => !toldInFull.has(slug));
}

export function getEverythingMade(): Made[] {
  const projects = getAllProjects().map(({ slug, title, shelf, label, tagline, url }) => ({
    slug,
    title,
    kind: label ?? KIND_BY_SHELF[shelf],
    tagline,
    url,
  }));
  return [...VENTURES, ...projects].sort((left, right) => shelfPosition(left) - shelfPosition(right));
}
