import { PlayingIcons } from "@/components/made/playing-icons";
import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { ProjectList } from "@/components/ui/project-list";
import { Section } from "@/components/ui/section";
import { getWeeklyDownloads } from "@/lib/npm-downloads";
import { getProjectsOnShelf, packageNamesOf } from "@/lib/projects";

export const metadata = pageMetadata("open-source");

export default async function OpenSourcePage() {
  const projects = getProjectsOnShelf("open-source");
  const downloads = await getWeeklyDownloads(packageNamesOf(projects));
  return (
    <>
      <Masthead heading="Open source" />
      <div className="frame">
        <PageBody slug="open-source" />
        <Section heading="Projects">
          <PlayingIcons>
            <ProjectList projects={projects} downloads={downloads} />
          </PlayingIcons>
        </Section>
      </div>
    </>
  );
}
