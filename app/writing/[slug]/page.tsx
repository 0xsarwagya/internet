import { notFound } from "next/navigation";

import { articleMetadata, ArticlePage, nextArticle } from "@/components/ui/article-page";
import { getWriting, type Article } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getWriting().map(({ slug }) => ({ slug }));

async function findArticle(params: Props["params"]): Promise<Article> {
  const { slug } = await params;
  return getWriting().find((article) => article.slug === slug) ?? notFound();
}

export const generateMetadata = async ({ params }: Props) =>
  articleMetadata(await findArticle(params));

async function loadBody({ kind, slug }: Article) {
  const { default: Body } = (await (kind === "essay"
    ? import(`@/content/essays/${slug}.mdx`)
    : import(`@/content/takes/${slug}.mdx`))) as { default: React.ComponentType };
  return Body;
}

export default async function WritingPage({ params }: Props) {
  const article = await findArticle(params);
  const Body = await loadBody(article);
  return (
    <ArticlePage
      article={article}
      collection={{ name: "Writing", path: "/writing" }}
      next={nextArticle(getWriting(), article)}
    >
      <Body />
    </ArticlePage>
  );
}
