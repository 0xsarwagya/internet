import { NextResponse, type NextRequest } from "next/server";

import { prefersMarkdown } from "@/lib/accept";

export const config = {
  matcher: [
    {
      source: "/((?!_next/|api/|og(?:/|$)|oss-assets/|photography/|.*\\.[a-z0-9]+$).*)",
      missing: [{ type: "header", key: "rsc" }],
    },
  ],
};

/** Vercel drops the configured Vary from prerendered pages, so the proxy names Next's own headers and Accept. */
const PAGE_VARY = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept";

/** Serves the Markdown twin of a page to clients that ask for text/markdown. */
export function proxy(request: NextRequest) {
  if (!prefersMarkdown(request.headers.get("accept"))) {
    return NextResponse.next({ headers: { Vary: PAGE_VARY } });
  }
  const markdownUrl = request.nextUrl.clone();
  markdownUrl.pathname = `/api/markdown${request.nextUrl.pathname}`;
  return NextResponse.rewrite(markdownUrl);
}
