import { getNotes, getWriting } from "./articles";
import { getAllProjects } from "./projects";

export const ENTRY_KINDS = {
  essay: "Essays",
  take: "Bakaiti",
  note: "Margins",
  "open-source": "Open source",
  experiment: "Experiments",
} as const;

export type EntryKind = keyof typeof ENTRY_KINDS;

/** One dated thing, whatever it is. */
export type Entry = {
  kind: EntryKind;
  title: string;
  summary: string;
  /** A path on this site, or an absolute URL for something hosted elsewhere. */
  url: string;
  date: string;
};

export function getArchive(): Entry[] {
  const articles = [...getWriting(), ...getNotes()].map(
    ({ kind, title, summary, path, date }) => ({ kind, title, summary, url: path, date }),
  );
  const projects = getAllProjects().map(({ shelf, title, summary, url, date }) => ({
    kind: shelf,
    title,
    summary,
    url,
    date,
  }));
  return [...articles, ...projects].sort((left, right) =>
    right.date.localeCompare(left.date),
  );
}

export function groupByYear<Dated extends { date: string }>(
  dated: readonly Dated[],
): { year: string; entries: Dated[] }[] {
  const years = [...new Set(dated.map(({ date }) => date.slice(0, 4)))];
  return years.map((year) => ({
    year,
    entries: dated.filter(({ date }) => date.startsWith(year)),
  }));
}
