import { COUNTRIES, CURRENT_PLACE } from "@/content/places";
import { readFileSync } from "node:fs";

import matter from "gray-matter";

import { DESK_THINGS } from "../content/desk";
import { FILM_PROFILE, INVITATION, PROFILES } from "../content/links";
import { FRAGMENTS } from "../content/fragments";
import { PHOTOGRAPHS } from "../content/photography";
import { ROLES, STUDIES } from "@/content/experience";

import { getArchive, type Entry } from "./archive";
import { getNotes, getWriting } from "./articles";
import { getDoorways } from "./doorways";
import { findCaseStudy, getCaseStudies, type CaseStudy } from "./case-studies";
import { toPlainMarkdown } from "./markdown";
import {
  BRAIN_LAYERS,
  BRAIN_LIMITS,
  BRAIN_MESSAGE,
  BRAIN_SOURCES,
  describeTopic,
} from "./adhd-brain";
import { describeBridges, IDEAS } from "./nonlinear";
import { getEverythingElseMade, type Made } from "./made";
import { getAllPages, HOME_SLUG } from "./pages";
import { getAllProjects, getProjectsOnShelf, type Project } from "./projects";
import { absoluteUrl } from "./seo/canonical";
import { NAVIGATION, FOOTER_NAVIGATION, SITE } from "./site";
import { docHref, docPageTitle, getDocs, getLandingFrontmatter, getWorkshopProjects } from "./workshop";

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

const madeList = () => underHeading("Everything else I’ve made", getEverythingElseMade().map(madeLine));

const caseStudyLine = ({ title, path, pitch, proof }: CaseStudy) => `- ${linkTo(title, path)}: ${pitch} ${proof}`;

const caseStudyList = (heading: string) => underHeading(heading, getCaseStudies().map(caseStudyLine));

const careerText = () => `## Career\n\n${toPlainMarkdown(readBody(CAREER_FILE), CAREER_FILE)}`;

const entryLine = ({ title, url, summary, date }: Entry) =>
  `- ${linkTo(title, url)} (${date}): ${summary}`;

const entryList = (kinds: readonly Entry["kind"][]) =>
  getArchive()
    .filter(({ kind }) => kinds.includes(kind))
    .map(entryLine)
    .join("\n");

const LATEST_COUNT = 6;

const underHeading = (heading: string, lines: readonly string[]) => [`## ${heading}`, lines.join("\n")].join("\n\n");

const latestList = () => underHeading("Latest", getArchive().slice(0, LATEST_COUNT).map(entryLine));

const deskList = () =>
  underHeading("Things on my desk", DESK_THINGS.map(({ label, href }) => `- ${linkTo(label, href)}`));

const fragmentList = () => underHeading("Fragments", FRAGMENTS.map(({ lines }) => `- ${lines.join(" ")}`));

const photographList = () =>
  underHeading("Photographs", PHOTOGRAPHS.map(({ subject, place }) => `- ${subject}. ${place}`));

function projectLine({ title, url, summary, status, license, packageName, repository }: Project): string {
  const facts = [
    status,
    license,
    packageName && `npm: ${packageName}`,
    repository && linkTo("source", repository),
  ].filter(Boolean);
  return `- ${linkTo(title, url)}: ${summary} (${facts.join(", ")})`;
}

const projectLines = (shelf: Project["shelf"]) => getProjectsOnShelf(shelf).map(projectLine).join("\n");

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
    "## Every interest, in words\n",
    ...IDEAS.map(({ id, title, note }) => `- **${title}**: ${note} ${describeBridges(id)}`),
  ].join("\n");

const brainNotes = () =>
  [
    "## ADHD, the brain in motion\n",
    `${BRAIN_MESSAGE}\n`,
    `${BRAIN_LIMITS}\n`,
    ...BRAIN_LAYERS.flatMap(({ title, summary, topics }) => [
      `### ${title}\n`,
      `${summary}\n`,
      ...topics.map((topic) => `- **${topic.title}**: ${describeTopic(topic)}`),
      "",
    ]),
    "### Sources\n",
    ...BRAIN_SOURCES.map(({ label, url }) => `- [${label}](${url})`),
  ].join("\n");

