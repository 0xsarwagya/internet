import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

type Operation = {
  operationId: string;
  description: string;
  parameters?: { name: string; description: string; schema: { type: string }; example: string }[];
  responses: Record<string, { content: Record<string, { schema: object }> }>;
};

const text = readFileSync("public/openapi.json", "utf8");
const { paths } = JSON.parse(text) as { paths: Record<string, { get: Operation }> };
const operations = Object.entries(paths).map(([address, { get }]) => ({ address, ...get }));
const guide = readFileSync("content/pages/developers.mdx", "utf8");

test("every operationId is unique", () =>
  assert.equal(new Set(operations.map(({ operationId }) => operationId)).size, operations.length));

test("every schema reference resolves", () => {
  const { components } = JSON.parse(text) as { components: { schemas: Record<string, object> } };
  const names = [...text.matchAll(/"#\/components\/schemas\/(\w+)"/g)].map(([, name]) => name ?? "");
  assert.deepEqual(names.filter((name) => !(name in components.schemas)), []);
});

for (const { address, operationId, description, parameters = [], responses } of operations) {
  test(`${operationId} is described`, () => assert.ok(description.length > 20));

  test(`${operationId} has the version in its address`, () => assert.match(address, /^\/api\/v1\//));

  test(`${operationId} describes its parameters`, () =>
    assert.ok(parameters.every(({ description, schema, example }) => description && schema.type && example)));

  test(`${operationId} answers with JSON`, () =>
    assert.deepEqual(Object.keys(responses["200"]?.content ?? {}), ["application/json"]));

  test(`${operationId} has a schema for every response`, () =>
    assert.ok(Object.values(responses).every(({ content }) => Object.values(content)[0]?.schema)));

  test(`${operationId} is in the developer guide`, () => assert.ok(guide.includes(`\`${address}`)));
}

test("the example page exists", () => {
  const example = paths["/api/v1/document"]?.get.parameters?.[0]?.example ?? "";
  assert.ok(existsSync(`content/essays/${path.basename(example)}.mdx`));
});
