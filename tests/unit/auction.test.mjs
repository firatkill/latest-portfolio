import assert from "node:assert/strict";
import { test } from "node:test";
import { BID_STEP, EXTENSION, LATE_WINDOW, formatBid, formatClock, openAuction, placeBid, tick } from "../../lib/tour/auction.mjs";

const after = (state, seconds) => {
  let s = state;
  for (let i = 0; i < seconds; i++) s = tick(s);
  return s;
};

test("an auction opens with twelve seconds and no bid from the visitor", () => {
  const a = openAuction();
  assert.equal(a.left, 12);
  assert.equal(a.bid, 3250);
  assert.equal(a.you, false);
  assert.equal(a.closed, false);
});

test("each tick takes one second off", () => {
  assert.equal(tick(openAuction()).left, 11);
  assert.equal(after(openAuction(), 5).left, 7);
});

test("an early bid raises the price and leaves the clock alone", () => {
  const a = placeBid(after(openAuction(), 2));
  assert.equal(a.bid, 3250 + BID_STEP);
  assert.equal(a.you, true);
  assert.equal(a.left, 10);
  assert.match(a.note, /only moves for bids in the last 5 seconds/);
});

test("a bid with exactly five seconds left counts as late", () => {
  const before = after(openAuction(), 12 - LATE_WINDOW);
  assert.equal(before.left, LATE_WINDOW);
  const a = placeBid(before);
  assert.equal(a.left, LATE_WINDOW + EXTENSION);
  assert.match(a.note, /moved back by 30 seconds/);
});

test("a bid with six seconds left is not late", () => {
  const a = placeBid(after(openAuction(), 6));
  assert.equal(a.left, 6);
});

test("a bid in the last second still extends the clock", () => {
  const a = placeBid(after(openAuction(), 11));
  assert.equal(a.left, 1 + EXTENSION);
  assert.equal(a.closed, false);
});

test("the lot closes at zero and goes to the other bidder if the visitor never bid", () => {
  const a = after(openAuction(), 12);
  assert.equal(a.left, 0);
  assert.equal(a.closed, true);
  assert.match(a.note, /Sold to Bidder/);
});

test("the visitor wins if theirs was the last bid", () => {
  const a = after(placeBid(openAuction()), 12);
  assert.equal(a.closed, true);
  assert.match(a.note, /You won/);
});

test("a closed lot does not tick below zero", () => {
  const closed = after(openAuction(), 12);
  assert.deepEqual(tick(closed), closed);
  assert.equal(after(closed, 5).left, 0);
});

test("bidding on a closed lot starts a fresh auction", () => {
  const again = placeBid(after(placeBid(openAuction()), 12));
  assert.deepEqual(again, openAuction());
});

test("several late bids each add thirty seconds", () => {
  let a = after(openAuction(), 9);
  a = placeBid(a);
  assert.equal(a.left, 33);
  a = placeBid(after(a, 30));
  assert.equal(a.left, 33);
  assert.equal(a.bid, 3250 + 2 * BID_STEP);
});

test("clock and price are formatted for the card", () => {
  assert.equal(formatClock(12), "0:12");
  assert.equal(formatClock(5), "0:05");
  assert.equal(formatClock(65), "1:05");
  assert.equal(formatClock(0), "0:00");
  assert.equal(formatBid(3250), "$3,250");
  assert.equal(formatBid(10300), "$10,300");
});
