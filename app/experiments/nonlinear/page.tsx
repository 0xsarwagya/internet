import { IdeaGraph } from "@/components/nonlinear/idea-graph";
import { Section } from "@/components/ui/section";
import Essay from "@/content/experiments/nonlinear.mdx";
import { connectedIdeas, IDEAS } from "@/lib/nonlinear";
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
      {IDEAS.map(({ id, label, note }) => (
        <li key={id} className="entry">
          <h3 className="entry__title">{label}</h3>
          <p className="entry__summary">{note}</p>
          <p className="entry__summary">
            Connects to{" "}
            {connectedIdeas(id)
              .map((idea) => idea.label)
              .join(", ")}
            .
          </p>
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
      <header className="night" id="graph">
        <div className="frame pb-8 pt-10">
          <h1 className="masthead__heading">Nonlinear</h1>
          <IdeaGraph />
        </div>
      </header>
      <div className="frame">
        <article className="prose py-[clamp(3rem,7vw,6rem)]">
          <Essay />
        </article>
        <Section heading="Every idea, in words">
          <IdeaIndex />
        </Section>
      </div>
    </>
  );
}
