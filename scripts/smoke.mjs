#!/usr/bin/env node
/** Checks a running site: node scripts/smoke.mjs [origin]. */
import { legacyRedirects } from "../lib/legacy.mjs";

const origin = process.argv[2] ?? "http://localhost:6969";
const SITE_ORIGIN = "https://sarwagya.wtf";
const PARALLEL_REQUESTS = 12;
/** `next start` always replaces Vary, so only a deployed site can show it. */
const isDeployed = origin.startsWith("https:");
const failures = [];

const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const request = (path, options = {}) =>
  fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(60_000), ...options });

async function runAll(tasks) {
  const queue = [...tasks];
  const work = async () => {
    for (let task = queue.shift(); task; task = queue.shift()) await task();
  };
  await Promise.all(Array.from({ length: PARALLEL_REQUESTS }, work));
}

const localLinks = new Map();

function collectLinks(html, page) {
  for (const [, href] of html.matchAll(/<a [^>]*?href="(\/[^"#?]*)/g)) localLinks.set(href, page);
}

function checkHeadings(html, path) {
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  check(levels.filter((level) => level === 1).length === 1, `${path}: needs exactly one h1`);
  const hasSkip = levels.some((level, index) => index > 0 && level > levels[index - 1] + 1);
  check(!hasSkip, `${path}: heading levels skip (${levels.join(" ")})`);
}

async function checkHtml({ url, title }) {
  const path = new URL(url).pathname;
  const response = await request(path);
  const html = await response.text();
  check(response.status === 200, `${path}: ${response.status}`);
  const varies = (response.headers.get("vary") ?? "").toLowerCase().split(/, ?/);
  check(!isDeployed || varies.includes("accept"), `${path}: Vary lacks Accept`);
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  check(canonical?.replace(/\/$/, "") === url.replace(/\/$/, ""), `${path}: canonical is ${canonical}`);
  check(/<meta name="description" content="[^"]{20,}/.test(html), `${path}: description missing`);
  check(html.includes('property="og:image"'), `${path}: og:image missing`);
  check(!/href="https:\/\/(eng|bakaiti|oss|me|nonlinear)\.sarwagya\.wtf/.test(html), `${path}: links an old site`);
  check(!/<a [^>]*?href="\.{1,2}\//.test(html), `${path}: has an unresolved relative link`);
  check(!/<p[ >](?:(?!<\/p>).)*<(?:div|p|ul|table)[ >]/s.test(html.replace(/<script.*?<\/script>/gs, "")), `${path}: a paragraph holds a block`);
  checkHeadings(html, path);
  collectLinks(html, path);
  check(title.length > 0, `${path}: title missing`);
}

async function checkMarkdown(listed) {
  const { url, markdownUrl } = listed;
  const path = new URL(url).pathname;
  const twin = await (await request(new URL(markdownUrl).pathname)).text();
  const negotiated = await request(path, { headers: { Accept: "text/markdown" } });
  check(negotiated.headers.get("content-type")?.startsWith("text/markdown"), `${path}: not negotiated`);
  check((await negotiated.text()) === twin, `${path}: .md and Accept differ`);
  const page = await (await request(`/api/v1/document?path=${encodeURIComponent(path)}`)).json();
  checkAgainstSchema(components.schemas.DocumentWithText, page, `${path} as JSON`);
  const { markdown, ...facts } = page;
  check(JSON.stringify(facts) === JSON.stringify(listed), `${path}: JSON page and list differ`);
  check(`${markdown}\n` === twin, `${path}: .md and JSON differ`);
  const prose = twin.replace(/^(`{3,}).*?^\1/gms, "");
  check((prose.match(/^# /gm) ?? []).length === 1, `${path}: Markdown needs one h1`);
  check(!/^<\/?[A-Z]/m.test(prose), `${path}: Markdown still has components`);
  check(!/\]\(\.{0,2}\//.test(prose), `${path}: Markdown has relative links`);
}

/** The homepage gives its three lead projects the space, and does not repeat them further down. */
async function checkLeadProjects() {
  const home = await (await request("/index.md")).text();
  const [lead, everythingElse] = ["Three to start with", "Everything else I’ve made"].map(
    (heading) => home.split(`## ${heading}\n`)[1]?.split("\n## ")[0] ?? "",
  );
  const studies = [...lead.matchAll(/^- \[([^:\]]+)[^\]]*\]\([^)]*\/work\/([a-z-]+)\)/gm)];
  check(studies.length === 3, `/: leads with ${studies.length} projects`);
  check(everythingElse.includes("- ["), "/: lists nothing else");
  for (const [, name, slug] of studies) {
    check(!everythingElse.includes(`- [${name}](`), `/: repeats ${name}`);
    const study = await (await request(`/work/${slug}.md`)).text();
    check(study.includes("mailto:"), `/work/${slug}: Markdown lacks a way to write`);
  }
}

async function checkUnknown(path) {
  const page = await request(path);
  check(page.status === 404, `${path}: HTML gave ${page.status}`);
  const markdown = await request(path, { headers: { Accept: "text/markdown" } });
  check(markdown.status === 404, `${path}: Markdown gave ${markdown.status}`);
  check(markdown.headers.get("content-type")?.startsWith("text/markdown"), `${path}: 404 is not Markdown`);
}

async function checkProblem({ path, method, status, code, headers }) {
  const response = await request(path, { method, headers });
  check(response.status === status, `${method} ${path}: ${response.status}`);
  check(response.headers.get("content-type") === "application/problem+json", `${method} ${path}: wrong type`);
  check(status !== 405 || response.headers.get("allow") === "GET, HEAD", `${method} ${path}: no Allow`);
  const problem = await response.json().catch(() => ({}));
  check(problem.code === code && problem.status === status, `${method} ${path}: wrong problem`);
  checkAgainstSchema(components.schemas.Problem, problem, `${method} ${path}`);
}

function checkAgainstSchema(schema, entry, label) {
  const { required, properties } = schema;
  check(required.every((key) => key in entry), `${label}: lacks a required field`);
  check(Object.keys(entry).every((key) => key in properties), `${label}: has a field the OpenAPI file lacks`);
  const days = [entry.published, entry.updated].filter((day) => day !== undefined);
  check(days.every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)), `${label}: a date is not YYYY-MM-DD`);
  check(!entry.kind || properties.kind.enum.includes(entry.kind), `${label}: unknown kind ${entry.kind}`);
}

