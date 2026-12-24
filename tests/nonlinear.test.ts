import assert from "node:assert/strict";
import { test } from "node:test";

import {
  areLabelsTouching,
  bridgesFrom,
  CONNECTIONS,
  describeBridges,
  IDEAS,
  nameLabels,
  placeBridgeLabels,
} from "../lib/nonlinear.ts";

const ideaIds = new Set(IDEAS.map(({ id }) => id));

function reachableFrom(ideaId: string, visited = new Set([ideaId])): Set<string> {
  for (const { idea } of bridgesFrom(ideaId)) {
    if (!visited.has(idea.id)) reachableFrom(idea.id, visited.add(idea.id));
  }
  return visited;
}

test("every connection joins two interests that exist", () => {
  assert.ok(CONNECTIONS.every(({ from, to }) => ideaIds.has(from) && ideaIds.has(to)));
});

test("no two interests are joined twice", () => {
  const pairs = CONNECTIONS.map(({ from, to }) => [from, to].sort().join());
  assert.equal(new Set(pairs).size, pairs.length);
});

test("every connection says what the two share", () => {
  assert.ok(CONNECTIONS.every(({ through }) => through.trim().length > 0));
});

test("every interest can be reached from any other", () => {
  assert.equal(reachableFrom("software").size, IDEAS.length);
});

test("a description names the neighbour and the bridge", () => {
  assert.match(describeBridges("hardware"), /health tech through wearables/);
});

test("every selection labels all of its lines", () => {
  const unlabelled = IDEAS.filter(
    ({ id }) => placeBridgeLabels(IDEAS, id).length !== bridgesFrom(id).length,
  );
  assert.deepEqual(unlabelled.map(({ id }) => id), []);
});

test("no line label covers a name, a dot or another label", () => {
  const collisions = IDEAS.flatMap(({ id }) => {
    const bridges = placeBridgeLabels(IDEAS, id);
    return bridges.filter((bridge) =>
      [...nameLabels(IDEAS), ...bridges].some(
        (label) => label !== bridge && areLabelsTouching(label, bridge),
      ),
    );
  });
  assert.deepEqual(collisions, []);
});
