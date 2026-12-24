import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, beforeEach, test } from "node:test";

const workspace = mkdtempSync(path.join(tmpdir(), "oss-sync-test-"));
const project = path.join(workspace, "project");
const out = path.join(workspace, "out");
const publishedPage = path.join(out, "sample/docs/index.mdx");
const MANIFEST = {
  schemaVersion: 1,
  mdxVersion: 1,
  slug: "sample",
  name: "Sample",
  description: "A sample.",
  status: "stable",
  landing: "site/landing.mdx",
  docs: "docs",
  repository: "https://github.com/a/sample",
};

const writePage = (contents: string, file = "docs/index.md") => writeFileSync(path.join(project, file), contents);

const sync = () => spawnSync("node", ["scripts/oss-sync.mjs", project, "--out", out, "--commit", "abc1234"]).status;

beforeEach(() => {
  rmSync(project, { recursive: true, force: true });
  for (const folder of ["site", "docs"]) mkdirSync(path.join(project, folder), { recursive: true });
  writeFileSync(path.join(project, "site/manifest.json"), JSON.stringify(MANIFEST));
  writePage("---\ntitle: Sample\n---\n\nHello.\n", "site/landing.mdx");
  writePage("# Start\n\nFirst version.\n");
  sync();
});

after(() => rmSync(workspace, { recursive: true, force: true }));

const BROKEN_PAGES: [string, string][] = [
  ["an unknown component", "# Start\n\n<Mystery />\n"],
  ["a missing asset", "# Start\n\n![None](./assets/none.png)\n"],
  ["inline HTML", "# Start\n\nOne<br>two\n"],
  ["HTML between comments", "# Start\n\n<!-- a --><span>Warning</span><!-- b -->\n"],
  ["block HTML", "# Start\n\n<details>\nHidden\n</details>\n"],
];

for (const [problem, contents] of BROKEN_PAGES) {
  const file = problem === "an unknown component" ? "docs/broken.mdx" : "docs/broken.md";

  test(`${problem} stops the sync`, () => {
    writePage(contents, file);
    assert.notEqual(sync(), 0);
  });

  test(`${problem} leaves the published page alone`, () => {
    writePage("# Start\n\nSecond version.\n");
    writePage(contents, file);
    sync();
    assert.match(readFileSync(publishedPage, "utf8"), /First version/);
  });
}

test("a broken package file leaves the published page alone", () => {
  writePage("# Start\n\nSecond version.\n");
  writePage("{", "package.json");
  sync();
  assert.match(readFileSync(publishedPage, "utf8"), /First version/);
});

test("a good page is published", () => {
  writePage("# Start\n\nSecond version. <!-- a note -->\n");
  sync();
  assert.match(readFileSync(publishedPage, "utf8"), /Second version/);
});

test("a removed page goes away", () => {
  writePage("# Old\n\nText.\n", "docs/old.md");
  sync();
  rmSync(path.join(project, "docs/old.md"));
  sync();
  assert.ok(!existsSync(path.join(out, "sample/docs/old.mdx")));
});
