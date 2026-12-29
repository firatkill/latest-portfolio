import assert from "node:assert/strict";
import { test } from "node:test";
import { ORIGINS, PLATE, ROAD, STOP_CORNERS } from "../../lib/tour/layout.mjs";
import { approach, buildPath } from "../../lib/tour/path.mjs";
import { STOPS } from "../../lib/tour/stops.mjs";

const corner = buildPath([
  [0, 0, 0],
  [10, 0, 0],
  [10, 0, 5],
]);

test("a path measures its own length", () => {
  assert.equal(corner.length, 15);
  assert.equal(corner.distanceTo(0), 0);
  assert.equal(corner.distanceTo(1), 10);
  assert.equal(corner.distanceTo(2), 15);
});

test("a distance along the path gives the point there", () => {
  assert.deepEqual(corner.at(0), [0, 0, 0]);
  assert.deepEqual(corner.at(4), [4, 0, 0]);
  assert.deepEqual(corner.at(10), [10, 0, 0]);
  assert.deepEqual(corner.at(12), [10, 0, 2]);
});

test("a distance past either end stops at that end", () => {
  assert.deepEqual(corner.at(-5), [0, 0, 0]);
  assert.deepEqual(corner.at(500), [10, 0, 5]);
});

test("a path needs two points", () => {
  assert.throws(() => buildPath([[0, 0, 0]]));
});

test("approach moves towards the goal and never past it", () => {
  let value = 0;
  for (let i = 0; i < 20; i++) {
    const next = approach(value, 10, 0.016);
    assert.ok(next > value && next <= 10);
    value = next;
  }
  assert.ok(approach(20, 10, 0.016) < 20);
});

test("approach lands exactly on the goal once it is close", () => {
  assert.equal(approach(9.99, 10, 0.016), 10);
  assert.equal(approach(10, 10, 0.016), 10);
  let value = 0;
  let steps = 0;
  while (value !== 10 && steps < 2000) {
    value = approach(value, 10, 0.016);
    steps += 1;
  }
  assert.equal(value, 10);
});

test("the road has one waiting point per stop, further along each time", () => {
  const road = buildPath(ROAD);
  assert.equal(STOP_CORNERS.length, STOPS.length);
  const distances = STOP_CORNERS.map((c) => road.distanceTo(c));
  distances.slice(1).forEach((d, i) => assert.ok(d > distances[i], `stop ${i + 1} is past stop ${i}`));
  assert.equal(distances[0], 0);
  assert.equal(distances.at(-1), road.length);
});

test("each waiting point is on its own island", () => {
  STOP_CORNERS.forEach((c, i) => {
    const [x, , z] = ROAD[c];
    const [ox, oz] = ORIGINS[i];
    assert.ok(x >= ox && x <= ox + PLATE, `stop ${i} x`);
    assert.ok(z >= oz && z <= oz + PLATE, `stop ${i} z`);
  });
});

test("the road only ever runs along one axis at a time, except the last hop", () => {
  for (let i = 1; i < ROAD.length - 1; i++) {
    const dx = ROAD[i][0] - ROAD[i - 1][0];
    const dz = ROAD[i][2] - ROAD[i - 1][2];
    assert.ok(dx === 0 || dz === 0, `segment ${i} is straight`);
  }
});
