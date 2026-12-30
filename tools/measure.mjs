// Measures every part of the model and writes model/sizes.json. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
// node tools/measure.mjs            needs nothing to be installed
import fs from 'node:fs';
import { unpack } from '../src/body.js';
import { measure, middle } from '../src/shape.js';
const root = new URL('../model/', import.meta.url),
  info = JSON.parse(fs.readFileSync(new URL('body.json', root))),
  b = fs.readFileSync(new URL('body.bin', root)),
  parts = unpack(info, b.buffer.slice(b.byteOffset, b.byteOffset + b.length)),
  mid = middle(parts),
  out = Object.fromEntries(parts.map((p) => [p.id, measure(p, mid)]));
fs.writeFileSync(
  new URL('sizes.json', root),
  '{\n' +
    Object.entries(out)
      .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
      .join(',\n') +
    '\n}\n',
);
console.log(`${parts.length} parts, ${Object.values(out).filter((v) => v.volume !== null).length} with a volume`);
