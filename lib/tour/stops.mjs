// The six stops of the 3D tour, in order. Copy for each stop lives in
// lib/content.js; this file only holds what the scene and the navigation need.

export const STOPS = [
  { id: "start", label: "Start", accent: "yellow" },
  { id: "legal", label: "01 Legal research", accent: "blue" },
  { id: "recruiting", label: "02 Recruiting", accent: "green" },
  { id: "auctions", label: "03 Auctions", accent: "orange" },
  { id: "support", label: "04 Support", accent: "pink" },
  { id: "summary", label: "Summary", accent: "yellow" },
];

export const LAST_STOP = STOPS.length - 1;

export function clampStop(index) {
  if (!Number.isFinite(index)) return 0;
  return Math.min(LAST_STOP, Math.max(0, Math.round(index)));
}

/** "#auctions" or "auctions" -> 3. Anything unknown -> 0. */
export function stopFromHash(hash) {
  const id = String(hash || "").replace(/^#/, "").toLowerCase();
  const index = STOPS.findIndex((s) => s.id === id);
  return index < 0 ? 0 : index;
}

/** The hash for a stop. The first stop has none, so "/" stays clean. */
export function hashForStop(index) {
  const stop = STOPS[clampStop(index)];
  return stop.id === "start" ? "" : `#${stop.id}`;
}

export const VIEW_KEY = "fk-view";
