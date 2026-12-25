import { notFound } from "next/navigation";

import { CaseStudyScene } from "@/components/ui/case-study-list";
import { Invitation } from "@/components/ui/invitation";
import { Masthead } from "@/components/ui/masthead";
import { Section } from "@/components/ui/section";
import { SiteLink } from "@/components/ui/site-link";
import { findCaseStudy, getCaseStudies, type CaseStudy } from "@/lib/case-studies";
import { articleJsonLd, breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { createArticleMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getCaseStudies().map(({ slug }) => ({ slug }));

const toArticleMeta = ({ title, summary, path, date }: CaseStudy) => ({
  title,
  description: summary,
  path,
  datePublished: date,
});

async function requireCaseStudy(params: Props["params"]): Promise<CaseStudy> {
  return findCaseStudy((await params).slug) ?? notFound();
}

export const generateMetadata = async ({ params }: Props) =>
  createArticleMetadata(SITE, toArticleMeta(await requireCaseStudy(params)));

function Facts({ study: { facts, url, name } }: { study: CaseStudy }) {
  return (
    <dl className="case-study-facts">
      {facts.map(({ label, detail }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
      <div>
        <dt>See it</dt>
        <dd>
          <SiteLink href={url} className="text-link">
            {url.startsWith("/") ? `${name} and its docs` : url.replace("https://www.", "")}
          </SiteLink>
        </dd>
      </div>
    </dl>
  );
}

function OtherCaseStudies({ current }: { current: CaseStudy }) {
  const others = getCaseStudies().filter(({ slug }) => slug !== current.slug);
  return (
    <Section heading="The other two">
      <ul className="grid gap-3">
        {others.map(({ path, title }) => (
          <li key={path}>
            <SiteLink href={path} className="text-link">
              {title}
            </SiteLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const study = await requireCaseStudy(params);
  const { default: Story } = (await import(`@/content/case-studies/${study.slug}.mdx`)) as {
    default: React.ComponentType;
  };
  const breadcrumbs = [
    { name: SITE.name, path: "/" },
    { name: "Work", path: "/work" },
    { name: study.name, path: study.path },
  ];
  return (
    <article>
      <JsonLd data={articleJsonLd(SITE, toArticleMeta(study))} />
      <JsonLd data={breadcrumbJsonLd(SITE, breadcrumbs)} />
      <Masthead heading={study.title} details={<p>{study.pitch}</p>} />
      <div className="frame">
        <Facts study={study} />
        <CaseStudyScene slug={study.slug} />
        <div className="prose case-study-story">
          <Story />
        </div>
        <Invitation />
        <OtherCaseStudies current={study} />
      </div>
    </article>
  );
}
