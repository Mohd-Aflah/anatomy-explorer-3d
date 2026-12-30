// How strongly each part is drawn. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
/**
 * state: { systems: Set of systems shown, hidden: Set of parts, chosen: id or null, alone: only the chosen part,
 * glass: how solid the other parts stay from 0 to 1, along: Set of parts that stay a little more solid }
 * Returns 0 for a part that is not drawn and 1 for a solid one.
 */
export function strength(
  id,
  system,
  { systems, hidden, chosen = null, alone = false, glass = 0.07, along = new Set() },
) {
  if (id === chosen) return 1; // a chosen part is always there, even when its system is off
  if (alone && chosen) return 0;
  if (hidden.has(id) || !systems.has(system)) return 0;
  // the skin would cover everything, so it is always a thin veil
  if (id === 'skin') return chosen ? Math.min(0.13, glass * 0.75) : 0.13;
  if (!chosen) return 1;
  return along.has(id) ? Math.max(0.28, glass) : glass;
}
/** The cutting plane: which coordinate is cut, where, and which side stays. `at` runs from 0 to 1 through the box. */
export function cut({ axis, at, flip = false }, lo, hi) {
  const k = { side: 0, height: 1, depth: 2 }[axis];
  if (k === undefined) return null;
  const place = lo[k] + (hi[k] - lo[k]) * Math.min(1, Math.max(0, at)),
    normal = [0, 0, 0];
  normal[k] = flip ? 1 : -1; // what lies behind, below or on the right side stays, unless it is turned round
  return { normal, constant: flip ? -place : place };
}
/** Does a point stay after the cut? */
export const stays = (plane, p) => !plane || plane.normal.reduce((s, n, k) => s + n * p[k], plane.constant) >= 0;
