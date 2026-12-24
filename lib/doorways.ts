import { getArchive } from "./archive";
import { getProjectsOnShelf } from "./projects";
import { SITE } from "./site";

/** One link on /me. The mark names an icon in components/made. */
export type Doorway = { title: string; detail: string; url: string; mark: string };

function latestWriting(): string {
  const latest = getArchive().find(({ kind }) => kind === "essay" || kind === "take" || kind === "note");
  if (!latest) throw new Error("Nothing has been written yet");
  return latest.title;
}

export const getDoorways = (): Doorway[] => [
  { title: "The whole website", detail: "My corner of the internet", url: "/", mark: "signature" },
  { title: "Writing", detail: `Latest: ${latestWriting()}`, url: "/writing", mark: "writing" },
  { title: "Nonlinear", detail: "How my head works", url: "/experiments/nonlinear", mark: "nonlinear" },
  {
    title: "Open source",
    detail: `${getProjectsOnShelf("open-source").length} projects, all readable`,
    url: "/open-source",
    mark: "ghost",
  },
  { title: "Vestcodes", detail: "The studio I co-founded", url: "https://www.vestcodes.com", mark: "vestcodes" },
  { title: "Write to me", detail: SITE.person.email, url: `mailto:${SITE.person.email}`, mark: "render-my-email" },
];
