import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

type Operation = {
  operationId: string;
  description: string;
  parameters?: { name: string; description: string; schema: { type: string }; example: string }[];
  responses: Record<string, { content: Record<string, { schema: object }> }>;
};

const text = readFileSync("public/openapi.json", "utf8");
const { paths } = JSON.parse(text) as { paths: Record<string, { get: Operation }> };
const operations = Object.entries(paths).map(([path, { get }]) => ({ path, ...get }));
const guide = readFileSync("content/pages/developers.mdx", "utf8");

test("every operationId is unique", () =>
  assert.equal(new Set(operations.map(({ operationId }) => operationId)).size, operations.length));

test("every schema reference resolves", () => {
  const { components } = JSON.parse(text) as { components: { schemas: Record<string, object> } };
  const names = [...text.matchAll(/"#\/components\/schemas\/(\w+)"/g)].map(([, name]) => name ?? "");
  assert.deepEqual(names.filter((name) => !(name in components.schemas)), []);
});

for (const { path, operationId, description, parameters = [], responses } of operations) {
  test(`${operationId} is described`, () => assert.ok(description.length > 20));

  test(`${operationId} declares the parameters in its address`, () =>
    assert.deepEqual(
      parameters.map(({ name }) => `{${name}}`),
      path.match(/\{\w+\}/g) ?? [],
    ));

  test(`${operationId} has a schema for every response`, () =>
    assert.ok(Object.values(responses).every(({ content }) => Object.values(content).every(({ schema }) => schema))));

  test(`${operationId} is in the developer guide`, () => assert.ok(guide.includes(`\`${path}\``)));
}

test("the writing example exists", () => {
  const slug = paths["/writing/{slug}.md"]?.get.parameters?.[0]?.example;
  assert.ok(existsSync(`content/essays/${slug}.mdx`));
});
