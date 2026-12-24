import { FilteredYears } from "@/components/ui/filtered-years";
import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { getWriting } from "@/lib/articles";

const LABELS = { essay: "Essays", take: "Takes" };

export const metadata = pageMetadata("writing");

export default function WritingPage() {
  const entries = getWriting().map((article) => ({ ...article, url: article.path, group: article.kind }));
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
