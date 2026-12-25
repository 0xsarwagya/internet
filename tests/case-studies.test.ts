import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const FOLDER = "content/case-studies";
const CHAPTERS = ["The problem", "What I did", "The decisions", "What came of it", "What I learned"];
const files = readdirSync(FOLDER);

test("three projects lead, no more", () => assert.equal(files.length, 3));

for (const file of files) {
  const text = readFileSync(`${FOLDER}/${file}`, "utf8");
  test(`${file} tells the whole story in order`, () =>
    assert.deepEqual([...text.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading), CHAPTERS));
}
