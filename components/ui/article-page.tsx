import Link from "next/link";

import type { Article } from "@/lib/articles";
import { formatDay } from "@/lib/dates";
import { articleJsonLd, breadcrumbJsonLd, JsonLd } from "@/lib/seo/json-ld";
import { createArticleMetadata } from "@/lib/seo/metadata";
import type { ArticleMeta } from "@/lib/seo/types";
import { SITE } from "@/lib/site";

import { Masthead } from "./masthead";

export type Collection = { name: string; path: string };

function toArticleMeta(article: Article): ArticleMeta {
  return {
    title: article.title,
    description: article.summary,
    path: article.path,
    datePublished: article.date,
    dateModified: article.updated,
    tags: article.topics,
  };
}

export const articleMetadata = (article: Article) =>
  createArticleMetadata(SITE, toArticleMeta(article));

function ArticleData({ article, collection }: { article: Article; collection: Collection }) {
  const breadcrumbs = [
    { name: SITE.name, path: "/" },
    collection,
    { name: article.title, path: article.path },
  ];
  return (
    <>
      <JsonLd
        data={articleJsonLd(SITE, toArticleMeta(article), {
          blog: collection,
          timeRequired: `PT${article.readingMinutes}M`,
        })}
      />
      <JsonLd data={breadcrumbJsonLd(SITE, breadcrumbs)} />
    </>
  );
}

function ReadNext({ article }: { article: Article }) {
  return (
    <aside className="mt-20 max-w-[44rem] border-t border-line pt-6">
      <p className="text-stone">Next</p>
      <Link href={article.path} className="project__title mt-2 inline-block font-display font-medium hover:underline">
        {article.title}
      </Link>
    </aside>
  );
}

export function ArticlePage({
  article,
  collection,
  next,
  children,
}: {
  article: Article;
  collection: Collection;
  next?: Article;
  children: React.ReactNode;
}) {
  return (
    <article>
      <ArticleData article={article} collection={collection} />
      <Masthead
        heading={article.title}
        details={
          <p>
            <time dateTime={article.date}>{formatDay(article.date)}</time>, in{" "}
            <Link href={collection.path} className="text-link">
              {collection.name}
            </Link>
            . {article.readingMinutes} min read.
          </p>
        }
      />
      <div className="frame py-[clamp(3rem,7vw,6rem)]">
        <div className="prose">{children}</div>
        {next ? <ReadNext article={next} /> : null}
      </div>
    </article>
  );
}

/** The article before this one in time, wrapping to the newest. */
export function nextArticle<Item extends Article>(articles: readonly Item[], current: Item) {
  const next = articles[(articles.indexOf(current) + 1) % articles.length];
  return next === current ? undefined : next;
}
