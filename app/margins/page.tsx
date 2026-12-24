import { FilteredYears } from "@/components/ui/filtered-years";
import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { getNotes, NOTE_CATEGORIES } from "@/lib/articles";

const LABELS = NOTE_CATEGORIES;

export const metadata = pageMetadata("margins");

export default function MarginsPage() {
  const entries = getNotes().map((note) => ({ ...note, url: note.path, group: note.category }));
  return (
    <>
      <Masthead heading="Margins" />
      <div className="frame">
        <div className="pt-[clamp(3rem,7vw,6rem)] pb-10">
          <PageBody slug="margins" />
        </div>
        <FilteredYears legend="Show notes by subject" labels={LABELS} entries={entries} />
      </div>
    </>
  );
}
