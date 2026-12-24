import type { MDXComponents } from "mdx/types";

import { getPage } from "@/lib/pages";
import { createPageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/site";

export async function PageBody({ slug, components }: { slug: string; components?: MDXComponents }) {
  const { default: Body } = (await import(`@/content/pages/${slug}.mdx`)) as {
    default: React.ComponentType<{ components?: MDXComponents }>;
  };
  return (
    <div className="prose">
      <Body components={components} />
    </div>
  );
}

export function pageMetadata(slug: string) {
  const { title, description, path } = getPage(slug);
  return createPageMetadata(SITE, { title, description, path });
}
