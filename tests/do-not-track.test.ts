import assert from "node:assert/strict";
import { test } from "node:test";

import { isTrackingAllowed } from "../lib/do-not-track.ts";

const CASES: [string | null, boolean][] = [
  ["1", false],
  ["0", true],
  ["unspecified", true],
  [null, true],
];

for (const [doNotTrack, expected] of CASES) {
  test(`Do Not Track ${doNotTrack} ${expected ? "allows" : "stops"} analytics`, () => {
    assert.equal(isTrackingAllowed(doNotTrack), expected);
  });
}
