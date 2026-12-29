// The road the request drives along, as a polyline measured by distance.

/**
 * @param {number[][]} points [x, y, z] corners of the road, in order
 * @returns {{ length: number, at: (s: number) => number[], distanceTo: (index: number) => number }}
 */
export function buildPath(points) {
  if (points.length < 2) throw new Error("A path needs at least two points");
  const starts = [0];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay, az] = points[i - 1];
    const [bx, by, bz] = points[i];
    starts.push(starts[i - 1] + Math.hypot(bx - ax, by - ay, bz - az));
  }
  const length = starts[starts.length - 1];

  function at(s) {
    const d = Math.min(length, Math.max(0, s));
    let i = 1;
    while (i < points.length - 1 && starts[i] < d) i++;
    const span = starts[i] - starts[i - 1];
    const t = span === 0 ? 0 : (d - starts[i - 1]) / span;
    const a = points[i - 1];
    const b = points[i];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  return { length, at, distanceTo: (index) => starts[index] };
}

/**
 * Moves a value towards its goal, quickly at first and never past it.
 * Returns the goal itself once it is within `snap`, so callers can tell
 * that the movement has finished.
 */
export function approach(current, goal, dt, rate = 3, snap = 0.02) {
  const next = current + (goal - current) * (1 - Math.exp(-dt * rate));
  return Math.abs(goal - next) <= snap ? goal : next;
}
