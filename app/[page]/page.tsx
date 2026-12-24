import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { formatDay } from "@/lib/dates";
import { getPage } from "@/lib/pages";

const PROSE_PAGES = ["now", "uses", "research", "colophon", "contact", "privacy"];

type Props = { params: Promise<{ page: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => PROSE_PAGES.map((page) => ({ page }));

export const generateMetadata = async ({ params }: Props) => pageMetadata((await params).page);

export default async function ProsePage({ params }: Props) {
  const page = getPage((await params).page);
  return (
    <>
      <Masthead
        heading={page.heading}
        details={
          <p>
            Updated <time dateTime={page.updated}>{formatDay(page.updated)}</time>
          </p>
        }
      />
      <div className="frame py-[clamp(3rem,7vw,6rem)]">
        <PageBody slug={page.slug} />
      </div>
    </>
  );
}