const contactText = () =>
  underHeading(INVITATION.heading, [`${INVITATION.text} [${SITE.person.email}](mailto:${SITE.person.email})`]);

const whereaboutsLine = () => `${CURRENT_PLACE.city}, ${CURRENT_PLACE.country.name}`;

function whereaboutsList(): string {
  const { city, country } = CURRENT_PLACE;
  const countryNames = COUNTRIES.map(({ name }) => name).join(", ");
  return [
    `- Currently in: ${city}, ${country.name}`,
    `- ${COUNTRIES.length} countries: ${countryNames}`,
  ].join("\n");
}

const linkList = () =>
  [
    whereaboutsLine(),
    getDoorways()
      .map(({ title, url, detail }) => `- ${linkTo(title, url)}: ${detail}`)
      .join("\n"),
    underHeading("Profiles", [...PROFILES, FILM_PROFILE].map(({ label, url }) => `- ${linkTo(label, url)}`)),
  ].join("\n\n");

/** What a page's template adds below its text. */
const PAGE_LISTINGS: Record<string, () => string> = {
  [HOME_SLUG]: () =>
    [
      whereaboutsList(),
      deskList(),
      caseStudyList("Three to start with"),
      careerText(),
      madeList(),
      latestList(),
      fragmentList(),
      contactText(),
      sectionList(),
    ].join("\n\n"),
  about: photographList,
  me: linkList,
  work: () => [caseStudyList("Case studies"), experienceList(), contactText()].join("\n\n"),
  "open-source": () => projectLines("open-source"),
  experiments: () => projectLines("experiment"),
  writing: () => entryList(["essay", "take", "note"]),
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

const otherCaseStudies = (current: string) =>
  getCaseStudies()
    .filter(({ slug }) => slug !== current)
    .map(caseStudyLine);

function caseStudyDocuments(): SiteDocument[] {
  return getCaseStudies().map(({ slug, path, title, summary, pitch, facts, url, date, body }) => ({
    kind: "page",
    path,
    title,
    description: summary,
    published: date,
    updated: date,
    toMarkdown: () =>
      composeMarkdown(
        title,
        summary,
        pitch,
        [...facts.map(({ label, detail }) => `- ${label}: ${detail}`), `- ${linkTo("The project", url)}`].join("\n"),
        toPlainMarkdown(body, `content/case-studies/${slug}.mdx`),
        contactText(),
        underHeading("The other two", otherCaseStudies(slug)),
      ),
  }));
}

const readBody = (filepath: string) => matter(readFileSync(filepath, "utf8"), {}).content;

function caseStudyLink(slug: string): string {
  const study = findCaseStudy(slug);
  return study ? linkTo(`How ${study.name} was made, and what I got wrong`, study.path) : "";
}

function workshopDocuments(): SiteDocument[] {
  return getWorkshopProjects().flatMap((project) => {
    const { slug, name, hasDemo } = project;
    const { title, description } = getLandingFrontmatter(slug);
    const landingFile = `content/workshop/${slug}/landing.mdx`;
    const landing: SiteDocument = {
      kind: "project",
      path: `/open-source/${slug}`,
      title,
      description,
      toMarkdown: () =>
        composeMarkdown(name, description, toPlainMarkdown(readBody(landingFile), landingFile), caseStudyLink(slug)),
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
      title: docPageTitle(project, doc),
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
        brainNotes(),
        ideaList(),
      ),
  };
}

let cachedDocuments: ReadonlyMap<string, SiteDocument> | null = null;

function documentsByPath(): ReadonlyMap<string, SiteDocument> {
  if (cachedDocuments) return cachedDocuments;
  const documents = [
    ...pageDocuments(),
    ...caseStudyDocuments(),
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
