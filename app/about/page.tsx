import Image from "next/image";

import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { Section } from "@/components/ui/section";
import { PHOTOGRAPHS, type Photograph } from "@/content/photography";
import { JsonLd, personJsonLd } from "@/lib/seo/json-ld";
import { SITE } from "@/lib/site";

export const metadata = pageMetadata("about");

function Frame({ photograph }: { photograph: Photograph }) {
  const { file, width, height, subject, place } = photograph;
  return (
    <figure>
      <Image
        src={`/photography/${file}`}
        width={width}
        height={height}
        alt={subject}
        sizes="(max-width: 639px) 100vw, 20rem"
        className="aspect-[3/4] w-full rounded-lg object-cover grayscale contrast-[1.1]"
      />
      <figcaption className="mt-2 text-sm">
        {subject}. <span className="text-stone">{place}</span>
      </figcaption>
    </figure>
  );
}

export default function AboutPage() {
  return (
    <>
      <JsonLd data={personJsonLd(SITE.person)} />
      <Masthead heading={SITE.person.name} />
      <div className="frame">
        <PageBody slug="about" />
      </div>
      <div className="frame">
        <Section heading="Photographs">
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {PHOTOGRAPHS.map((photograph) => (
              <li key={photograph.file}>
                <Frame photograph={photograph} />
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
