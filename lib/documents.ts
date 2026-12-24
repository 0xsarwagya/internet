import { COUNTRIES, CURRENT_PLACE } from "@/content/places";
import { readFileSync } from "node:fs";

import matter from "gray-matter";

import { ROLES, STUDIES } from "@/content/experience";

import { getArchive, type Entry } from "./archive";
import { getNotes, getWriting } from "./articles";
import { toPlainMarkdown } from "./markdown";
import { connectedIdeas, IDEAS } from "./nonlinear";
import { getEverythingMade, type Made } from "./made";
import { getAllPages, HOME_SLUG } from "./pages";
import { getAllProjects } from "./projects";
import { absoluteUrl } from "./seo/canonical";
import { NAVIGATION, FOOTER_NAVIGATION, SITE } from "./site";
import { docHref, getDocs, getLandingFrontmatter, getWorkshopProjects } from "./workshop";

export type DocumentKind = "page" | "essay" | "take" | "note" | "project" | "documentation" | "experiment";

/** One public page, whatever file it comes from. Every machine format reads this list. */
export type SiteDocument = {
  kind: DocumentKind;
  path: string;
  title: string;
  description: string;
  published?: string;
  updated?: string;
  toMarkdown: () => string;
};

const NONLINEAR_PATH = "/experiments/nonlinear";
const CAREER_FILE = "content/career.mdx";
const NONLINEAR_FILE = "content/experiments/nonlinear.mdx";

const linkTo = (title: string, url: string) => `[${title}](${absoluteUrl(SITE, url)})`;

const madeLine = ({ title, url, kind, tagline }: Made) => `- ${linkTo(title, url)} (${kind}): ${tagline}`;

const madeList = () => ["## Things I’ve made", getEverythingMade().map(madeLine).join("\n")].join("\n\n");

const careerText = () => `## Career\n\n${toPlainMarkdown(readBody(CAREER_FILE), CAREER_FILE)}`;

const entryLine = ({ title, url, summary, date }: Entry) =>
  `- ${linkTo(title, url)} (${date}): ${summary}`;

const entryList = (kinds: readonly Entry["kind"][]) =>
  getArchive()
    .filter(({ kind }) => kinds.includes(kind))
    .map(entryLine)
    .join("\n");

const sectionList = () =>
  [...NAVIGATION, ...FOOTER_NAVIGATION]
    .map(({ label, path }) => `- ${linkTo(label, path)}`)
    .join("\n");

const experienceList = () =>
  [
    "## Roles\n",
    ...ROLES.map(({ role, organisation, dates }) => `- ${role}, ${organisation} (${dates})`),
    "\n## Studies\n",
    ...STUDIES.map(({ course, school, dates }) => `- ${course}, ${school} (${dates})`),
  ].join("\n");

const ideaList = () =>
  [
    "## Every idea, in words\n",
    ...IDEAS.map(({ id, label, note }) => {
      const neighbours = connectedIdeas(id).map((idea) => idea.label);
      return `- **${label}**: ${note} Connects to ${neighbours.join(", ")}.`;
    }),
  ].join("\n");

function whereaboutsList(): string {
  const { city, country } = CURRENT_PLACE;
  const countryNames = COUNTRIES.map(({ name }) => name).join(", ");
  return [
    `- Currently in: ${city}, ${country.name}`,
    `- ${COUNTRIES.length} countries: ${countryNames}`,
  ].join("\n");
}

/** What a page's template adds below its text. */
const PAGE_LISTINGS: Record<string, () => string> = {
  [HOME_SLUG]: () => `${whereaboutsList()}\n\n${madeList()}\n\n${careerText()}\n\n${sectionList()}`,
  work: experienceList,
  "open-source": () => entryList(["open-source"]),
  experiments: () => entryList(["experiment"]),
  writing: () => entryList(["essay", "take"]),
  margins: () => entryList(["note"]),
  archive: () => entryList(["essay", "take", "note", "open-source", "experiment"]),
};

