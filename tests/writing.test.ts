import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const WRITING_FOLDERS = ["content/essays", "content/takes", "content/margins"];

test("essays, bakaiti and margins never share an address", () => {
  const slugs = WRITING_FOLDERS.flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => path.basename(file, ".mdx")),
  );
  assert.ok(slugs.length > 0);
  assert.deepEqual(slugs.filter((slug, index) => slugs.indexOf(slug) !== index), []);
});
