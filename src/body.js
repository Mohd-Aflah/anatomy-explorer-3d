// Unpacks the body model. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
/** Returns every part with its points in millimetres and its triangles. */
export function unpack(info, buffer) {
  if (buffer.byteLength !== (info.points * 3 + info.corners) * 2)
    throw new Error('The model files do not fit together');
  const p = new Uint16Array(buffer, 0, info.points * 3),
    t = new Uint16Array(buffer, info.points * 6, info.corners),
    k = info.span / 65535;
  return info.parts.map((o) => {
    const position = new Float32Array(o.v[1] * 3);
    for (let i = 0; i < position.length; i++) position[i] = p[o.v[0] * 3 + i] * k + info.lo[i % 3];
    return { id: o.id, system: o.system, position, index: t.slice(o.i[0], o.i[0] + o.i[1]) };
  });
}
/** Order of quiz questions: every part once, shuffled. */
export function deal(ids, random = Math.random) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
