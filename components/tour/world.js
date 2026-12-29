import { DECK, ORIGINS, PAD, PITCH, PLATE, ROAD as ROAD_POINTS } from "@/lib/tour/layout.mjs";
import { STOPS } from "@/lib/tour/stops.mjs";
import { ACCENT, BG, Builder, ROAD, TEXT_3 } from "./builder";

const Z = DECK;
const LANE = "#262c5c";

// ---------- parts every island shares ----------

function plate(b, accent) {
  b.glow(7, 7, -0.01, 10.5, ACCENT[accent], 0.55);
  b.box(0, 0, 0, PLATE, PLATE, Z, "plate", { shadow: false });
}

// A road strip on a plate, and the same strip on the ground between plates.
const strip = (b, x, y, w, d) => b.flat(x, y, Z, w, d, ROAD);
const ground = (b, x, y, w, d) => b.flat(x, y, 0, w, d, ROAD);

// ---------- the six islands ----------

function startIsland(b) {
  plate(b, "yellow");
  strip(b, 4.6, 11.2, 9.4, 1.6);
  ground(b, PLATE, 11.2, PITCH - PLATE, 1.6);
  // A browser window: the request leaves from here.
  b.box(3.2, 5.6, Z, 7.2, 0.5, 4.6, "paper", {
    panels: [
      [0.06, 0.94, 0.08, 0.8, "#252b5c"],
      [0.06, 0.94, 0.84, 0.94, "#9aa0d0"],
      [0.14, 0.56, 0.56, 0.66, ACCENT.yellow],
      [0.14, 0.8, 0.38, 0.46, TEXT_3],
      [0.14, 0.68, 0.22, 0.3, TEXT_3],
    ],
  });
  b.box(1.6, 8.4, Z, 1.2, 1.2, 0.7, "stone");
  b.box(11.2, 3.4, Z, 1.4, 1.4, 1.5, "ink");
}

function legalIsland(b) {
  const lit = ACCENT.blue;
  plate(b, "blue");
  strip(b, 0, 11.2, PLATE, 1.6);
  ground(b, PLATE, 11.2, PITCH - PLATE, 1.6);
  b.box(1, 1.5, Z, 6.5, 1, 3.6, "paper", { spines: 13, rows: 3, lit: [[4, 1], [9, 2], [2, 0]], litColour: lit });
  b.box(1, 4.5, Z, 6.5, 1, 3.6, "paper", { spines: 13, rows: 3, lit: [[7, 2], [11, 0]], litColour: lit });
  b.box(1, 7.5, Z, 6.5, 1, 3.2, "paper", { spines: 13, rows: 3, lit: [[10, 1], [3, 2]], litColour: lit });
  b.glow(11.1, 7.5, Z, 2.4, lit);
  b.box(9.6, 6.6, Z, 3, 1.8, 0.9, "ink");
  b.box(10.2, 7, Z + 0.9, 1.8, 1.1, 0.08, "paper");
}

// Where the candidate card rests in each lane of the hiring board.
export const CARD_SLOTS = [
  [3.7, 5.8],
  [6.0, 5.8],
];

function recruitingIsland(b) {
  plate(b, "green");
  strip(b, 0, 11.2, 12.8, 1.6);
  strip(b, 11.2, 12.8, 1.6, PLATE - 12.8);
  ground(b, 11.2, PLATE, 1.6, PITCH - PLATE);
  const cards = [4, 3, 2, 1];
  for (let lane = 0; lane < 4; lane++) {
    const x = 1.2 + lane * 2.3;
    b.flat(x, 2.2, Z, 2, 7.6, LANE);
    b.box(x, 1.4, Z, 2, 0.5, 0.6, lane === 1 ? "green" : "stone");
    for (let c = 0; c < cards[lane]; c++) {
      // Lane 1's last slot is left empty for the card that moves.
      if (lane === 1 && c === 2) continue;
      b.box(x + 0.2, 2.6 + c * 1.6, Z, 1.6, 1.2, 0.14, "paper", { shadow: false });
    }
  }
  // The video interview booth.
  b.box(11, 6.4, Z, 1.9, 1.9, 2.3, "paper", {
    panels: [
      [0.14, 0.86, 0.3, 0.84, BG],
      [0.38, 0.62, 0.42, 0.72, ACCENT.green],
    ],
  });
}

