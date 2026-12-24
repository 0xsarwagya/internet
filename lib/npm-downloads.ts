import type { Project } from "./projects";

const REFRESH_SECONDS = 3600;
const TIMEOUT_MS = 5_000;
const MAX_SEARCH_RESULTS = 250;

async function fetchFromNpm<Reply>(url: string): Promise<Reply | undefined> {
  try {
    const response = await fetch(url, {
      next: { revalidate: REFRESH_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return (await response.json()) as Reply;
    console.warn("npm did not answer", { url, status: response.status });
  } catch (error) {
    console.warn("npm did not answer", { url, error: String(error) });
  }
  return undefined;
}

async function fetchWeeklyDownloads(packageName: string): Promise<number | undefined> {
  const reply = await fetchFromNpm<{ downloads?: number }>(
    `https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(packageName)}`,
  );
  return reply?.downloads;
}

/** Every published package whose name starts with the prefix. */
async function findPackageFamily(prefix: string): Promise<string[]> {
  const query = new URLSearchParams({ text: prefix, size: String(MAX_SEARCH_RESULTS) });
  const reply = await fetchFromNpm<{ objects: { package: { name: string } }[] }>(
    `https://registry.npmjs.org/-/v1/search?${query}`,
  );
  return (reply?.objects ?? []).map((result) => result.package.name).filter((name) => name.startsWith(prefix));
}

type Published = Pick<Project, "packageName" | "packageFamily">;

/** Last week's downloads of all a project's packages, or nothing when npm left any of them out. */
export async function getProjectDownloads({ packageName, packageFamily }: Published): Promise<number | undefined> {
  if (!packageName) return undefined;
  const packageNames = packageFamily ? await findPackageFamily(packageFamily) : [packageName];
  if (!packageNames.includes(packageName)) return undefined;
  const counts = await Promise.all(packageNames.map(fetchWeeklyDownloads));
  return counts.reduce(
    (total, count) => (total === undefined || count === undefined ? undefined : total + count),
    0,
  );
}

/** Downloads by project slug, without the projects npm has no full answer for. */
export async function getDownloadsBySlug(projects: readonly Project[]): Promise<Record<string, number>> {
  const counts = await Promise.all(
    projects.map(async (project) => [project.slug, await getProjectDownloads(project)] as const),
  );
  return Object.fromEntries(counts.filter((count): count is readonly [string, number] => count[1] !== undefined));
}
