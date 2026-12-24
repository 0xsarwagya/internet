import assert from "node:assert/strict";
import { test } from "node:test";

import { prefersMarkdown } from "../lib/accept.ts";

const BROWSER = "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8";

const CASES: [string | null, boolean][] = [
  ["text/markdown", true],
  ["TEXT/Markdown; charset=utf-8", true],
  ["text/markdown, text/html, */*", true],
  ["text/markdown;q=0.9, text/html;q=0.5", true],
  ["text/html, text/markdown;q=0.5", false],
  ["text/markdown;q=0", false],
  ["text/markdown;q=nonsense", false],
  ["text/*", false],
  ["*/*", false],
  [BROWSER, false],
  [";;,,", false],
  ["", false],
  [null, false],
];

for (const [header, expected] of CASES) {
  test(`Accept ${header} is ${expected ? "Markdown" : "HTML"}`, () => {
    assert.equal(prefersMarkdown(header), expected);
  });
}
