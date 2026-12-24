import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { test } from "node:test";

const published = readdirSync("content/workshop", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

for (const slug of published) {
  test(`${slug} is listed among the projects`, () =>
    assert.ok(existsSync(`content/projects/${slug}.mdx`), `Add content/projects/${slug}.mdx`));
}
