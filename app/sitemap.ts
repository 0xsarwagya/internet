import type { MetadataRoute } from "next";

import { getDocuments } from "@/lib/documents";
import { absoluteUrl } from "@/lib/seo/canonical";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return getDocuments().map(({ path, updated }) => ({
    url: absoluteUrl(SITE, path),
    lastModified: updated,
  }));
}
