import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { cut, stays, strength } from '../src/appearance.js';
import { unpack } from '../src/body.js';
import { FACTS, SYSTEMS } from '../src/facts.js';
import { rows, sortRows, toCSV } from '../src/parts.js';
import { PATHS } from '../src/paths.js';
import { KINDS, makeQuiz, note, recall, weak } from '../src/quiz.js';
import { readLink, search, shareLink } from '../src/search.js';
import { bounds, closed, inside, measure, middle, surfaces, volume } from '../src/shape.js';

const file = (p) => fs.readFileSync(new URL('../model/' + p, import.meta.url)),
  info = JSON.parse(file('body.json')),
  sizes = JSON.parse(file('sizes.json')),
  bin = file('body.bin'),
  parts = unpack(info, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length));

/** A box from corner to corner, with its triangles facing outwards. */
function box([x, y, z], [a, b, c]) {
  const p = [];
  for (let i = 0; i < 8; i++) p.push(i & 1 ? a : x, i & 2 ? b : y, i & 4 ? c : z);
  // prettier-ignore
  const t = [0,2,1, 1,2,3, 4,5,6, 5,7,6, 0,1,4, 1,5,4, 2,6,3, 3,6,7, 0,4,2, 2,4,6, 1,3,5, 3,7,5];
  return { p, t };
}
const join = (...list) => {
  const position = [],
    index = [];
  for (const { p, t } of list) {
    index.push(...t.map((i) => i + position.length / 3));
    position.push(...p);
  }
  return { position: Float32Array.from(position), index };
};

