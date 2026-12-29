// Where the six islands sit and the road that joins them.
//
// Ground coordinates are [x, z] with y pointing up. Each island is a square
// plate of PLATE units; ORIGINS gives the back corner of each one. The islands
// form two rows of three, so the road runs along the first row, turns down to
// the second and comes back, ending underneath where it started.

export const PLATE = 14;
export const PITCH = 22; // plate plus the gap to the next one
export const DECK = 0.3; // height of a plate's top surface
export const PAD = 0.5; // extra height of the landing pad on the last island

const P = PITCH;

export const ORIGINS = [
  [0, 0], // start
  [P, 0], // legal research
  [2 * P, 0], // recruiting
  [2 * P, P], // auctions
  [P, P], // support
  [0, P], // summary
];

// Corners of the road, in driving order: [x, y, z].
export const ROAD = [
  [7, DECK, 12],
  [P + 5, DECK, 12],
  [2 * P + 7, DECK, 12],
  [2 * P + 12, DECK, 12],
  [2 * P + 12, DECK, P + 8],
  [2 * P + 12, DECK, P + 12],
  [P + 9, DECK, P + 12],
  [7.5, DECK, P + 12],
  [7.5, DECK, P + 9.4],
  [8.3, DECK + PAD, P + 7.3],
];

// The road corner at which the request waits for each stop.
export const STOP_CORNERS = [0, 1, 2, 4, 6, 9];
