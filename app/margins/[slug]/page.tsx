import { notFound } from "next/navigation";

import { articleMetadata, ArticlePage, nextArticle } from "@/components/ui/article-page";
import { getNotes, type Note } from "@/lib/articles";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getNotes().map(({ slug }) => ({ slug }));

async function findNote(params: Props["params"]): Promise<Note> {
  const { slug } = await params;
  return getNotes().find((note) => note.slug === slug) ?? notFound();
}

export const generateMetadata = async ({ params }: Props) =>
  articleMetadata(await findNote(params));

export default async function NotePage({ params }: Props) {
  const note = await findNote(params);
  const { default: Body } = (await import(
    `@/content/margins/${note.folder}/${note.slug}.mdx`
  )) as { default: React.ComponentType };
  return (
    <ArticlePage
      article={note}
      collection={{ name: "Margins", path: "/margins" }}
      next={nextArticle(getNotes(), note)}
    >
      <Body />
    </ArticlePage>
  );
}
