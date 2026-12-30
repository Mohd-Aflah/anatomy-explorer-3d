// Finds parts by name or by what they do. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
/** Best first: the exact name, names that start with the words, names that hold them, then facts that hold them. */
export function search(facts, text) {
  const q = text.trim().toLowerCase();
  if (!q) return [];
  const rank = ([, [name, , fact]]) => {
    const n = name.toLowerCase();
    if (n === q) return 0;
    if (n.startsWith(q)) return 1;
    if (n.includes(q)) return 2;
    return fact.toLowerCase().includes(q) ? 3 : 9;
  };
  return Object.entries(facts)
    .map((entry) => [entry[0], rank(entry)])
    .filter(([, r]) => r < 9)
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id);
}
/** The part a link asks for, or null. Only parts of the model count. */
export function readLink(address, facts) {
  const id = new URL(address).searchParams.get('part');
  return id !== null && Object.hasOwn(facts, id) ? id : null;
}
export function shareLink(address, id) {
  const u = new URL(address);
  u.search = '';
  u.hash = '';
  if (id) u.searchParams.set('part', id);
  return u.href;
}
