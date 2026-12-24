import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { Section } from "@/components/ui/section";
import { ROLES, STUDIES } from "@/content/experience";

export const metadata = pageMetadata("work");

type HistoryRow = { title: string; place: string; dates: string };

function History({ rows }: { rows: readonly HistoryRow[] }) {
  return (
    <ul className="entry-list">
      {rows.map(({ title, place, dates }) => (
        <li key={`${place} ${title}`} className="entry">
          <span className="entry__title">{place}</span>
          <span className="entry__date">{dates}</span>
          <span className="entry__summary">{title}</span>
        </li>
      ))}
    </ul>
  );
}

export default function WorkPage() {
  return (
    <>
      <Masthead heading="Work" />
      <div className="frame">
        <div className="pt-[clamp(3rem,7vw,6rem)]">
          <PageBody slug="work" />
        </div>
        <Section heading="Roles">
          <History
            rows={ROLES.map(({ role, organisation, dates }) => ({ title: role, place: organisation, dates }))}
          />
        </Section>
        <Section heading="Studies">
          <History
            rows={STUDIES.map(({ course, school, dates }) => ({ title: course, place: school, dates }))}
          />
        </Section>
      </div>
    </>
  );
}
