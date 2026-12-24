import { BrainExplorer } from "@/components/brain/brain-explorer";
import { IdeaGraph } from "@/components/nonlinear/idea-graph";
import { Masthead } from "@/components/ui/masthead";
import { Section } from "@/components/ui/section";
import { SiteLink } from "@/components/ui/site-link";
import Essay from "@/content/experiments/nonlinear.mdx";
import {
  BRAIN_LAYERS,
  BRAIN_LIMITS,
  BRAIN_MESSAGE,
  BRAIN_SOURCES,
  describeTopic,
} from "@/lib/adhd-brain";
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

function BrainNotes() {
  return (
    <Section heading="The brain, in words">
      {BRAIN_LAYERS.map(({ id, title, summary, topics }) => (
        <div key={id} className="brain-notes">
          <h3>{title}</h3>
          <p>{summary}</p>
          <dl>
            {topics.map((topic) => (
              <div key={topic.id}>
                <dt>{topic.title}</dt>
                <dd>{describeTopic(topic)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <h3>Sources</h3>
      <ul className="brain-notes__sources">
        {BRAIN_SOURCES.map(({ label, url }) => (
          <li key={url}>
            <SiteLink href={url} className="text-link">
              {label}
            </SiteLink>
          </li>
        ))}
      </ul>
      <p>
        The brain is adapted from{" "}
        <SiteLink href="https://brainder.org/brain-for-blender" className="text-link">
          Brain for Blender
        </SiteLink>{" "}
        by Anderson Winkler, simplified, under{" "}
        <SiteLink href="https://creativecommons.org/licenses/by-sa/3.0/" className="text-link">
          CC BY-SA 3.0
        </SiteLink>
        .
      </p>
    </Section>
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
      </div>
      <section className="figure-panel night" id="brain" aria-labelledby="brain-heading">
        <h2 id="brain-heading" className="brain-heading">
          ADHD, the brain in motion
        </h2>
        <p className="brain-message">{BRAIN_MESSAGE}</p>
        <BrainExplorer />
        <p className="brain-limits">{BRAIN_LIMITS}</p>
        <noscript>
          <style>{".brain__controls { display: none }"}</style>
        </noscript>
      </section>
      <div className="frame">
        <BrainNotes />
        <Section heading="Every interest, in words">
          <IdeaIndex />
        </Section>
      </div>
    </>
  );
}
