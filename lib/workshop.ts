import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import matter from "gray-matter";

export type ProjectManifest = {
  schemaVersion: number;
  mdxVersion: number;
  slug: string;
  name: string;
  packageName?: string;
  description: string;
  status: string;
  license?: string;
  /** The command that gets it, when it is not a plain package install. */
  install?: string;
  language?: string;
  runtime?: string;
  homepage?: string;
  /** Groups of pages in reading order, for docs whose folders do not give one. */
  navigation?: { label: string; pages: string[] }[];
  repository?: string;
  demo?: string;
  links?: Record<string, string>;
};

export type WorkshopProject = ProjectManifest & {
  hasDemo: boolean;
  sourceCommit?: string;
  version?: string;
  publishedAt?: string;
};

export type DocEntry = {
  /** Route segments below /docs, e.g. ["guides", "notifications"]. Empty = index. */
  segments: string[];
  /** Path below docs/ without its extension, e.g. "guides/index". */
  file: string;
  sectionLabel: string;
  title: string;
  description: string;
  order: number;
  filepath: string;
  /** Where the page lives in the project repository. Absent when it was written for this site. */
  source?: string;
};

const CONTENT_ROOT = path.join(process.cwd(), "content", "workshop");
const SUPPORTED_SCHEMA = 1;
const SUPPORTED_MDX = 1;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const SECTION_ORDER = ["", "getting-started", "concepts", "guides", "reference"];

function fail(manifestPath: string, message: string): never {
  throw new Error(`Invalid OSS project manifest: ${manifestPath}\n\n${message}`);
}

function loadManifest(dir: string): ProjectManifest {
  const manifestPath = path.join(dir, "manifest.json");
  if (!existsSync(manifestPath)) {
    fail(manifestPath, "manifest.json is missing.");
  }
  const raw = JSON.parse(readFileSync(manifestPath, "utf8")) as Record<
    string,
    unknown
  >;
  if (raw.schemaVersion !== SUPPORTED_SCHEMA) {
    fail(
      manifestPath,
      `Unsupported schemaVersion ${JSON.stringify(raw.schemaVersion)} (supported: ${SUPPORTED_SCHEMA}).`,
    );
  }
  if (raw.mdxVersion !== SUPPORTED_MDX) {
    fail(
      manifestPath,
      `Unsupported mdxVersion ${JSON.stringify(raw.mdxVersion)} (supported: ${SUPPORTED_MDX}).`,
    );
  }
  for (const field of ["slug", "name", "description", "status"] as const) {
    if (typeof raw[field] !== "string" || raw[field].length === 0) {
      fail(manifestPath, `Field "${field}" is required.`);
    }
  }
  const slug = raw.slug as string;
  if (!SLUG_PATTERN.test(slug)) {
    fail(manifestPath, `Field "slug" must match ${SLUG_PATTERN}.`);
  }
  if (slug !== path.basename(dir)) {
    fail(
      manifestPath,
      `Manifest slug "${slug}" does not match its directory "${path.basename(dir)}".`,
    );
  }
  if (!existsSync(path.join(dir, "landing.mdx"))) {
    fail(manifestPath, "Declared landing content landing.mdx is missing.");
  }
  return raw as unknown as ProjectManifest;
}

let projectsCache: WorkshopProject[] | null = null;

export function getWorkshopProjects(): WorkshopProject[] {
  if (projectsCache) return projectsCache;
  const projects = readdirSync(CONTENT_ROOT)
    .filter(
      (entry) =>
        !entry.startsWith(".") &&
        statSync(path.join(CONTENT_ROOT, entry)).isDirectory(),
    )
    .map((entry) => {
      const dir = path.join(CONTENT_ROOT, entry);
      const manifest = loadManifest(dir);
      const provenancePath = path.join(dir, ".provenance.json");
      const provenance = existsSync(provenancePath)
        ? (JSON.parse(readFileSync(provenancePath, "utf8")) as {
            sourceCommit?: string;
            version?: string;
            publishedAt?: string;
          })
        : {};
      return {
        ...manifest,
        hasDemo: existsSync(path.join(dir, "demo", "index.tsx")),
        sourceCommit: provenance.sourceCommit,
        version: provenance.version,
        publishedAt: provenance.publishedAt,
      };
    });
  projects.sort((a, b) => a.name.localeCompare(b.name));
  projectsCache = projects;
  return projects;
}

export function getWorkshopProject(slug: string): WorkshopProject | undefined {
  return getWorkshopProjects().find((p) => p.slug === slug);
}

export function getLandingFrontmatter(slug: string): {
  title: string;
  description: string;
} {
  const raw = readFileSync(
    path.join(CONTENT_ROOT, slug, "landing.mdx"),
    "utf8",
  );
  const data = matter(raw, {}).data as { title?: string; description?: string };
  const project = getWorkshopProject(slug);
  return {
    title: data.title ?? project?.name ?? slug,
    description: data.description ?? project?.description ?? "",
  };
}

