// Checks the sizes of the model in two ways. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
//   node research/check.mjs      writes research/results.json (seconds, nothing to install)
import fs from 'node:fs';
import { unpack } from '../src/body.js';
import { middle } from '../src/shape.js';

const root = new URL('../model/', import.meta.url),
  info = JSON.parse(fs.readFileSync(new URL('body.json', root))),
  b = fs.readFileSync(new URL('body.bin', root)),
  parts = unpack(info, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)),
  mid = middle(parts),
  sizes = JSON.parse(fs.readFileSync(new URL('sizes.json', root))),
  round = (v, d = 1) => Number(v.toFixed(d));

/** The longest straight line between two points of one side of a part, in cm. */
function longest(id, side) {
  const { position } = parts.find((p) => p.id === id),
    points = [];
  for (let i = 0; i < position.length; i += 3) if (position[i] > mid === (side === 'left')) points.push([position[i], position[i + 1], position[i + 2]]);
  let best = 0;
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) {
      const d = (points[i][0] - points[j][0]) ** 2 + (points[i][1] - points[j][1]) ** 2 + (points[i][2] - points[j][2]) ** 2;
      if (d > best) best = d;
    }
  return Math.sqrt(best) / 10;
}
// 1. Body height from the length of each long bone, by the formulas of Trotter and Gleser (1958) for white servicemen: height = a * length + b
const height = sizes.skin.size[1],
  FORMULAS = {
    humerus: { left: [2.89, 77.47, 4.54], right: [2.88, 77.7, 4.61] },
    radius: { left: [3.73, 80.62, 4.59], right: [3.77, 79.13, 4.66] },
    ulna: { left: [3.64, 76.14, 4.57], right: [3.59, 76.95, 4.71] },
    femur: { left: [2.3, 65.82, 3.97], right: [2.25, 68.4, 4.04] },
    tibia: { left: [2.43, 80.98, 3.95], right: [2.4, 82.24, 3.97] },
    fibula: { left: [2.59, 75.37, 3.83], right: [2.57, 76.13, 3.86] },
  },
  bones = Object.entries(FORMULAS).flatMap(([bone, sides]) =>
    Object.entries(sides).map(([side, [a, c, error]]) => {
      const length = longest(bone, side),
        estimate = a * length + c;
      return { bone, side, length: round(length), estimate: round(estimate), difference: round(estimate - height), error };
    }),
  );
// 2. Volumes against the reference man of the radiation protection commission (ICRP 89): masses of the left side in g, taken at 1.05 g per ml
const REFERENCE = { kidneys: 153, spleen: 150, adrenals: 7, pituitary: 0.6 },
  organs = Object.entries(REFERENCE).map(([organ, mass]) => {
    const one = mass / 1.05;
    return { organ, volume: sizes[organ].volume, reference: round(one), share: round((sizes[organ].volume / one) * 100, 0) };
  });
fs.writeFileSync(new URL('results.json', import.meta.url), JSON.stringify({ height, bones, organs }, null, 1) + '\n');
console.table(bones);
console.table(organs);
