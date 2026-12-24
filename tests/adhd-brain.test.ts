import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";

import { BRAIN_LAYERS } from "../lib/adhd-brain.ts";

type Atlas = { vertexCount: number; indexCount: number; regions: { name: string }[] };

const fromRoot = (path: string) => new URL(`../${path}`, import.meta.url);
const atlas: Atlas = JSON.parse(readFileSync(fromRoot("lib/brain-regions.json"), "utf8"));
const topics = BRAIN_LAYERS.flatMap((layer) => layer.topics);

test("every structure a topic lights exists on both sides of the mesh", () => {
  const names = new Set(atlas.regions.map(({ name }) => name));
  const missing = topics
    .flatMap(({ structures }) => structures)
    .filter((structure) => !names.has(`lh.${structure}`) || !names.has(`rh.${structure}`));
  assert.deepEqual(missing, []);
});

test("the mesh file is as long as the atlas says", () => {
  const positionBytes = Math.ceil((atlas.vertexCount * 6) / 4) * 4;
  assert.equal(statSync(fromRoot("public/brain/brain.bin")).size, positionBytes + atlas.indexCount * 2);
});

test("topic ids are unique", () => {
  assert.equal(new Set(topics.map(({ id }) => id)).size, topics.length);
});
