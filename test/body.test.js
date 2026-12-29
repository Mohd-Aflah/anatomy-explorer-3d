import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { unpack, deal } from '../src/body.js';
import { FACTS, SYSTEMS } from '../src/facts.js';
const file = (p) => fs.readFileSync(new URL('../model/' + p, import.meta.url)),
  info = JSON.parse(file('body.json')),
  b = file('body.bin'),
  buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length),
  parts = unpack(info, buf),
  at = (id) => {
    const p = parts.find((q) => q.id === id).position,
      c = [0, 0, 0];
    p.forEach((v, i) => (c[i % 3] += (v * 3) / p.length));
    return c;
  };
test('every part has a name, a colour and a fact, and every fact has a part', () => {
  assert.deepEqual(parts.map((p) => p.id).sort(), Object.keys(FACTS).sort());
  for (const [n, c, t] of Object.values(FACTS)) {
    assert.ok(n && t.length > 20);
    assert.match(c, /^#[0-9a-f]{6}$/);
  }
  const names = Object.values(FACTS).map((f) => f[0]);
  assert.equal(new Set(names).size, names.length);
});
test('every system on the page has parts', () => {
  for (const [s] of SYSTEMS)
    assert.ok(
      parts.some((p) => p.system === s),
      s,
    );
  for (const p of parts) assert.ok(SYSTEMS.some((s) => s[0] === p.system));
});
test('triangles only use points that exist', () => {
  for (const p of parts) {
    const n = p.position.length / 3;
    assert.ok(p.index.length > 0 && p.index.length % 3 === 0);
    assert.ok(
      p.index.every((i) => i < n),
      p.id,
    );
    assert.ok(p.position.every(Number.isFinite));
  }
});
test('organs are in the right place (x grows towards the left of the body, y up, z forward)', () => {
  const mid = at('chest-spine')[0];
  assert.ok(at('liver')[0] < mid, 'liver on the right');
  for (const o of ['stomach', 'spleen', 'heart']) assert.ok(at(o)[0] > mid, o + ' on the left');
  assert.ok(at('appendix')[0] < mid);
  assert.ok(
    at('skull')[1] > at('heart')[1] &&
      at('heart')[1] > at('liver')[1] &&
      at('liver')[1] > at('bladder')[1] &&
      at('bladder')[1] > at('foot')[1],
  );
  assert.ok(at('breastbone')[2] > at('chest-spine')[2]);
  assert.ok(at('frontal')[2] > at('occipital')[2]);
});
test('a damaged model is refused', () => assert.throws(() => unpack(info, buf.slice(2))));
test('a quiz deals each part once', () => {
  const ids = parts.map((p) => p.id),
    d = deal(ids);
  assert.deepEqual([...d].sort(), [...ids].sort());
  assert.notEqual(d, ids);
});
