import Link from "next/link";

import { Invitation } from "@/components/ui/invitation";
import { Masthead } from "@/components/ui/masthead";
import { LogoLink } from "@/components/ui/logo-link";
import { OrganisationTile } from "@/components/ui/organisation-tile";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { Section } from "@/components/ui/section";
import { ROLES, STUDIES } from "@/content/experience";
import { getCaseStudies } from "@/lib/case-studies";

export const metadata = pageMetadata("work");

type HistoryRow = { title: string; place: string; dates: string };

function History({ rows }: { rows: readonly HistoryRow[] }) {
  return (
    <ul className="entry-list history">
      {rows.map(({ title, place, dates }) => (
        <li key={`${place} ${title}`} className="entry">
          <OrganisationTile name={place} />
          <div className="history__facts">
            <span className="history__place">{place}</span>
            <span className="entry__date">{dates}</span>
            <span className="entry__summary">{title}</span>
          </div>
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
        <PageBody slug="work" components={{ a: LogoLink }} />
        <Section heading="Case studies">
          <ul className="grid gap-5">
            {getCaseStudies().map(({ path, title, pitch, proof }) => (
              <li key={path}>
                <Link href={path} className="text-link">
                  {title}
                </Link>
                <p>
                  {pitch} {proof}
                </p>
              </li>
            ))}
          </ul>
        </Section>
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
        <Invitation />
      </div>
    </>
  );
}
