import { existsSync } from "node:fs";
import path from "node:path";

import { Masthead } from "@/components/ui/masthead";
import { PageBody, pageMetadata } from "@/components/ui/page-body";
import { formatDay } from "@/lib/dates";
import { getAllPages, getPage, HOME_SLUG } from "@/lib/pages";

type Props = { params: Promise<{ page: string }> };

export const dynamicParams = false;

const hasOwnRoute = (slug: string) => existsSync(path.join(process.cwd(), "app", slug));

export const generateStaticParams = () =>
  getAllPages()
    .filter(({ slug }) => slug !== HOME_SLUG && !hasOwnRoute(slug))
    .map(({ slug }) => ({ page: slug }));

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
      <div className="frame">
        <PageBody slug={page.slug} />
      </div>
    </>
  );
}
