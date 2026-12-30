// Measures a part from its triangles. Copyright (c) 2026 Mohammed Aflah. MIT Licence.

/** Points that lie in the same place become one. Returns the number of the first such point for each point. */
function weld(position) {
  const seen = new Map();
  return Array.from({ length: position.length / 3 }, (_, i) => {
    const key = position.subarray(i * 3, i * 3 + 3).join();
    if (!seen.has(key)) seen.set(key, i);
    return seen.get(key);
  });
}

/** The separate surfaces of a part, each with its triangles as corner numbers. */
export function surfaces({ position, index }) {
  const up = Array.from({ length: position.length / 3 }, (_, i) => i),
    root = (i) => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    };
  for (let i = 0; i < index.length; i += 3) for (const k of [1, 2]) up[root(index[i + k])] = root(index[i]);
  const groups = new Map();
  for (let i = 0; i < index.length; i += 3) {
    const r = root(index[i]);
    if (!groups.has(r)) groups.set(r, []);
    groups.get(r).push(index[i], index[i + 1], index[i + 2]);
  }
  return [...groups.values()];
}

/** Closed: every edge joins exactly two triangles, which run along it in opposite directions. */
export function closed(position, triangles, same = weld(position)) {
  const edges = new Map();
  for (let i = 0; i < triangles.length; i += 3) {
    const t = [0, 1, 2].map((k) => same[triangles[i + k]]);
    if (new Set(t).size < 3) continue; // no area, so it closes nothing and opens nothing
    for (const k of [0, 1, 2]) {
      const [a, b] = [t[k], t[(k + 1) % 3]],
        key = Math.min(a, b) * 65536 + Math.max(a, b),
        ways = edges.get(key) ?? [0, 0];
      ways[a < b ? 0 : 1]++;
      edges.set(key, ways);
    }
  }
  return edges.size > 0 && [...edges.values()].every(([a, b]) => a === 1 && b === 1);
}

/** What a closed surface encloses, in cubic millimetres. Negative when it is turned inside out, as the inner side of a wall is. */
export function volume(position, triangles) {
  let v = 0;
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => position.subarray(triangles[i + k] * 3, triangles[i + k] * 3 + 3));
    v += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return v / 6;
}

export function bounds(position, triangles) {
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  for (const i of triangles)
    for (let k = 0; k < 3; k++) {
      const v = position[i * 3 + k];
      lo[k] = Math.min(lo[k], v);
      hi[k] = Math.max(hi[k], v);
    }
  return { lo, hi };
}

/** Is a point inside a closed surface? Counts how often a line upwards leaves it. */
export function inside(position, triangles, [x, y, z]) {
  let crossings = 0;
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => triangles[i + k] * 3),
      ax = position[a] - x,
      az = position[a + 2] - z,
      bx = position[b] - x,
      bz = position[b + 2] - z,
      cx = position[c] - x,
      cz = position[c + 2] - z,
      u = bx * cz - cx * bz,
      v = cx * az - ax * cz,
      w = ax * bz - bx * az;
    if (!((u > 0 && v > 0 && w > 0) || (u < 0 && v < 0 && w < 0))) continue;
    if ((position[a + 1] * u + position[b + 1] * v + position[c + 1] * w) / (u + v + w) > y) crossings++;
  }
  return crossings % 2 === 1;
}

/** Do two closed surfaces share space? 'no', 'yes', or 'wall' when one is the inner side of the other. */
function overlap(position, a, b) {
  if ([0, 1, 2].some((k) => a.box.lo[k] >= b.box.hi[k] || b.box.lo[k] >= a.box.hi[k])) return 'no';
  const nudge = [0.0137, 0.0071, 0.0113], // so that the line does not run exactly through an edge
    within = (p, q) => {
      const points = [...new Set(p.triangles)];
      let n = 0;
      for (const i of points)
        if (
          inside(
            position,
            q.triangles,
            nudge.map((d, k) => position[i * 3 + k] + d),
          )
        )
          n++;
      return n / points.length;
    },
    ab = within(a, b),
    ba = within(b, a);
  if ((ab > 0.98 && a.volume < 0 && b.volume > 0) || (ba > 0.98 && b.volume < 0 && a.volume > 0)) return 'wall';
  return ab || ba ? 'yes' : 'no';
}

/**
 * Size in cm along the body (width, height, depth) and volume in ml. The volume is null unless every surface is closed
 * and no two of them share space, because shared space would be counted twice. A part that has a left and a right side
 * is measured on the left side only; `middle` is where the middle of the body lies.
 */
export function measure(part, middle) {
  const { position } = part,
    same = weld(position);
  let list = surfaces(part).map((triangles) => ({
    triangles,
    box: bounds(position, triangles),
    volume: volume(position, triangles),
    closed: closed(position, triangles, same),
  }));
  const left = list.filter((s) => s.box.lo[0] > middle),
    pair =
      left.length > 0 && list.length > left.length && list.every((s) => s.box.lo[0] > middle || s.box.hi[0] < middle);
  if (pair) list = left;
  const box = [0, 1, 2].map(
    (k) => Math.max(...list.map((s) => s.box.hi[k])) - Math.min(...list.map((s) => s.box.lo[k])),
  );
  let whole = list.every((s) => s.closed);
  for (let i = 0; whole && i < list.length; i++)
    for (let j = i + 1; whole && j < list.length; j++) whole = overlap(position, list[i], list[j]) !== 'yes';
  const v = list.reduce((s, x) => s + x.volume, 0) / 1000;
  return { pair, size: box.map((x) => Math.round(x) / 10), volume: whole && v > 0 ? Math.round(v * 10) / 10 : null };
}
/** The middle of the body, from left to right: the middle of the chest spine. */
export function middle(parts) {
  const { position, index } = parts.find((p) => p.id === 'chest-spine'),
    { lo, hi } = bounds(position, index);
  return (lo[0] + hi[0]) / 2;
}
