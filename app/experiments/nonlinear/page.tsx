import { IdeaGraph } from "@/components/nonlinear/idea-graph";
import { Masthead } from "@/components/ui/masthead";
import { Section } from "@/components/ui/section";
import Essay from "@/content/experiments/nonlinear.mdx";
import { describeBridges, IDEAS } from "@/lib/nonlinear";
import { getAllProjects } from "@/lib/projects";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

const PATH = "/experiments/nonlinear";

const summary = getAllProjects().find(({ url }) => url === PATH)?.summary;

export const metadata = createPageMetadata(SITE, {
  title: "Nonlinear",
  description: summary ?? "",
  path: PATH,
});

function IdeaIndex() {
  return (
    <ul className="entry-list">
      {IDEAS.map(({ id, title, note }) => (
        <li key={id} className="entry">
          <h3 className="entry__title">{title}</h3>
          <p className="entry__summary">{note}</p>
          <p className="entry__summary">{describeBridges(id)}</p>
        </li>
      ))}
    </ul>
  );
}

export default function NonlinearPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(SITE, [
          { name: "Experiments", path: "/experiments" },
          { name: "Nonlinear", path: PATH },
        ])}
      />
      <Masthead heading="Nonlinear" />
      <div className="figure-panel night" id="graph">
        <IdeaGraph />
      </div>
      <div className="frame">
        <article className="prose">
          <Essay />
        </article>
        <Section heading="Every interest, in words">
          <IdeaIndex />
        </Section>
      </div>
    </>
  );
}
