// The table of parts. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
export function rows(facts, systems, info, sizes) {
  const system = Object.fromEntries(systems);
  return info.parts.map((p) => {
    const { pair, size, volume } = sizes[p.id];
    return {
      id: p.id,
      name: facts[p.id][0],
      system: system[p.system],
      pair,
      width: size[0],
      height: size[1],
      depth: size[2],
      volume,
    };
  });
}
/** Sorts by a column. Unknown values come last in both directions, equal ones by name. */
export function sortRows(list, key, down = false) {
  const way = down ? -1 : 1;
  return [...list].sort((a, b) => {
    const x = a[key],
      y = b[key];
    if ((x === null) !== (y === null)) return x === null ? 1 : -1;
    const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
    return way * order || a.name.localeCompare(b.name);
  });
}
const cell = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replaceAll('"', '""')}"` : String(v ?? ''));
export const toCSV = (list) =>
  [
    ['Part', 'System', 'Measured', 'Width in cm', 'Height in cm', 'Depth in cm', 'Volume in ml'],
    ...list.map((r) => [
      r.name,
      r.system,
      r.pair ? 'left side only' : 'whole part',
      r.width,
      r.height,
      r.depth,
      r.volume,
    ]),
  ]
    .map((r) => r.map(cell).join(','))
    .join('\n') + '\n';
