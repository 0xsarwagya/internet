import assert from "node:assert/strict";
import { test } from "node:test";

import { connectedIdeas, CONNECTIONS, IDEAS } from "../lib/nonlinear.ts";

const ideaIds = new Set(IDEAS.map(({ id }) => id));

test("every connection joins two ideas that exist", () => {
  assert.ok(CONNECTIONS.every(({ from, to }) => ideaIds.has(from) && ideaIds.has(to)));
});

test("no idea is left alone", () => {
  assert.ok(IDEAS.every(({ id }) => connectedIdeas(id).length > 0));
});
