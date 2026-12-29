import assert from "node:assert/strict";
import { test } from "node:test";
import { LAST_STOP, STOPS, clampStop, hashForStop, stopFromHash } from "../../lib/tour/stops.mjs";

test("there are six stops with unique ids", () => {
  assert.equal(STOPS.length, 6);
  assert.equal(new Set(STOPS.map((s) => s.id)).size, 6);
  assert.equal(LAST_STOP, 5);
});

test("clampStop keeps an index on the road", () => {
  assert.equal(clampStop(-3), 0);
  assert.equal(clampStop(2), 2);
  assert.equal(clampStop(99), LAST_STOP);
  assert.equal(clampStop(2.6), 3);
  assert.equal(clampStop(NaN), 0);
  assert.equal(clampStop(undefined), 0);
});

test("a hash finds its stop, with or without the #", () => {
  assert.equal(stopFromHash("#auctions"), 3);
  assert.equal(stopFromHash("auctions"), 3);
  assert.equal(stopFromHash("#SUMMARY"), 5);
});

test("an unknown or empty hash means the start", () => {
  assert.equal(stopFromHash(""), 0);
  assert.equal(stopFromHash("#nope"), 0);
  assert.equal(stopFromHash(undefined), 0);
});

test("every stop's hash leads back to that stop", () => {
  STOPS.forEach((_, i) => assert.equal(stopFromHash(hashForStop(i)), i));
});

test("the first stop has no hash, so the home address stays clean", () => {
  assert.equal(hashForStop(0), "");
  assert.equal(hashForStop(1), "#legal");
});
