const SITE_ORIGIN = "https://sarwagya.wtf";

const FAVICON_ROUTE = ["/favicon.ico", "/icon.svg"];

const ICON_PATH = "/icon.svg";

/** Files every old site served at its root and this one serves once. */
const SHARED_FILES = [
  FAVICON_ROUTE,
  [ICON_PATH, ICON_PATH],
  ...["/apple-touch-icon.png", "/icon-192.png", "/icon-512.png"].map((path) => [path, ICON_PATH]),
  ...["/feed.xml", "/llms.txt", "/robots.txt", "/sitemap.xml"].map((path) => [path, path]),
];

/** Old address to new address, most specific first. */
const LEGACY_ROUTES = {
  "eng.sarwagya.wtf": [
    ["/", "/work"],
    ["/learnings", "/writing"],
    ["/learnings/:rest*", "/writing/:rest*"],
  ],
  "bakaiti.sarwagya.wtf": [
    ["/", "/writing"],
    ["/takes", "/writing"],
    ["/takes/:rest*", "/writing/:rest*"],
  ],
  "oss.sarwagya.wtf": [
    ["/", "/open-source"],
    ["/oss-assets/:rest*", "/oss-assets/:rest*"],
    ["/:rest*", "/open-source/:rest*"],
  ],
  "me.sarwagya.wtf": [["/", "/about"]],
  "nonlinear.sarwagya.wtf": [
    ["/", "/experiments/nonlinear"],
    ["/gallery", "/experiments/nonlinear#graph"],
    ["/og-image.png", "/og/experiments/nonlinear"],
  ],
};

const ONTOLY_DOCS = "/open-source/ontoly/docs";

/** Pages the Ontoly docs merged into others. */
const ONTOLY_MOVES = [
  ["/skills/:skill", "/skills-overview"],
  ["/skills", "/skills-overview"],
  ["/release-notes-alpha", "/version-matrix"],
  ["/architecture-reports", "/repository-intelligence"],
  ["/github-labels", "/contributing"],
  ["/question-corpus", "/semantic-evaluation-harness"],
].flatMap(([source, destination]) => [
  [`${ONTOLY_DOCS}${source}.md`, `${ONTOLY_DOCS}${destination}.md`],
  [ONTOLY_DOCS + source, ONTOLY_DOCS + destination],
]);

/** Addresses on this site that moved or never had a page of their own. */
const MOVED_PAGES = [
  ["/map", "/archive"],
  ["/margins", "/writing"],
  ["/margins.md", "/writing.md"],
  ["/margins/:slug", "/writing/:slug"],
  ["/og/margins/:slug", "/og/writing/:slug"],
  FAVICON_ROUTE,
  ["/handoff/demo", "/open-source/handoff/demo"],
  ...ONTOLY_MOVES,
  ["/open-source/:slug/docs/index.md", "/open-source/:slug/docs.md"],
  ["/open-source/:slug/docs/:path+/index.md", "/open-source/:slug/docs/:path+.md"],
  ["/open-source/:slug/docs/:path*/index", "/open-source/:slug/docs/:path*"],
  ["/:path*/opengraph-image", "/og/:path*"],
];

const toPermanentRedirect = ([source, destination]) => ({ source, destination, permanent: true });

const UNMATCHED = ["/:rest*", "/:rest*"];

export const LEGACY_HOSTS = Object.keys(LEGACY_ROUTES);

const routesFor = (host) => [...SHARED_FILES, ...LEGACY_ROUTES[host], UNMATCHED];

/** Redirect rules for next.config.mjs. */
export function legacyRedirects() {
  const hostRules = LEGACY_HOSTS.flatMap((host) =>
    routesFor(host).map(([source, destination]) => ({
      source,
      has: [{ type: "host", value: host }],
      destination: `${SITE_ORIGIN}${destination}`,
      permanent: true,
    })),
  );
  return [...hostRules, ...MOVED_PAGES.map(toPermanentRedirect)];
}

function applyRoute(pathname, [source, destination]) {
  if (!source.endsWith("/:rest*")) return pathname === source ? destination : null;
  const prefix = source.slice(0, -":rest*".length);
  if (!pathname.startsWith(prefix)) return null;
  return destination.replace(":rest*", pathname.slice(prefix.length));
}

/** Where an address on this site or one of the old ones lives now. */
export function modernHref(href) {
  if (!URL.canParse(href)) return href;
  const url = new URL(href);
  if (url.origin === SITE_ORIGIN) return url.pathname + url.search + url.hash;
  if (!LEGACY_HOSTS.includes(url.hostname)) return href;

  const pathname = url.pathname.replace(/(?<=.)\/$/, "");
  for (const route of routesFor(url.hostname)) {
    const destination = applyRoute(pathname, route);
    if (destination) return destination.includes("#") ? destination : destination + url.hash;
  }
  return href;
}