test('a box is closed and has the volume of a box, also after a move', () => {
  const { position, index } = join(box([5, -3, 2], [15, 17, 32]));
  assert.ok(closed(position, index));
  assert.ok(Math.abs(volume(position, index) - 6000) < 0.01);
  assert.deepEqual(bounds(position, index), { lo: [5, -3, 2], hi: [15, 17, 32] });
  assert.equal(closed(position, index.slice(3)), false); // a hole
  assert.equal(closed(position, [...index.slice(0, 3).reverse(), ...index.slice(3)]), false); // one side turned round
  assert.ok(inside(position, index, [10.1, 1.2, 20.3]));
  assert.ok(!inside(position, index, [10.1, 30, 20.3]));
  assert.ok(!inside(position, index, [40, 1, 20]));
});
test('sizes: pairs are measured on the left, walls count once, overlaps and holes give no volume', () => {
  const a = box([10, 0, 0], [30, 10, 10]),
    mirrored = box([-30, 0, 0], [-10, 10, 10]);
  assert.deepEqual(measure(join(a), 0), { pair: false, size: [2, 1, 1], volume: 2 });
  assert.deepEqual(measure(join(a, mirrored), 0), { pair: true, size: [2, 1, 1], volume: 2 });
  assert.equal(measure(join(a, box([20, 0, 0], [40, 10, 10])), 0).volume, null); // shared space
  const inner = box([12, 2, 2], [28, 8, 8]);
  inner.t.reverse(); // the inner side of a wall faces inwards
  assert.equal(measure(join(a, inner), 0).volume, 1.4); // 2 ml less 0.576 ml
  const open = { p: a.p, t: a.t.slice(3) };
  assert.deepEqual(measure(join(open), 0), { pair: false, size: [2, 1, 1], volume: null });
  assert.equal(surfaces(join(a, mirrored)).length, 2);
});
test('the stored sizes are those of the model', () => {
  const mid = middle(parts);
  assert.deepEqual(
    Object.keys(sizes),
    parts.map((p) => p.id),
  );
  for (const p of parts) assert.deepEqual(sizes[p.id], measure(p, mid), p.id);
  for (const id of ['kidneys', 'femur', 'eyes', 'hand']) assert.ok(sizes[id].pair, id);
  for (const id of ['heart', 'liver', 'skull', 'spleen']) assert.ok(!sizes[id].pair, id);
});
test('the table sorts, keeps unknown values last and becomes CSV', () => {
  const all = rows(FACTS, SYSTEMS, info, sizes);
  assert.equal(all.length, 62);
  assert.equal(sortRows(all, 'height', true)[0].id, 'skin');
  for (const down of [true, false]) assert.equal(sortRows(all, 'volume', down).at(-1).volume, null);
  assert.deepEqual(
    sortRows(all, 'name').map((r) => r.name),
    all.map((r) => r.name).sort((a, b) => a.localeCompare(b)),
  );
  const lines = toCSV(all).trim().split('\n');
  assert.equal(lines.length, 63);
  assert.ok(lines.every((l) => l.split(',').length === 7));
});
test('search: exact name first, then names, then what a part does', () => {
  assert.equal(search(FACTS, 'heart')[0], 'heart');
  assert.equal(search(FACTS, ' LIVER ')[0], 'liver');
  assert.ok(search(FACTS, 'insulin').includes('pancreas'));
  assert.deepEqual(search(FACTS, 'femur'), ['femur']);
  assert.deepEqual(search(FACTS, 'xyz'), []);
  assert.deepEqual(search(FACTS, '  '), []);
});
test('links open parts of the model and nothing else', () => {
  const at = 'https://anatomy.aflah.xyz/?x=1#quiz';
  assert.equal(shareLink(at, 'low-spine'), 'https://anatomy.aflah.xyz/?part=low-spine');
  assert.equal(readLink(shareLink(at, 'low-spine'), FACTS), 'low-spine');
  for (const bad of ['?part=lungs', '?part=constructor', ''])
    assert.equal(readLink('https://anatomy.aflah.xyz/' + bad, FACTS), null);
});
test('how strongly parts are drawn', () => {
  const all = new Set(SYSTEMS.map(([s]) => s)),
    base = { systems: all, hidden: new Set() };
  assert.equal(strength('liver', 'digestion', base), 1);
  assert.equal(strength('skin', 'skin', base), 0.13);
  assert.equal(strength('liver', 'digestion', { ...base, systems: new Set(['bones']) }), 0);
  assert.equal(strength('liver', 'digestion', { ...base, hidden: new Set(['liver']) }), 0);
  const chosen = { ...base, chosen: 'heart', glass: 0.2 };
  assert.equal(strength('heart', 'heart', { ...chosen, systems: new Set() }), 1);
  assert.equal(strength('liver', 'digestion', chosen), 0.2);
  assert.equal(strength('liver', 'digestion', { ...chosen, alone: true }), 0);
  assert.equal(strength('aorta', 'heart', { ...chosen, along: new Set(['aorta']) }), 0.28);
});
test('the cutting plane keeps the half it names', () => {
  const lo = [-10, 0, -5],
    hi = [10, 100, 5],
    low = cut({ axis: 'height', at: 0.25 }, lo, hi);
  assert.ok(stays(low, [0, 24, 0]) && !stays(low, [0, 26, 0]));
  const high = cut({ axis: 'height', at: 0.25, flip: true }, lo, hi);
  assert.ok(!stays(high, [0, 24, 0]) && stays(high, [0, 26, 0]));
  assert.ok(stays(cut({ axis: 'side', at: 0.5 }, lo, hi), [-1, 0, 0])); // x grows to the left of the body
  assert.ok(stays(cut({ axis: 'depth', at: 0.5 }, lo, hi), [0, 0, -1])); // z grows to the front
  assert.equal(cut({ axis: '', at: 0.5 }, lo, hi), null);
  assert.ok(stays(null, [0, 0, 0]));
});
test('every step of every path is a part of the model with a text', () => {
  const have = new Set(parts.map((p) => p.id));
  assert.equal(new Set(PATHS.map((p) => p.id)).size, PATHS.length);
  for (const p of PATHS) {
    assert.ok(p.name && p.about && p.steps.length >= 4, p.id);
    for (const [id, text] of p.steps) {
      assert.ok(have.has(id), `${p.id}: ${id}`);
      assert.ok(text.length > 30 && text.endsWith('.'), `${p.id}: ${id}`);
    }
  }
});