// Bidders stand in a 4 × 3 block. These three hold a paddle up.
export const BIDDERS = { x: 4.6, y: 6.3, step: 1.35 };
export const PADDLES = [
  { column: 1, row: 0, lift: 0.6 },
  { column: 3, row: 1, lift: 0.6 },
  { column: 2, row: 2, lift: 1.1, visitor: true },
];

function auctionsIsland(b) {
  plate(b, "orange");
  strip(b, 11.2, 0, 1.6, 11.2);
  strip(b, 0, 11.2, 12.8, 1.6);
  ground(b, PLATE - PITCH, 11.2, PITCH - PLATE, 1.6);
  b.box(3.2, 1.6, Z, 5.2, 3, 0.6, "stone");
  b.box(4.6, 2.6, Z + 0.6, 1, 0.8, 1.3, "ink");
  for (const [x, y, z] of [[6.4, 2.0, 0.6], [6.4, 3.1, 0.6], [7.3, 2.6, 0.6], [6.4, 2.0, 1.5]]) {
    b.box(x, y, Z + z, 0.9, 0.9, 0.9, "paper");
  }
  // The clock tower.
  b.box(1.2, 6.6, Z, 1.5, 1.5, 5, "paper", { panels: [[0.14, 0.86, 0.66, 0.92, ACCENT.orange]] });
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 4; column++) {
      const x = BIDDERS.x + column * BIDDERS.step;
      const y = BIDDERS.y + row * BIDDERS.step;
      const visitor = PADDLES.some((p) => p.visitor && p.column === column && p.row === row);
      if (visitor) b.glow(x + 0.3, y + 0.3, Z, 1.2, ACCENT.orange);
      b.box(x, y, Z, 0.6, 0.6, 1.1, visitor ? "yellow" : "paper");
    }
  }
}

export const BELT = { from: 3.5, to: 11.3, y: 5.3, z: Z + 0.7 };
export const CHUNKS = ["paper", "paper", "orange", "paper", "pink"];

function supportIsland(b) {
  plate(b, "pink");
  strip(b, 0, 11.2, PLATE, 1.6);
  ground(b, PLATE - PITCH, 11.2, PITCH - PLATE, 1.6);
  // The mailbox export, the belt it is cut up on and the finished stacks.
  b.box(0.9, 4.2, Z, 2.4, 2.8, 2.6, "ink", { panels: [[0.2, 0.8, 0.3, 0.7, ACCENT.pink]] });
  b.box(3.3, 5, Z, 8.4, 1.4, 0.7, "stone");
  for (const x of [5, 7.5, 10]) {
    b.box(x, 8.2, Z, 0.7, 0.7, 0.9, "paper");
    b.box(x - 0.1, 8.1, Z + 0.9, 0.9, 0.9, 0.22, "ink", { shadow: false });
  }
  b.glow(12.7, 5.6, Z, 2, ACCENT.pink);
  for (let k = 0; k < 4; k++) b.box(12.1, 4.2, Z + k * 0.6, 1.2, 1.2, 0.55, k === 3 ? "pink" : "paper", { shadow: k === 0 });
  for (let k = 0; k < 2; k++) b.box(12.1, 5.9, Z + k * 0.6, 1.2, 1.2, 0.55, "paper", { shadow: k === 0 });
  b.dashes([[7.6, 5.7, 2.2], [7.0, 5.7, 3.1], [5.6, 5.7, 3.1], [5.0, 5.7, 2.2]], ACCENT.orange, 0.18, 0.28);
}

