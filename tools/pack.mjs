// Turns BodyParts3D files into one small model for the web. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
// node tools/pack.mjs <folder with FJ*.obj files> <partof_element_parts.txt>      needs: npm install --no-save meshoptimizer
import fs from 'node:fs';
import path from 'node:path';
import { MeshoptSimplifier as M } from 'meshoptimizer';
await M.ready;
const [dir, table] = process.argv.slice(2),
  files = fs
    .readdirSync(dir)
    .filter((f) => /^FJ.*\.obj$/.test(f))
    .sort(),
  name = {};
for (const f of files) {
  const h = fs.openSync(path.join(dir, f)),
    b = Buffer.alloc(900);
  fs.readSync(h, b);
  fs.closeSync(h);
  name[f.slice(0, -4)] =
    b
      .toString()
      .match(/English name : (.*)/)?.[1]
      .trim() ?? '';
}
const groups = {};
for (const l of fs.readFileSync(table, 'utf8').split(/\r?\n/).slice(1)) {
  const [, n, f] = l.split('\t');
  if (f) (groups[n] ??= new Set()).add(f.trim());
}
const g = (n) => (id) => groups[n]?.has(id),
  r = (re) => (id) => re.test(name[id]),
  not = (a, b) => (id) => a(id) && !b(id),
  any =
    (...a) =>
    (id) =>
      a.some((f) => f(id));
// id, system, rule, triangles
const heartPart = any(r(/(?:^(?:Wall of|Cavity of))|(?:papillary muscle|leaflet of|cusp of)/i)),
  coronary = not(any(g('heart'), r(/coronary|cardiac vein/i)), heartPart);
const LIST = [
  ['skin', 'skin', r(/^Skin$/), 16000],
  [
    'skull',
    'bones',
    r(
      /^(Frontal bone|Occipital bone|Sphenoid bone|Ethmoid|Vomer|(Left|Right) (parietal|temporal|zygomatic|nasal|lacrimal|palatine) bone|(Left|Right) (maxilla|inferior nasal concha))$/i,
    ),
    14000,
  ],
  ['jaw', 'bones', r(/^Mandible$/), 3000],
  ['hyoid', 'bones', r(/^Hyoid bone$/), 700],
  ['neck-spine', 'bones', r(/^(Atlas|Axis|.*cervical vertebra)$/i), 5000],
  ['chest-spine', 'bones', r(/thoracic vertebra$/i), 9000],
  ['low-spine', 'bones', r(/lumbar vertebra$/i), 5000],
  ['sacrum', 'bones', r(/^Sacrum$/), 2500],
  ['ribs', 'bones', any(r(/ rib$/i), r(/costal cartilage$/i)), 13000],
  ['breastbone', 'bones', r(/^(Manubrium|Body of sternum|Xiphoid process)$/), 1400],
  ['collarbones', 'bones', r(/clavicle$/i), 1400],
  ['shoulder-blades', 'bones', r(/scapula$/i), 4000],
  ['humerus', 'bones', r(/humerus$/i), 2400],
  ['radius', 'bones', r(/^(Left|Right) radius$/i), 1800],
  ['ulna', 'bones', r(/^(Left|Right) ulna$/i), 1800],
  [
    'hand',
    'bones',
    r(
      /(scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal bone|phalanx of .*(finger|thumb))$/i,
    ),
    9000,
  ],
  ['pelvis', 'bones', r(/hip bone$/i), 5000],
  ['femur', 'bones', r(/femur$/i), 3600],
  ['kneecap', 'bones', r(/patella$/i), 700],
  ['tibia', 'bones', r(/^(Left|Right) tibia$/i), 2600],
  ['fibula', 'bones', r(/^(Left|Right) fibula$/i), 1600],
  [
    'foot',
    'bones',
    r(
      /(calcaneus|talus|cuboid bone|cuneiform bone|navicular bone of (left|right) foot|metatarsal bone|phalanx of .*toe)$/i,
    ),
    9000,
  ],
  ['heart', 'heart', r(/^Wall of/i), 14000],
  ['coronary', 'heart', coronary, 5000],
  ['aorta', 'heart', r(/aorta$/i), 4000],
  [
    'arteries',
    'heart',
    not(any(g('systemic arterial system'), r(/brachial artery$/i)), any(coronary, heartPart, r(/aorta$/i))),
    26000,
  ],
  [
    'veins',
    'heart',
    not(
      any(g('systemic venous system'), r(/(basilic|cephalic|hemiazygos|portal|hepatic) vein$/i)),
      any(heartPart, coronary),
    ),
    22000,
  ],
  ['lung-arteries', 'heart', not(any(g('pulmonary arterial tree'), r(/^Pulmonary trunk$/)), heartPart), 15000],
  ['windpipe', 'breathing', r(/^Trachea$/), 2500],
  ['airways', 'breathing', not(g('tracheobronchial tree'), r(/^Trachea$/)), 20000],
  ['diaphragm', 'breathing', r(/^Diaphragm$/), 5000],
  ['tongue', 'digestion', r(/^Tongue$/), 1500],
  ['gullet', 'digestion', r(/^Esophagus$/), 1600],
  ['stomach', 'digestion', r(/^Stomach$/), 4000],
  ['liver', 'digestion', r(/^(Hepatovenous segment|Caudate lobe of liver)/), 8000],
  ['gallbladder', 'digestion', r(/^(Gallbladder|Cystic duct|Common hepatic duct)$/), 1400],
  ['pancreas', 'digestion', r(/^(Pancreas|Parenchyma of pancreas)$/), 2500],
  ['duodenum', 'digestion', r(/^Duodenum$/), 1800],
  ['small-bowel', 'digestion', r(/part of (jejunum|ileum)/i), 20000],
  ['large-bowel', 'digestion', r(/^(Ascending|Descending|Transverse|Sigmoid) colon$|^Ileocecal junction$/), 9000],
  ['appendix', 'digestion', r(/^Appendix$/), 500],
  ['rectum', 'digestion', r(/^Rectum$/), 1200],
  ['kidneys', 'urinary', r(/^(Left|Right) kidney$/), 3600],
  ['ureters', 'urinary', r(/^(Left|Right) ureter$/), 1200],
  ['bladder', 'urinary', r(/^Urinary bladder$/), 1600],
  ['prostate', 'urinary', r(/^Prostate$/), 700],
  ['adrenals', 'glands', r(/adrenal gland$/i), 900],
  ['spleen', 'glands', r(/^Spleen$/), 1800],
  ['thymus', 'glands', r(/lobe of thymus$/), 900],
  ['salivary', 'glands', r(/submandibular gland$/), 700],
  ['pituitary', 'glands', r(/^Pituitary gland$/), 300],
  ['frontal', 'brain', r(/(frontal gyrus|precentral gyrus)$/i), 9000],
  ['parietal', 'brain', r(/(postcentral gyrus|superior parietal lobule|supramarginal gyrus|angular gyrus)$/i), 7000],
  ['temporal', 'brain', r(/(temporal gyrus|fusiform gyrus|parahippocampal gyrus)$/i), 7000],
  ['occipital', 'brain', r(/occipital lobe$/i), 4000],
  ['insula', 'brain', r(/insula$/i), 1200],
  ['cingulate', 'brain', r(/cingulate gyrus$/i), 1800],
  ['hippocampus', 'brain', r(/^(Left|Right) hippocampus$/i), 900],
  ['ventricles', 'brain', r(/^((Left|Right) lateral|Third|Fourth) ventricle$|^Cerebral aqueduct$/), 3000],
  ['cerebellum', 'brain', r(/^(Left |Right )?Cerebellum$/i), 6000],
  ['brainstem', 'brain', r(/^(Midbrain|Pons|Medulla oblongata|(Left|Right) (inferior|superior) colliculus)$/), 2500],
  ['eyes', 'brain', r(/(sclera|cornea|iris|lens)$/i), 3000],
];
const used = {},
  out = [],
  pos = [],
  idx = [];
