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

/** Serves the Markdown twin of a page to clients that ask for text/markdown. */
export function proxy(request: NextRequest) {
  if (!prefersMarkdown(request.headers.get("accept"))) return NextResponse.next();
  const markdownUrl = request.nextUrl.clone();
  markdownUrl.pathname = `/api/markdown${request.nextUrl.pathname}`;
  return NextResponse.rewrite(markdownUrl);
}