const pool = info.parts.filter((p) => p.id !== 'skin'),
  systems = SYSTEMS.map(([s]) => s).filter((s) => s !== 'skin'),
  kinds = KINDS.map(([k]) => k);
test('a quiz asks each part once, with the right answer among four different names', () => {
  const quiz = makeQuiz({ parts: pool, systems, kinds, count: 99 });
  assert.equal(quiz.length, 61);
  assert.equal(new Set(quiz.map((q) => q.id)).size, 61);
  for (const k of kinds) assert.ok(quiz.filter((q) => q.kind === k).length >= 20, k);
  for (const q of quiz) {
    if (q.kind === 'name') {
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.options.includes(q.id) && q.answer === q.id);
    }
    if (q.kind === 'system') assert.equal(q.answer, pool.find((p) => p.id === q.id).system);
  }
});
test('a quiz about one small system still has four names to choose from', () => {
  const small = pool.filter((p) => p.system === 'breathing'),
    quiz = makeQuiz({ parts: small, all: pool, systems, kinds: ['name'], count: 10 });
  assert.equal(quiz.length, small.length);
  for (const q of quiz) {
    assert.equal(q.options.length, 4);
    assert.equal(q.options.filter((o) => small.some((p) => p.id === o)).length, Math.min(4, small.length));
  }
});
test('results: first tries are counted and the weakest parts come first', () => {
  let r = {};
  for (const [id, ok] of [
    ['liver', true],
    ['liver', false],
    ['ulna', false],
    ['heart', true],
    ['spleen', false],
    ['spleen', false],
  ])
    r = note(r, id, ok);
  assert.deepEqual(r.liver, [1, 1]);
  assert.deepEqual(weak(r), ['spleen', 'ulna', 'liver']);
});
test('stored results are read again, and damaged ones are left out', () => {
  const known = new Set(['liver', 'heart']),
    good = { record: { liver: [2, 1] }, rounds: [{ right: 3, total: 5, time: 1 }] };
  assert.deepEqual(recall(JSON.stringify(good), known), good);
  assert.deepEqual(
    recall(
      JSON.stringify({
        record: { liver: [1, 'x'], lungs: [1, 1], heart: [0, 2] },
        rounds: [{ right: 9, total: 5, time: 1 }],
      }),
      known,
    ),
    { record: { heart: [0, 2] }, rounds: [] },
  );
  for (const bad of [null, '{', '[]', '{"record":3}']) assert.deepEqual(recall(bad, known), { record: {}, rounds: [] });
});
test('one damaged entry among the stored results does not lose the others', () => {
  const known = new Set(['liver', 'heart']),
    record = { liver: [2, 1] },
    round = { right: 3, total: 5, time: 1 },
    read = (kept) => recall(JSON.stringify(kept), known);
  assert.deepEqual(read({ record, rounds: [null, round, 7, 'x'] }), { record, rounds: [round] });
  assert.deepEqual(read({ record }), { record, rounds: [] });
  assert.deepEqual(read({ record, rounds: 3 }), { record, rounds: [] });
  assert.deepEqual(read({ record: null, rounds: [round] }), { record: {}, rounds: [round] });
  assert.deepEqual(read({ rounds: [round] }), { record: {}, rounds: [round] });
  // the newest round stands first, and ten are kept
  const many = Array.from({ length: 12 }, (_, i) => ({ right: 1, total: 2, time: 12 - i }));
  assert.deepEqual(
    read({ record, rounds: many }).rounds.map((r) => r.time),
    [12, 11, 10, 9, 8, 7, 6, 5, 4, 3],
  );
});
