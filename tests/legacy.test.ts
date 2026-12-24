import assert from "node:assert/strict";
import { test } from "node:test";

import { legacyRedirects, modernHref } from "../lib/legacy.mjs";
import { resolveWorkshopHref } from "../lib/workshop-links.mjs";

const MOVED: [string, string][] = [
  ["https://eng.sarwagya.wtf", "/work"],
  ["https://eng.sarwagya.wtf/learnings/", "/writing"],
  ["https://eng.sarwagya.wtf/learnings/a", "/writing/a"],
  ["https://bakaiti.sarwagya.wtf/takes/a#end", "/writing/a#end"],
  ["https://oss.sarwagya.wtf/ghost/docs/x", "/open-source/ghost/docs/x"],
  ["https://me.sarwagya.wtf", "/about"],
  ["https://oss.sarwagya.wtf/icon.svg", "/icon.svg"],
  ["https://nonlinear.sarwagya.wtf/og-image.png", "/og/experiments/nonlinear"],
  ["https://nonlinear.sarwagya.wtf/gallery", "/experiments/nonlinear#graph"],
  ["https://sarwagya.wtf/margins/a", "/margins/a"],
  ["https://example.com/a", "https://example.com/a"],
  ["#section", "#section"],
];

for (const [before, after] of MOVED) {
  test(`${before} moves to ${after}`, () => assert.equal(modernHref(before), after));
}

const WORKSHOP: [string, string][] = [
  ["./agent-skills", "/open-source/ghost/docs/guides/agent-skills"],
  ["../mcp.mdx#use", "/open-source/ghost/docs/mcp#use"],
  ["../concepts/index.mdx", "/open-source/ghost/docs/concepts"],
  ["/docs/guides", "/open-source/ghost/docs/guides"],
  ["/ghost/demo", "/open-source/ghost/demo"],
  ["assets/flow.svg", "/oss-assets/ghost/flow.svg"],
  ["https://oss.sarwagya.wtf/handoff", "/open-source/handoff"],
];

for (const [before, after] of WORKSHOP) {
  test(`workshop ${before} becomes ${after}`, () =>
    assert.equal(resolveWorkshopHref(before, "ghost/docs/guides/start.mdx"), after));
}

test("a moved Ontoly page keeps its Markdown address", () => {
  const sources = legacyRedirects().map(({ source, destination }) => `${source} ${destination}`);
  const docs = "/open-source/ontoly/docs";
  assert.ok(sources.includes(`${docs}/release-notes-alpha.md ${docs}/version-matrix.md`));
});