function composeMarkdown(heading: string, description: string, ...parts: string[]): string {
  return [`# ${heading}`, description && `> ${description}`, ...parts].filter(Boolean).join("\n\n");
}

function pageDocuments(): SiteDocument[] {
  return getAllPages().map(({ slug, path, title, heading, description, updated, body }) => ({
    kind: "page",
    path,
    title,
    description,
    updated,
    toMarkdown: () =>
      composeMarkdown(
        heading,
        description,
        toPlainMarkdown(body, `content/pages/${slug}.mdx`),
        PAGE_LISTINGS[slug]?.() ?? "",
      ),
  }));
}

function articleDocuments(): SiteDocument[] {
  return [...getWriting(), ...getNotes()].map((article) => ({
    kind: article.kind,
    path: article.path,
    title: article.title,
    description: article.summary,
    published: article.date,
    updated: article.updated ?? article.date,
    toMarkdown: () =>
      composeMarkdown(
        article.title,
        article.summary,
        `By ${SITE.person.name}, ${article.date}.`,
        toPlainMarkdown(article.body, `content/${article.kind}/${article.slug}.mdx`),
      ),
  }));
}

const readBody = (filepath: string) => matter(readFileSync(filepath, "utf8")).content;

function workshopDocuments(): SiteDocument[] {
  return getWorkshopProjects().flatMap(({ slug, name, hasDemo }) => {
    const { title, description } = getLandingFrontmatter(slug);
    const landingFile = `content/workshop/${slug}/landing.mdx`;
    const landing: SiteDocument = {
      kind: "project",
      path: `/open-source/${slug}`,
      title,
      description,
      toMarkdown: () =>
        composeMarkdown(name, description, toPlainMarkdown(readBody(landingFile), landingFile)),
    };
    const demo: SiteDocument = {
      kind: "project",
      path: `/open-source/${slug}/demo`,
      title: `${name} demo`,
      description: `Try ${name} in a browser.`,
      toMarkdown: () =>
        composeMarkdown(
          `${name} demo`,
          description,
          "The demo is interactive and needs a browser with JavaScript.",
        ),
    };
    const docs = getDocs(slug).map((doc): SiteDocument => ({
      kind: "documentation",
      path: docHref(slug, doc),
      title: `${doc.title}, ${name} documentation`,
      description: doc.description || description,
      toMarkdown: () =>
        composeMarkdown(
          doc.title,
          doc.description,
          toPlainMarkdown(readBody(doc.filepath), doc.filepath),
        ),
    }));
    return [landing, ...(hasDemo ? [demo] : []), ...docs];
  });
}

function nonlinearDocument(): SiteDocument {
  const project = getAllProjects().find(({ url }) => url === NONLINEAR_PATH);
  if (!project) throw new Error(`No content/projects entry points at ${NONLINEAR_PATH}`);
  return {
    kind: "experiment",
    path: NONLINEAR_PATH,
    title: project.title,
    description: project.summary,
    published: project.date,
    updated: project.date,
    toMarkdown: () =>
      composeMarkdown(
        project.title,
        project.summary,
        toPlainMarkdown(readBody(NONLINEAR_FILE), NONLINEAR_FILE),
        ideaList(),
      ),
  };
}

let cachedDocuments: ReadonlyMap<string, SiteDocument> | null = null;

function documentsByPath(): ReadonlyMap<string, SiteDocument> {
  if (cachedDocuments) return cachedDocuments;
  const documents = [
    ...pageDocuments(),
    ...articleDocuments(),
    nonlinearDocument(),
    ...workshopDocuments(),
  ];
  const byPath = new Map(documents.map((document) => [document.path, document]));
  if (byPath.size !== documents.length) throw new Error("Two documents share one address");
  cachedDocuments = byPath;
  return byPath;
}

export const getDocuments = (): SiteDocument[] => [...documentsByPath().values()];

export const findDocument = (path: string) => documentsByPath().get(path);

export const markdownPath = (path: string) => (path === "/" ? "/index.md" : `${path}.md`);
