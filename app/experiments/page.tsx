import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { ProjectList } from "@/components/ui/project-list";
import { Section } from "@/components/ui/section";
import { getProjectsOnShelf } from "@/lib/projects";

export const metadata = pageMetadata("experiments");

export default function ExperimentsPage() {
  const experiments = getProjectsOnShelf("experiment");
  const running = experiments.filter(({ status }) => status !== "stopped");
  const stopped = experiments.filter(({ status }) => status === "stopped");
  return (
    <>
      <Masthead heading="Experiments" />
      <div className="frame">
        <div className="pt-[clamp(3rem,7vw,6rem)]">
          <PageBody slug="experiments" />
        </div>
        <Section heading="Running">
          <ProjectList projects={running} />
        </Section>
        <Section heading="Stopped">
          <ProjectList projects={stopped} />
        </Section>
      </div>
    </>
  );
}
