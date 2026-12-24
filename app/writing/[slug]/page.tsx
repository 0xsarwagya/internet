import { notFound } from "next/navigation";

import { articleMetadata, ArticlePage, nextArticle } from "@/components/ui/article-page";
import { getNotes, getWriting, type Article, type Note } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };
type LoadedBody = { default: React.ComponentType };

export const dynamicParams = false;

const getEveryArticle = (): (Article | Note)[] => [...getWriting(), ...getNotes()];

export const generateStaticParams = () => getEveryArticle().map(({ slug }) => ({ slug }));

async function findArticle(params: Props["params"]): Promise<Article | Note> {
  const { slug } = await params;
  return getEveryArticle().find((article) => article.slug === slug) ?? notFound();
}

export const generateMetadata = async ({ params }: Props) =>
  articleMetadata(await findArticle(params));

function importBody(article: Article | Note): Promise<LoadedBody> {
  const { kind, slug } = article;
  if ("folder" in article) return import(`@/content/margins/${article.folder}/${slug}.mdx`);
  if (kind === "essay") return import(`@/content/essays/${slug}.mdx`);
  return import(`@/content/takes/${slug}.mdx`);
}

export default async function WritingPage({ params }: Props) {
  const article = await findArticle(params);
  const { default: Body } = await importBody(article);
  const sameKind = getEveryArticle().filter(({ kind }) => kind === article.kind);
  return (
    <ArticlePage
      article={article}
      collection={{ name: "Writing", path: "/writing" }}
      next={nextArticle(sameKind, article)}
    >
      <Body />
    </ArticlePage>
  );
}
