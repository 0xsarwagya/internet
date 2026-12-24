import { getPage } from "@/lib/pages";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export async function PageBody({ slug }: { slug: string }) {
  const { default: Body } = (await import(`@/content/pages/${slug}.mdx`)) as {
    default: React.ComponentType;
  };
  return (
    <div className="prose">
      <Body />
    </div>
  );
}

export function pageMetadata(slug: string) {
  const { title, description, path } = getPage(slug);
  return createPageMetadata(SITE, { title, description, path });
}