const OVERVIEW_LABEL = "Overview";
const UNGROUPED_LABEL = "More";

function folderLabel(folder: string): string {
  if (folder === "") return OVERVIEW_LABEL;
  if (folder === folder.toLowerCase() && folder.length <= 4) return folder.toUpperCase();
  const words = folder.replaceAll("-", " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function listMdxFiles(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replaceAll(path.sep, "/").replace(/\.mdx$/, ""));
}

function readDoc(slug: string, file: string): DocEntry {
  const filepath = path.join(CONTENT_ROOT, slug, "docs", `${file}.mdx`);
  const data = matter(readFileSync(filepath, "utf8"), {}).data as {
    title?: string;
    description?: string;
    order?: number;
    source?: string;
  };
  if (!data.title) throw new Error(`Documentation page is missing a "title": ${filepath}`);
  const segments = file.split("/").filter((segment, index, all) => index < all.length - 1 || segment !== "index");
  return {
    segments,
    file,
    sectionLabel: folderLabel(file.includes("/") ? (segments[0] ?? "") : ""),
    title: data.title,
    description: data.description ?? "",
    order: data.order ?? Number.MAX_SAFE_INTEGER,
    filepath,
    source: data.source,
  };
}

const folderRank = ({ file }: DocEntry) => {
  const rank = SECTION_ORDER.indexOf(file.includes("/") ? (file.split("/")[0] ?? "") : "");
  return rank === -1 ? SECTION_ORDER.length : rank;
};

function inFolderOrder(docs: DocEntry[]): DocEntry[] {
  return docs.sort(
    (left, right) =>
      folderRank(left) - folderRank(right) ||
      left.sectionLabel.localeCompare(right.sectionLabel) ||
      left.order - right.order ||
      left.title.localeCompare(right.title),
  );
}

function inNavigationOrder(docs: DocEntry[], navigation: { label: string; pages: string[] }[]): DocEntry[] {
  const docsByPath = new Map(docs.map((doc) => [doc.segments.join("/"), doc]));
  const grouped = navigation.flatMap(({ label, pages }) =>
    pages.flatMap((page) => {
      const doc = docsByPath.get(page);
      docsByPath.delete(page);
      return doc ? [{ ...doc, sectionLabel: label }] : [];
    }),
  );
  return [...grouped, ...[...docsByPath.values()].map((doc) => ({ ...doc, sectionLabel: UNGROUPED_LABEL }))];
}

const docsCache = new Map<string, DocEntry[]>();

/** Docs in reading order: as the manifest groups them, or by folder and frontmatter. */
export function getDocs(slug: string): DocEntry[] {
  const cached = docsCache.get(slug);
  if (cached) return cached;
  const docs = listMdxFiles(path.join(CONTENT_ROOT, slug, "docs")).map((file) => readDoc(slug, file));
  const navigation = getWorkshopProject(slug)?.navigation;
  const ordered = navigation ? inNavigationOrder(docs, navigation) : inFolderOrder(docs);
  docsCache.set(slug, ordered);
  return ordered;
}

export type DocSection = { label: string; docs: DocEntry[] };

export function getDocSections(slug: string): DocSection[] {
  const docs = getDocs(slug);
  const labels = [...new Set(docs.map(({ sectionLabel }) => sectionLabel))];
  return labels.map((label) => ({ label, docs: docs.filter(({ sectionLabel }) => sectionLabel === label) }));
}

export function getDoc(slug: string, segments: string[]): DocEntry | undefined {
  return getDocs(slug).find(
    (d) => d.segments.join("/") === segments.join("/"),
  );
}

export function docHref(slug: string, doc: DocEntry): string {
  return doc.segments.length === 0
    ? `/open-source/${slug}/docs`
    : `/open-source/${slug}/docs/${doc.segments.join("/")}`;
}

/** How to get a project: its own command, or its package. */
export function installCommand({ install, packageName }: WorkshopProject): string | undefined {
  return install ?? (packageName ? `pnpm add ${packageName}` : undefined);
}

/** The file a page was synced from, at the commit it was synced at. */
export function docSourceUrl(project: WorkshopProject, { source }: DocEntry): string | undefined {
  if (!source || !project.repository || !project.sourceCommit) return undefined;
  return `${project.repository}/blob/${project.sourceCommit}/${source}`;
}

/** The title of a page anywhere outside its own docs, told apart from its namesakes there. */
export function docPageTitle({ slug, name }: WorkshopProject, { title, sectionLabel }: DocEntry): string {
  const namesakes = getDocs(slug).filter((doc) => doc.title === title);
  const pageName = namesakes.length > 1 ? `${title} (${sectionLabel})` : title;
  return `${pageName}, ${name} documentation`;
}
