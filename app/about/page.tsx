import Image from "next/image";

import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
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
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 26rem"
        className="aspect-[3/4] w-full object-cover grayscale contrast-[1.1]"
      />
      <figcaption className="mt-3 text-[0.9375rem]">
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
      <div className="frame py-[clamp(3rem,7vw,6rem)]">
        <PageBody slug="about" />
      </div>
      <section className="night" aria-labelledby="photographs">
        <div className="frame py-[clamp(3.5rem,8vw,7rem)]">
          <h2 id="photographs" className="section__heading">
            Photographs
          </h2>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {PHOTOGRAPHS.map((photograph) => (
              <li key={photograph.file}>
                <Frame photograph={photograph} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
