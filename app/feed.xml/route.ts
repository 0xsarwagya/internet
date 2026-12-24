import { getNotes, getWriting } from "@/lib/articles";
import { buildRssFeed } from "@/lib/seo/feed";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const items = [...getWriting(), ...getNotes()]
    .sort((left, right) => right.date.localeCompare(left.date))
    .map(({ title, path, date, summary, topics }) => ({
      title,
      path,
      date,
      description: summary,
      categories: topics,
    }));
  const feed = buildRssFeed(SITE, { title: SITE.name, description: SITE.description, items });
  return new Response(feed, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
