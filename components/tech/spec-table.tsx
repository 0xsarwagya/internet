import { getProjectDownloads } from "@/lib/npm-downloads";
import { getAllProjects } from "@/lib/projects";
import type { WorkshopProject } from "@/lib/workshop";

const SHORT_COMMIT_LENGTH = 7;

async function describeDownloads({ slug, packageName }: WorkshopProject): Promise<string | undefined> {
  const packageFamily = getAllProjects().find((project) => project.slug === slug)?.packageFamily;
  const downloads = await getProjectDownloads({ packageName, packageFamily });
  return downloads === undefined ? undefined : `${downloads.toLocaleString("en")} last week`;
}

function commitLink({ repository, sourceCommit }: WorkshopProject): React.ReactNode {
  if (!repository || !sourceCommit) return undefined;
  return <a href={`${repository}/commit/${sourceCommit}`}>{sourceCommit.slice(0, SHORT_COMMIT_LENGTH)}</a>;
}

function packageLink(packageName: string | undefined): React.ReactNode {
  if (!packageName) return undefined;
  return <a href={`https://www.npmjs.com/package/${packageName}`}>{packageName}</a>;
}

export async function SpecTable({ project }: { project: WorkshopProject }) {
  const facts = [
    { name: "Status", fact: project.status },
    { name: "Version", fact: project.version },
    { name: "Licence", fact: project.license },
    { name: "Language", fact: project.language },
    { name: "Runs on", fact: project.runtime },
    { name: "Package", fact: packageLink(project.packageName) },
    { name: "Downloads", fact: await describeDownloads(project) },
    { name: "Synced from", fact: commitLink(project) },
  ].filter(({ fact }) => fact !== undefined);
  return (
    <dl className="spec">
      {facts.map(({ name, fact }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{fact}</dd>
        </div>
      ))}
    </dl>
  );
}
