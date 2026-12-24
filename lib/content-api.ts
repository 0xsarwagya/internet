import { markdownPath, type SiteDocument } from "./documents";
import { absoluteUrl } from "./seo/canonical";
import { SITE } from "./site";

/** The Document schema in public/openapi.json. */
export const describeDocument = ({ kind, path, title, description, published, updated }: SiteDocument) => ({
  kind,
  title,
  description,
  url: absoluteUrl(SITE, path),
  markdownUrl: absoluteUrl(SITE, markdownPath(path)),
  published,
  updated,
});
