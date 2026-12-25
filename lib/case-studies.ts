import { readContentFiles, requireDate, requireText, requireUrl } from "./frontmatter";

export type CaseStudy = {
  slug: string;
  path: string;
  title: string;
  name: string;
  summary: string;
  /** What the project is, in the words the homepage uses. */
  pitch: string;
  /** One checkable fact. */
  proof: string;
  facts: readonly { label: string; detail: string }[];
  url: string;
  date: string;
  body: string;
};

let cachedCaseStudies: CaseStudy[] | null = null;

/** The projects told in full, strongest first. */
export function getCaseStudies(): CaseStudy[] {
  cachedCaseStudies ??= readContentFiles("content/case-studies")
    .sort((left, right) => Number(left.fields.order) - Number(right.fields.order))
    .map((file) => ({
      slug: file.slug,
      path: `/work/${file.slug}`,
      title: requireText(file, "title"),
      name: requireText(file, "name"),
      summary: requireText(file, "summary"),
      pitch: requireText(file, "pitch"),
      proof: requireText(file, "proof"),
      facts: [
        { label: "My part", detail: requireText(file, "role") },
        { label: "Status", detail: requireText(file, "status") },
        { label: "Built with", detail: requireText(file, "stack") },
      ],
      url: requireUrl(file, "url"),
      date: requireDate(file, "date"),
      body: file.body,
    }));
  return cachedCaseStudies;
}

export const findCaseStudy = (slug: string) => getCaseStudies().find((study) => study.slug === slug);
