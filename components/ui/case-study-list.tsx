import Link from "next/link";

import { FyrmiraSchemaScene, OntolyScene } from "@/components/stage/tool-scenes";
import { GhostScene } from "@/components/stage/library-scenes";
import { Glimpse } from "@/components/stage/stage";
import { getCaseStudies, type CaseStudy } from "@/lib/case-studies";

const LAST_BEAT = 3;

const SCENES: Readonly<Record<string, React.ReactNode>> = {
  fyrmira: <FyrmiraSchemaScene />,
  ontoly: <OntolyScene />,
  ghost: <GhostScene />,
};

export function CaseStudyScene({ slug }: { slug: string }) {
  return <Glimpse lastBeat={LAST_BEAT}>{SCENES[slug]}</Glimpse>;
}

function CaseStudyCard({ study: { slug, path, name, pitch, proof } }: { study: CaseStudy }) {
  return (
    <li className="case-study">
      <div>
        <h3>
          <Link href={path} className="case-study__link">
            {name}
          </Link>
        </h3>
        <p>{pitch}</p>
        <p className="case-study__proof">{proof}</p>
        <span aria-hidden className="case-study__more">
          Read how it was made
        </span>
      </div>
      <CaseStudyScene slug={slug} />
    </li>
  );
}

export function CaseStudyList() {
  return (
    <ul className="case-studies">
      {getCaseStudies().map((study) => (
        <CaseStudyCard key={study.slug} study={study} />
      ))}
    </ul>
  );
}
