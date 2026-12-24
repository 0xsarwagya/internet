import { NextResponse, type NextRequest } from "next/server";

import { prefersMarkdown } from "@/lib/accept";
import { problemResponse } from "@/lib/problem";
import { SITE } from "@/lib/site";

const READ_METHODS = ["GET", "HEAD"];

export const config = {
  matcher: [
    "/api/content",
    "/api/v1/content",
    "/api/v1/document",
    {
      source: "/((?!_next/|api(?:/|$)|og(?:/|$)|oss-assets/|photography/|.*\\.[a-z0-9]+$).*)",
      missing: [{ type: "header", key: "rsc" }],
    },
  ],
};

/** Vercel drops the configured Vary from prerendered pages, so the proxy names Next's own headers and Accept. */
const PAGE_VARY = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept";

const refuseMethod = () =>
  problemResponse(
    {
      title: "Method Not Allowed",
      status: 405,
      detail: "The content API is read-only.",
      code: "method_not_allowed",
      resolution: `Send a GET request. ${SITE.url}/openapi.json describes every endpoint.`,
    },
    { Allow: READ_METHODS.join(", ") },
  );

/** Serves the Markdown twin of a page to clients that ask for text/markdown, and keeps the content API read-only. */
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return READ_METHODS.includes(request.method) ? NextResponse.next() : refuseMethod();
  }
  if (!prefersMarkdown(request.headers.get("accept"))) {
    return NextResponse.next({ headers: { Vary: PAGE_VARY } });
  }
  const markdownUrl = request.nextUrl.clone();
  markdownUrl.pathname = `/api/markdown${request.nextUrl.pathname}`;
  return NextResponse.rewrite(markdownUrl);
}