function summaryIsland(b) {
  plate(b, "yellow");
  strip(b, 6.7, 11.2, PLATE - 6.7, 1.6);
  strip(b, 6.7, 8.5, 1.6, 2.7);
  // The landing pad and its tower.
  b.box(5, 4.5, Z, 5, 4, PAD, "stone");
  b.box(5.6, 5.1, Z + PAD, 1.5, 1.5, 4.6, "paper", { rows: 5 });
  b.glow(8.3, 7.3, Z + PAD, 1.5, ACCENT.yellow);
  // Server racks, with a green light each.
  b.box(1.4, 5.2, Z, 1.3, 2.2, 2.2, "ink", { rows: 4, panels: [[0.1, 0.3, 0.8, 0.9, ACCENT.green]] });
  b.box(1.4, 8.2, Z, 1.3, 2.2, 2.8, "ink", { rows: 5, panels: [[0.1, 0.3, 0.84, 0.94, ACCENT.green]] });
  b.box(11.4, 2.4, Z, 1.3, 2.2, 1.8, "ink", { rows: 3, panels: [[0.1, 0.3, 0.78, 0.9, ACCENT.green]] });
}

const ISLANDS = [startIsland, legalIsland, recruitingIsland, auctionsIsland, supportIsland, summaryIsland];

/** Everything that never moves, as one group. */
export function buildStaticWorld(materials) {
  const b = new Builder();
  ISLANDS.forEach((island, i) => island(b.at(...ORIGINS[i])));
  // The dotted centre line of the road, in world coordinates.
  b.at(0, 0).dashes(
    ROAD_POINTS.slice(0, -1).map(([x, y, z]) => [x, z, y + 0.03]),
    "#7a81b8",
  );
  return b.build(materials);
}

// ---------- parts that move ----------

const part = (materials, draw) => {
  const b = new Builder();
  draw(b);
  return b.build(materials);
};

export function buildMovingParts(materials) {
  const eyes = [
    [0.16, 0.4, 0.42, 0.76, BG],
    [0.6, 0.84, 0.42, 0.76, BG],
  ];
  return {
    // The request: a small yellow cube with eyes, standing in a pool of light.
    request: part(materials, (b) => {
      b.glow(0, 0, -0.2, 1.7, ACCENT.yellow);
      b.box(-0.45, -0.45, 0, 0.9, 0.9, 0.9, "yellow", { shadow: false, panels: eyes });
    }),
    books: [0, 1].map(() => part(materials, (b) => b.box(-0.14, -0.4, -0.5, 0.28, 0.8, 1, "blue", { shadow: false }))),
    card: part(materials, (b) => {
      b.glow(0.8, 0.6, -0.1, 1.3, ACCENT.green, 0.8);
      b.box(0, 0, 0, 1.6, 1.2, 0.14, "green", { shadow: false });
    }),
    paddles: PADDLES.map(() =>
      part(materials, (b) => {
        b.box(0.27, 0.03, -1.4, 0.06, 0.06, 1.4, "paper", { shadow: false });
        b.box(0.05, 0, 0, 0.5, 0.12, 0.5, "orange", { shadow: false });
      }),
    ),
    chunks: CHUNKS.map((material) => part(materials, (b) => b.box(0, 0, 0, 0.8, 0.8, 0.8, material, { shadow: false }))),
    beacon: part(materials, (b) => b.box(0, 0, 0, 1.9, 1.9, 0.7, "yellow", { shadow: false })),
  };
}

// ---------- text that floats over the scene ----------

/** Labels are drawn in HTML and pinned to a point in the world. */
export function worldLabels() {
  const names = STOPS.map((stop, i) => ({
    key: `island-${stop.id}`,
    text: stop.label,
    accent: stop.accent,
    kind: "island",
    stops: [0],
    at: [ORIGINS[i][0] + PLATE, 0, ORIGINS[i][1] + PLATE],
  }));
  return [
    ...names,
    { key: "score", text: "AI 86", accent: "green", kind: "tag", stops: [2], at: [0, 0, 0] },
    { key: "retry", text: "retry", accent: "orange", kind: "tag", stops: [4], at: [ORIGINS[4][0] + 6.3, 3.6, ORIGINS[4][1] + 5.7] },
    { key: "ok", text: "200 OK", accent: "yellow", kind: "tag", stops: [5], at: [ORIGINS[5][0] + 10.6, Z, ORIGINS[5][1] + 9.4] },
  ];
}
