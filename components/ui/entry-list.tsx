import type { Entry } from "@/lib/archive";
import { formatDay } from "@/lib/dates";

import { SiteLink } from "./site-link";

export function EntryRow({ entry }: { entry: Entry }) {
  return (
    <SiteLink href={entry.url} className="entry">
      <span className="entry__title">{entry.title}</span>
      <time className="entry__date" dateTime={entry.date}>
        {formatDay(entry.date)}
      </time>
    </SiteLink>
  );
}

export function EntryList({ entries }: { entries: readonly Entry[] }) {
  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry.url}>
          <EntryRow entry={entry} />
        </li>
      ))}
    </ul>
  );
}
