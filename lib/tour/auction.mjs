// The auction card at the "Auctions" stop: a countdown where a late bid
// pushes the closing time back, the same rule the real product enforces.

export const LATE_WINDOW = 5; // a bid with this many seconds left (or fewer) is late
export const EXTENSION = 30; // seconds added by a late bid
export const BID_STEP = 50;

const OPENING_NOTE = "A late bid extends the clock. Try bidding under 0:05.";

export function openAuction() {
  return { left: 12, bid: 3250, you: false, closed: false, note: OPENING_NOTE };
}

/** One second passes. */
export function tick(state) {
  if (state.closed) return state;
  const left = state.left - 1;
  if (left > 0) return { ...state, left };
  return {
    ...state,
    left: 0,
    closed: true,
    note: state.you
      ? "Closed. You won the lot. Unpaid wins go to the runner-up."
      : "Closed. Sold to Bidder ··27.",
  };
}

/** The visitor bids. On a closed lot this starts the auction again. */
export function placeBid(state) {
  if (state.closed) return openAuction();
  const late = state.left <= LATE_WINDOW;
  return {
    ...state,
    bid: state.bid + BID_STEP,
    you: true,
    left: late ? state.left + EXTENSION : state.left,
    note: late
      ? "Bid in the last 5 seconds. Closing moved back by 30 seconds."
      : "Bid accepted. The clock only moves for bids in the last 5 seconds.",
  };
}

export function formatClock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatBid(amount) {
  return `$${amount.toLocaleString("en-US")}`;
}
