import { groupByYear, type Entry } from "@/lib/archive";

import { EntryRow } from "./entry-list";

export type FilterableEntry = Entry & { group: string };

/** Hides what the checked option excludes, so the filter works without JavaScript. */
function filterRules(groups: readonly string[]): string {
  return groups
    .map((group) => {
      const active = `.filtered:has(input[value="${group}"]:checked)`;
      return `${active} [data-group]:not([data-group="${group}"]),${active} [data-year]:not(:has([data-group="${group}"])){display:none}`;
    })
    .join("");
}

function FilterOption({ value, label, count }: { value: string; label: string; count: number }) {
  return (
    <label className="filter__option">
      <input type="radio" name="filter" value={value} defaultChecked={value === "all"} />
      {label}
      <span className="filter__count">{count}</span>
    </label>
  );
}

export function FilteredYears({
  legend,
  labels,
  entries,
}: {
  legend: string;
  labels: Readonly<Record<string, string>>;
  entries: readonly FilterableEntry[];
}) {
  const countOf = (group: string) => entries.filter((entry) => entry.group === group).length;
  const groups = Object.keys(labels).filter((group) => countOf(group) > 0);

  return (
    <div className="filtered">
      <style>{filterRules(groups)}</style>
      <fieldset className="filter">
        <legend className="sr-only">{legend}</legend>
        <FilterOption value="all" label="All" count={entries.length} />
        {groups.map((group) => (
          <FilterOption key={group} value={group} label={labels[group] ?? group} count={countOf(group)} />
        ))}
      </fieldset>
      {groupByYear(entries).map(({ year, entries: yearEntries }) => (
        <section key={year} className="section" data-year={year}>
          <div className="section__top">
            <h2 className="tabular-nums">{year}</h2>
          </div>
          <ul className="entry-list">
            {yearEntries.map((entry) => (
              <li key={entry.url} data-group={entry.group}>
                <EntryRow entry={entry} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
