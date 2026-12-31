// Questions, answers and results. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import { deal } from './body.js';

export const KINDS = [
  ['find', 'Find the part'],
  ['name', 'Name the part'],
  ['system', 'Choose the system'],
];
/**
 * parts: [{ id, system }] to ask about. Each part is asked once. The kinds take turns, so they come equally often.
 * Wrong names come from the same system first, because those are the ones people mix up.
 */
export function makeQuiz({ parts, all = parts, systems, kinds, count }, random = Math.random) {
  const chosen = deal(parts, random).slice(0, count),
    turn = deal(
      chosen.map((_, i) => kinds[i % kinds.length]),
      random,
    );
  return chosen.map(({ id, system }, i) => {
    const kind = turn[i];
    if (kind === 'find') return { kind, id };
    if (kind === 'system') return { kind, id, answer: system, options: systems };
    const others = deal(all, random).filter((p) => p.id !== id),
      near = others.filter((p) => p.system === system),
      far = others.filter((p) => p.system !== system);
    return { kind, id, answer: id, options: deal([id, ...[...near, ...far].slice(0, 3).map((p) => p.id)], random) };
  });
}

/** Adds one answer to the record: { part: [right, wrong] }. */
export function note(record, id, right) {
  const [r, w] = record[id] ?? [0, 0];
  return { ...record, [id]: right ? [r + 1, w] : [r, w + 1] };
}
/** Parts answered wrongly, the weakest first: the lowest share of right answers, then the most mistakes. */
export const weak = (record) =>
  Object.entries(record)
    .filter(([, [, w]]) => w > 0)
    .sort(([, [r, w]], [, [s, x]]) => r / (r + w) - s / (s + x) || x - w)
    .map(([id]) => id);

/** Reads the stored results again and leaves out whatever does not fit. */
export function recall(text, known) {
  const empty = { record: {}, rounds: [] },
    count = (n) => Number.isInteger(n) && n >= 0;
  try {
    const { record, rounds } = JSON.parse(text);
    return {
      record: Object.fromEntries(
        Object.entries(record ?? {}).filter(
          ([id, v]) => known.has(id) && Array.isArray(v) && v.length === 2 && v.every(count),
        ),
      ),
      rounds: (Array.isArray(rounds) ? rounds : [])
        .filter((r) => r && count(r.right) && count(r.total) && r.total > 0 && r.right <= r.total && count(r.time))
        .slice(0, 10),
    };
  } catch {
    return empty;
  }
}
