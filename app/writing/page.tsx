import { FilteredYears } from "@/components/ui/filtered-years";
import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { getNotes, getWriting, NOTE_CATEGORIES } from "@/lib/articles";

const LABELS = { essay: "Essays", take: "Bakaiti", ...NOTE_CATEGORIES };

export const metadata = pageMetadata("writing");

export default function WritingPage() {
  const articles = getWriting().map((article) => ({ ...article, url: article.path, group: article.kind }));
  const notes = getNotes().map((note) => ({ ...note, url: note.path, group: note.category }));
  const entries = [...articles, ...notes].sort((left, right) => right.date.localeCompare(left.date));
  return (
    <>
      <Masthead heading="Writing" />
      <div className="frame">
        <PageBody slug="writing" />
        <FilteredYears legend="Show writing by kind" labels={LABELS} entries={entries} />
      </div>
    </>
  );
}