async function checkOperation([template, { get }]) {
  const query = (get.parameters ?? []).map(({ name, example }) => `${name}=${encodeURIComponent(example)}`).join("&");
  const path = `${template}?${query}`;
  const response = await request(path);
  const [contentType] = Object.keys(get.responses[200].content);
  check(response.status === 200, `${path}: ${response.status}`);
  check(response.headers.get("content-type")?.startsWith(contentType), `${path}: not ${contentType}`);
}

async function checkFile([path, contentType]) {
  const response = await request(path, { headers: { Accept: "text/markdown, */*" } });
  check(response.status === 200, `${path}: ${response.status}`);
  check(response.headers.get("content-type")?.startsWith(contentType), `${path}: wrong type`);
}

async function checkLink([href, page]) {
  const response = await request(href);
  check([200, 308].includes(response.status), `${page} links ${href}: ${response.status}`);
}

const FILES = [
  ["/sitemap.xml", "application/xml"],
  ["/robots.txt", "text/plain"],
  ["/llms.txt", "text/plain"],
  ["/llms-full.txt", "text/plain"],
  ["/feed.xml", "application/rss+xml"],
  ["/openapi.json", "application/json"],
  ["/api/content", "application/json"],
  ["/api/%63ontent", "application/json"],
  ["/og", "image/png"],
  ["/og/writing", "image/png"],
  ["/icon.svg", "image/svg+xml"],
];
const UNKNOWN = ["/nope", "/writing/nope", "/open-source/nope/docs", "/__proto__", "/constructor"];

const PROBLEMS = [
  { path: "/api", method: "GET", status: 404, code: "not_found" },
  { path: "/api", method: "GET", status: 404, code: "not_found", headers: { Accept: "text/markdown" } },
  { path: "/api/Content", method: "GET", status: 404, code: "not_found" },
  { path: "/api/nope", method: "OPTIONS", status: 404, code: "not_found" },
  { path: "/api/nope", method: "GET", status: 404, code: "not_found" },
  { path: "/api/content/nope", method: "POST", status: 404, code: "not_found" },
  { path: "/api/content", method: "POST", status: 405, code: "method_not_allowed" },
  { path: "/api/%63ontent", method: "POST", status: 405, code: "method_not_allowed" },
  { path: "/api/content", method: "DELETE", status: 405, code: "method_not_allowed" },
  { path: "/api/v1/content", method: "POST", status: 405, code: "method_not_allowed" },
  { path: "/api/v1/document?path=/about", method: "PUT", status: 405, code: "method_not_allowed" },
  { path: "/api/v1/document", method: "GET", status: 400, code: "missing_parameter" },
  { path: "/api/v1/document?path=", method: "GET", status: 400, code: "missing_parameter" },
  { path: "/api/v1/document?path=/nope", method: "GET", status: 404, code: "not_found" },
  { path: "/api/v1/document?path=__proto__", method: "GET", status: 404, code: "not_found" },
  { path: "/api/v1/nope", method: "GET", status: 404, code: "not_found" },
];

const contentList = await (await request("/api/v1/content")).json();
const unversioned = await (await request("/api/content")).text();
check(unversioned === JSON.stringify(contentList), "/api/content differs from /api/v1/content");
const { documents } = contentList;
const { paths, components } = await (await request("/openapi.json")).json();
checkAgainstSchema(components.schemas.ContentList, contentList, "content API");
check(contentList.total === documents.length, "content API: total is not the number of documents");
for (const document of documents) checkAgainstSchema(components.schemas.Document, document, document.url);
const sitemap = await (await request("/sitemap.xml")).text();
const listed = [...sitemap.matchAll(/<loc>([^<]+)/g)].map(([, url]) => url.replace(/\/$/, ""));
check(listed.length === documents.length, "sitemap and content API differ in length");
check(documents.every(({ url }) => listed.includes(url.replace(/\/$/, ""))), "sitemap misses a page");
check(legacyRedirects().every(({ destination }) => destination.startsWith(SITE_ORIGIN) || destination.startsWith("/")), "a redirect leaves the site");

await runAll([
  ...documents.map((document) => () => checkHtml(document)),
  ...documents.map((document) => () => checkMarkdown(document)),
  ...UNKNOWN.map((path) => () => checkUnknown(path)),
  ...PROBLEMS.map((problem) => () => checkProblem(problem)),
  ...Object.entries(paths).map((operation) => () => checkOperation(operation)),
  ...FILES.map((file) => () => checkFile(file)),
  checkLeadProjects,
]);
await runAll([...localLinks].map((link) => () => checkLink(link)));

if (failures.length > 0) {
  console.error(`${failures.length} problems\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`${documents.length} pages and ${localLinks.size} links are fine`);
