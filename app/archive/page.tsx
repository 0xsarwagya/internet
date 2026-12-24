import { FilteredYears } from "@/components/ui/filtered-years";
import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { ENTRY_KINDS, getArchive } from "@/lib/archive";

const LABELS = ENTRY_KINDS;

export const metadata = pageMetadata("archive");

export default function ArchivePage() {
  const entries = getArchive().map((entry) => ({ ...entry, group: entry.kind }));
  return (
    <>
      <Masthead heading="Archive" />
      <div className="frame">
        <div className="pt-[clamp(3rem,7vw,6rem)] pb-10">
          <PageBody slug="archive" />
        </div>
        <FilteredYears legend="Show entries by kind" labels={LABELS} entries={entries} />
      </div>
    </>
  );
}
