import type { NextRequest } from "next/server";

import { describeDocument } from "@/lib/content-api";
import { findDocument } from "@/lib/documents";
import { problemResponse } from "@/lib/problem";
import { SITE } from "@/lib/site";

const LIST_URL = `${SITE.url}/api/v1/content`;

const reportMissingPath = () =>
  problemResponse({
    title: "Bad Request",
    status: 400,
    detail: "The path parameter is missing.",
    code: "missing_parameter",
    resolution: `Add the page's path, for example ${SITE.url}/api/v1/document?path=/about.`,
  });

const reportUnknownPath = () =>
  problemResponse({
    title: "Not Found",
    status: 404,
    detail: "No page has this path.",
    code: "not_found",
    resolution: `Use the path of a url listed by ${LIST_URL}, starting with a slash.`,
  });

export function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get("path");
  if (!path) return reportMissingPath();
  const document = findDocument(path);
  if (!document) return reportUnknownPath();

  return Response.json(
    { ...describeDocument(document), markdown: document.toMarkdown() },
    { headers: { "X-Robots-Tag": "noindex", "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
