const REFRESH_SECONDS = 3600;
const TIMEOUT_MS = 5_000;

async function fetchWeeklyDownloads(packageName: string): Promise<number | undefined> {
  try {
    const response = await fetch(
      `https://api.npmjs.org/downloads/point/last-week/${encodeURIComponent(packageName)}`,
      { next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    if (!response.ok) return undefined;
    const { downloads } = (await response.json()) as { downloads?: unknown };
    return typeof downloads === "number" ? downloads : undefined;
  } catch (error) {
    console.warn("npm downloads unavailable", { packageName, error: String(error) });
    return undefined;
  }
}

/** Last week's downloads per package. A package npm did not answer for is left out. */
export async function getWeeklyDownloads(
  packageNames: readonly string[],
): Promise<Record<string, number>> {
  const counts = await Promise.all(
    packageNames.map(async (name) => [name, await fetchWeeklyDownloads(name)] as const),
  );
  return Object.fromEntries(
    counts.filter((count): count is readonly [string, number] => count[1] !== undefined),
  );
}