let vAt = 0,
  iAt = 0;
const lo = [-900, -100, -900],
  span = 1800;
for (const [id, system, rule, want] of LIST) {
  const ids = Object.keys(name).filter((key) => rule(key)),
    V = [],
    I = [],
    seen = new Map();
  if (!ids.length) throw new Error('Nothing found for ' + id);
  for (const f of ids) {
    if (used[f]) throw new Error(`${name[f]} is in both ${used[f]} and ${id}`);
    used[f] = id;
    const map = [];
    for (const l of fs.readFileSync(path.join(dir, f + '.obj'), 'utf8').split('\n'))
      if (l.startsWith('v ')) {
        const [, x, y, z] = l.split(/\s+/).map(Number),
          k = `${f},${x},${y},${z}`;
        let n = seen.get(k);
        if (n === undefined) {
          n = V.length / 3;
          seen.set(k, n);
          V.push(x, z, -y);
        }
        map.push(n);
      } else if (l.startsWith('f ')) {
        const p = l
          .trim()
          .split(/\s+/)
          .slice(1)
          .map((s) => map[parseInt(s) - 1]);
        for (let i = 2; i < p.length; i++)
          if (p[0] !== p[i - 1] && p[i] !== p[i - 1] && p[0] !== p[i]) I.push(p[0], p[i - 1], p[i]);
      }
  }
  const target = Math.min(I.length, want * 3),
    P = new Float32Array(V);
  let [S] = M.simplify(new Uint32Array(I), P, 3, target, 0.05, ['Prune']);
  if (S.length > target * 1.15) [S] = M.simplifySloppy(S, P, 3, null, target, 0.05);
  const re = new Map(),
    T = [];
  for (const i of S) {
    let n = re.get(i);
    if (n === undefined) {
      n = re.size;
      re.set(i, n);
      for (let c = 0; c < 3; c++) {
        const q = Math.round(((P[i * 3 + c] - lo[c]) / span) * 65535);
        if (q < 0 || q > 65535) throw new Error('Outside the box: ' + id);
        pos.push(q);
      }
    }
    T.push(n);
  }
  if (re.size > 65535) throw new Error('Too many points in ' + id);
  idx.push(...T);
  out.push({ id, system, pieces: ids.length, v: [vAt, re.size], i: [iAt, T.length] });
  vAt += re.size;
  iAt += T.length;
  console.log(
    id.padEnd(16),
    String(ids.length).padStart(4),
    'pieces',
    String(I.length / 3).padStart(7),
    '->',
    T.length / 3,
  );
}
const root = new URL('../model/', import.meta.url);
fs.mkdirSync(root, { recursive: true });
fs.writeFileSync(
  new URL('body.bin', root),
  Buffer.concat([Buffer.from(new Uint16Array(pos).buffer), Buffer.from(new Uint16Array(idx).buffer)]),
);
fs.writeFileSync(new URL('body.json', root), JSON.stringify({ lo, span, points: vAt, corners: iAt, parts: out }));
console.log('total', iAt / 3, 'triangles', (((pos.length + idx.length) * 2) / 1e6).toFixed(1), 'MB');
if (process.argv[4])
  console.log(
    Object.keys(name)
      .filter((f) => !used[f])
      .map((f) => name[f])
      .sort((a, b) => a.localeCompare(b))
      .join('|'),
  );
