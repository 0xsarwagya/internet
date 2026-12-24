import type { Entry } from "@/lib/archive";
import { formatDay } from "@/lib/dates";

import { SiteLink } from "./site-link";

export function EntryRow({ entry, summary }: { entry: Entry; summary?: string }) {
  return (
    <SiteLink href={entry.url} className="entry">
      <span className="entry__title">{entry.title}</span>
      <time className="entry__date" dateTime={entry.date}>
        {formatDay(entry.date)}
      </time>
      {summary ? <span className="entry__summary">{summary}</span> : null}
    </SiteLink>
  );
}

export function EntryList({ entries }: { entries: readonly Entry[] }) {
  return (
    <ul className="entry-list">
      {entries.map((entry) => (
        <li key={entry.url}>
          <EntryRow entry={entry} summary={entry.summary} />
        </li>
      ))}
    </ul>
  );
}
