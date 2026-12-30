// 3D Anatomy Explorer: the page. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import { unpack } from './body.js';
import { FACTS, SYSTEMS } from './facts.js';
import { rows, sortRows, toCSV } from './parts.js';
import { PATHS } from './paths.js';
import { KINDS, makeQuiz, note, recall, weak } from './quiz.js';
import { readLink, search, shareLink } from './search.js';
import { BodyView } from './viewer.js';

const $ = (id) => document.getElementById(id),
  each = (selector, act) => document.querySelectorAll(selector).forEach(act),
  title = (id) => FACTS[id][0],
  systemName = (id) => SYSTEMS.find(([s]) => s === id)[1],
  MISSING = 'The spinal cord, thyroid, lung tissue, nerves and most muscles are missing from this model.',
  /** el('td', { className: 'num' }, 'text', node, ...) */
  el = (tag, set = {}, ...inside) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(set)) k.includes('-') ? e.setAttribute(k, v) : (e[k] = v);
    e.append(...inside.filter((x) => x !== null && x !== undefined));
    return e;
  },
  button = (text, onclick, set = {}) => el('button', { type: 'button', onclick, ...set }, text),
  tick = (text, onchange, set = {}) =>
    el('label', { className: 'tick' }, el('input', { type: 'checkbox', onchange, ...set }), text),
  tell = (id, text) => {
    $(id).textContent = text;
    $(id).hidden = !text;
  },
  save = (name, content) => {
    const picture = content.startsWith('data:'),
      href = picture ? content : URL.createObjectURL(new Blob([content], { type: 'text/csv' }));
    el('a', { href, download: name }).click();
    if (!picture) setTimeout(() => URL.revokeObjectURL(href), 10_000);
  },
  load = async (file) => {
    const r = await fetch(new URL('../model/' + file, import.meta.url)).catch(() => null);
    if (!r?.ok) throw new Error(`The file ${file} could not be loaded. Check your connection and reload the page.`);
    return file.endsWith('json') ? r.json() : r.arrayBuffer();
  },
  page = () => document.documentElement.dataset.view;

let view = null,
  info = null,
  sizes = null;

// Explore
const state = { systems: new Set(SYSTEMS.map(([s]) => s)), hidden: new Set(), chosen: null, alone: false, glass: 0.07 };
const slice = { axis: '', at: 0.5, flip: false };

function sizeText(id) {
  if (!sizes) return '';
  const { pair, size, volume } = sizes[id];
  return `In this model: ${size.map((v) => v.toFixed(1)).join(' × ')} cm (width, height, depth)${volume === null ? '' : `, ${volume.toFixed(1)} ml`}${pair ? ', left side only' : ''}.`;
}
function explore() {
  const id = state.chosen;
  view?.show(state, id && $('named').checked ? title(id) : null);
  $('name').textContent = id ? title(id) : 'The human body';
  $('text').textContent = id ? FACTS[id][2] : 'Press any part to see what it does.';
  $('size').textContent = id ? `${systemName(info.parts.find((p) => p.id === id).system)}. ${sizeText(id)}` : '';
  $('acts').hidden = !id && !state.hidden.size;
  for (const b of ['closer', 'alone', 'hide', 'share']) $(b).hidden = !id;
  $('alone').setAttribute('aria-pressed', String(state.alone));
  $('glassy').textContent =
    state.glass === 0 ? 'not shown' : state.glass === 1 ? 'solid' : `${Math.round(state.glass * 100)}% solid`;
  $('gone').hidden = !state.hidden.size;
  $('gone').replaceChildren(
    el('span', { className: 'quiet small' }, 'Hidden. Press to show again:'),
    ...[...state.hidden].map((h) =>
      button(title(h), () => {
        state.hidden.delete(h);
        explore();
      }),
    ),
  );
}
function choose(id, go = false) {
  state.chosen = id;
  if (!id) state.alone = false;
  else state.hidden.delete(id);
  $('done').textContent = '';
  explore();
  if (!id || !go) return;
  view?.visit(id);
  $('stage').scrollIntoView({ block: 'nearest' }); // on a phone the view can be above the search
}
function found() {
  const list = search(FACTS, $('find').value),
    asked = $('find').value.trim() !== '';
  $('found').hidden = !asked;
  $('found').replaceChildren(
    ...(list.length
      ? list.slice(0, 6).map((id) =>
          button(title(id), () => {
            $('find').value = '';
            found();
            choose(id, true);
          }),
        )
      : [el('p', { className: 'small' }, `Nothing here matches "${$('find').value.trim()}". ${MISSING}`)]),
  );
  return list;
}
$('find').oninput = found;
$('find').onkeydown = (e) => {
  if (e.key !== 'Enter') return;
  const [first] = found();
  if (!first) return;
  $('find').value = '';
  found();
  choose(first, true);
};
$('systems').append(
  ...SYSTEMS.map(([s, name]) =>
    tick(
      name,
      (e) => {
        state.systems[e.target.checked ? 'add' : 'delete'](s);
        explore();
      },
      { checked: true },
    ),
  ),
);
$('closer').onclick = () => view?.visit(state.chosen, 1.35);
$('alone').onclick = () => {
  state.alone = !state.alone;
  explore();
};
$('hide').onclick = () => {
  state.hidden.add(state.chosen);
  choose(null);
};
$('all').onclick = () => {
  state.hidden.clear();
  state.systems = new Set(SYSTEMS.map(([s]) => s));
  each('#systems input', (c) => (c.checked = true));
  choose(null);
  view?.look('front');
};
$('share').onclick = async () => {
  const link = shareLink(location.href, state.chosen);
  try {
    await navigator.clipboard.writeText(link);
    $('done').textContent = `Copied: ${link}`;
  } catch {
    $('done').textContent = `Copy this link: ${link}`;
  }
};
$('glass').oninput = () => {
  state.glass = Number($('glass').value) / 100;
  explore();
};
$('named').onchange = explore;
each('[data-side]', (b) => (b.onclick = () => view?.look(b.dataset.side, state.chosen)));
$('near').onclick = () => view?.zoom(0.8);
$('far').onclick = () => view?.zoom(1.25);
$('save').onclick = () =>
  view &&
  save(
    `${state.chosen ?? 'body'}.png`,
    view.picture(['Body: BodyParts3D, © DBCLS, CC BY 4.0, changed', '© Mohammed Aflah, support@aflah.xyz']),
  );

const HALVES = {
  depth: ['Behind the cut', 'In front of the cut'],
  side: ['Right of the cut', 'Left of the cut'],
  height: ['Below the cut', 'Above the cut'],
};
function cutOpen() {
  slice.at = Number($('at').value) / 100;
  slice.flip = $('flip').checked;
  each('[data-axis]', (b) => b.setAttribute('aria-pressed', String(b.dataset.axis === slice.axis)));
  $('cutting').hidden = !slice.axis;
  if (slice.axis) $('where').textContent = `Shown: ${HALVES[slice.axis][Number(slice.flip)].toLowerCase()}`;
  view?.slice(page() === 'explore' && slice.axis ? slice : null);
}
each('[data-axis]', (b) => {
  b.onclick = () => {
    slice.axis = b.dataset.axis;
    cutOpen();
  };
});
$('at').oninput = $('flip').onchange = cutOpen;

// Parts
let sorted = { key: 'name', down: false };
const HEADS = [
  ['name', 'Part'],
  ['system', 'System'],
  ['width', 'Width, cm', 1],
  ['height', 'Height, cm', 1],
  ['depth', 'Depth, cm', 1],
  ['volume', 'Volume, ml', 1],
];
const listed = () => {
  const q = $('filter').value.trim().toLowerCase(),
    s = $('system').value;
  return sortRows(
    rows(FACTS, SYSTEMS, info, sizes).filter((r) => (!q || r.name.toLowerCase().includes(q)) && (!s || r.system === s)),
    sorted.key,
    sorted.down,
  );
};
function showParts() {
  if (!info || !sizes) return;
  const list = listed();
  $('count').textContent = `${list.length} of ${info.parts.length} parts`;
  $('csv').disabled = !list.length;
  $('rows').replaceChildren(
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        ...HEADS.map(([key, text, digits]) => {
          const on = sorted.key === key;
          return el(
            'th',
            {
              scope: 'col',
              className: digits ? 'num' : '',
              'aria-sort': on ? (sorted.down ? 'descending' : 'ascending') : 'none',
            },
            button(
              text + (on ? (sorted.down ? ' ↓' : ' ↑') : ''),
              () => {
                sorted = { key, down: on ? !sorted.down : Boolean(digits) };
                showParts();
                $('rows').querySelector('[aria-sort]:not([aria-sort="none"]) button').focus();
              },
              { className: 'plain' },
            ),
          );
        }),
        el('th', { scope: 'col' }, 'Open'),
      ),
    ),
    el(
      'tbody',
      {},
      ...list.map((r) =>
        el(
          'tr',
          {},
          el('th', { scope: 'row' }, r.name, r.pair ? el('small', {}, 'left side') : null),
          el('td', {}, r.system),
          ...[r.width, r.height, r.depth].map((v) => el('td', { className: 'num' }, v.toFixed(1))),
          r.volume === null
            ? el('td', { className: 'num', 'aria-label': 'Not given' }, '–')
            : el('td', { className: 'num' }, r.volume.toFixed(1)),
          el(
            'td',
            {},
            button(
              'Show in 3D',
              () => {
                location.hash = 'explore';
                choose(r.id, true);
              },
              { className: 'plain', 'aria-label': `Show ${r.name.toLowerCase()} in 3D` },
            ),
          ),
        ),
      ),
      ...(list.length
        ? []
        : [el('tr', {}, el('td', { colSpan: 7 }, 'No part matches. Clear the search or choose another system.'))]),
    ),
  );
}
$('system').append(el('option', { value: '' }, 'All systems'), ...SYSTEMS.map(([, name]) => el('option', {}, name)));
$('filter').oninput = $('system').onchange = showParts;
$('csv').onclick = () => save('body-parts.csv', toCSV(listed()));

// Paths
let way = PATHS[0],
  step = 0;
function walk(go = true) {
  const [id, text] = way.steps[step];
  each('#ways button', (b) => b.setAttribute('aria-pressed', String(b.textContent === way.name)));
  $('way').textContent = way.name;
  $('gist').textContent = way.about;
  $('step').textContent = `Step ${step + 1} of ${way.steps.length}`;
  $('stop').textContent = title(id);
  $('story').textContent = text;
  $('earlier').disabled = step === 0;
  $('later').textContent = step === way.steps.length - 1 ? 'Start again' : 'Next';
  $('steps').replaceChildren(
    ...way.steps.map(([part], i) =>
      el(
        'li',
        {},
        button(
          title(part),
          () => {
            step = i;
            walk();
          },
          i === step ? { 'aria-current': 'step' } : {},
        ),
      ),
    ),
  );
  if (page() !== 'paths') return;
  view?.show(
    {
      systems: new Set(SYSTEMS.map(([s]) => s)),
      hidden: new Set(),
      chosen: id,
      glass: 0.05,
      along: new Set(way.steps.map(([p]) => p)),
    },
    title(id),
  );
  if (go) view?.visit(id, 2.6);
}
$('ways').append(
  ...PATHS.map((p) =>
    button(
      p.name,
      () => {
        way = p;
        step = 0;
        view?.look('front');
        walk();
      },
      { 'aria-pressed': 'false' },
    ),
  ),
);
$('earlier').onclick = () => {
  step--;
  walk();
};
$('later').onclick = () => {
  step = (step + 1) % way.steps.length;
  walk();
};
$('open').onclick = () => {
  const [id] = way.steps[step];
  location.hash = 'explore';
  choose(id, true);
};

// Quiz
const KEY = 'anatomy-quiz',
  known = new Set(Object.keys(FACTS).filter((id) => id !== 'skin'));
let kept = { record: {}, rounds: [] },
  quiz = null;
try {
  kept = recall(localStorage.getItem(KEY), known);
} catch {
  // the browser keeps nothing for this page
}
function keepResults() {
  try {
    localStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // the results last until the page is closed
  }
}
$('kinds').append(...KINDS.map(([k, name]) => tick(name, null, { checked: true, value: k })));
$('topics').append(
  ...SYSTEMS.filter(([s]) => s !== 'skin').map(([s, name]) => tick(name, null, { checked: true, value: s })),
);
const ticked = (id) => [...$(id).querySelectorAll('input:checked')].map((c) => c.value);

$('setup').onsubmit = (e) => {
  e.preventDefault();
  if (!info) return tell('cannot', 'The parts are not loaded yet.');
  const all = info.parts.filter((p) => p.id !== 'skin').map(({ id, system }) => ({ id, system })),
    topics = ticked('topics'),
    kinds = ticked('kinds').filter((k) => view || k === 'system'),
    wrong = new Set(weak(kept.record)),
    parts = all.filter((p) => topics.includes(p.system) && (!$('weakly').checked || wrong.has(p.id)));
  if (!kinds.length)
    return tell(
      'cannot',
      view ? 'Choose at least one kind of question.' : 'Without the 3D view only "Choose the system" works.',
    );
  if (!parts.length)
    return tell(
      'cannot',
      $('weakly').checked ? 'There is no part you got wrong before in these systems.' : 'Choose at least one system.',
    );
  tell('cannot', '');
  const systems = SYSTEMS.map(([s]) => s).filter((s) => s !== 'skin');
  quiz = {
    list: makeQuiz({ parts, all, systems, kinds, count: Number($('many').value) }),
    n: 0,
    right: [],
    missed: [],
  };
  ask();
};
function ask() {
  Object.assign(quiz, { tried: false, over: false, hidden: new Set(), seen: null, peel: false });
  view?.look('front');
  showQuiz();
  $('question').focus();
}
const now = () => quiz.list[quiz.n];
/** Ends a question. Only the first try counts. */
function settle(right, given = null) {
  const { id } = now();
  quiz.over = true;
  quiz.given = given;
  quiz.good = right;
  (right ? quiz.right : quiz.missed).push(id);
  kept = { ...kept, record: note(kept.record, id, right) };
  if (quiz.n === quiz.list.length - 1)
    kept.rounds = [{ right: quiz.right.length, total: quiz.list.length, time: Date.now() }, ...kept.rounds].slice(
      0,
      10,
    );
  keepResults();
  showQuiz();
  view?.visit(id, 2.6);
}
function press(id) {
  if (!quiz || quiz.over || now()?.kind !== 'find' || !id || id === 'skin') return;
  if (quiz.peel) quiz.hidden.add(id);
  else if (id === now().id) return settle(!quiz.tried);
  else {
    quiz.tried = true;
    quiz.seen = id;
    quiz.hidden.add(id);
  }
  showQuiz();
}
const TASKS = {
  find: (id) => `Find: ${title(id).toLowerCase()}`,
  name: () => 'What is the marked part?',
  system: (id) => `Which system does this part belong to: ${title(id).toLowerCase()}?`,
};

function showQuiz() {
  const running = quiz && quiz.n < quiz.list.length;
  $('setup').hidden = Boolean(quiz);
  $('round').hidden = !quiz;
  showRecord();
  const plain = { systems: new Set(SYSTEMS.map(([s]) => s)), hidden: new Set(), chosen: null, glass: 0.07 };
  if (!running) {
    if (page() === 'quiz') view?.show(plain);
    if (quiz) finish();
    return;
  }
  const q = now(),
    { over } = quiz;
  $('nth').textContent = `Question ${quiz.n + 1} of ${quiz.list.length}, ${quiz.right.length} right so far`;
  $('question').textContent = TASKS[q.kind](q.id);
  $('hint').textContent =
    q.kind !== 'find' || over
      ? ''
      : quiz.peel
        ? 'Press parts to hide them and look deeper. Then switch this off and press the answer.'
        : quiz.seen
          ? `That is: ${title(quiz.seen).toLowerCase()}. It is hidden now, so you can look behind it. Try again.`
          : 'Press it in the 3D view. Some parts lie deep inside.';
  const text = (o) => (q.kind === 'system' ? systemName(o) : title(o));
  $('options').replaceChildren(
    ...(q.options ?? []).map((o) =>
      button(
        text(o) + (over && o === q.answer ? ': right answer' : over && o === quiz.given ? ': your answer' : ''),
        () => settle(o === q.answer, o),
        {
          disabled: over,
          className: over && o === q.answer ? 'right' : over && o === quiz.given ? 'wrong' : '',
        },
      ),
    ),
  );
  $('verdict').hidden = !over;
  if (over) {
    $('verdict').className = `note ${quiz.good ? 'good' : 'bad'}`;
    $('verdict').replaceChildren(
      el('strong', {}, quiz.good ? 'Right. ' : q.kind === 'find' ? 'Not on the first try. ' : 'Wrong. '),
      `${title(q.id)}: ${FACTS[q.id][2]}`,
      ...(q.kind === 'system' ? [` In this model it belongs to: ${systemName(q.answer).toLowerCase()}.`] : []),
    );
  }
  const stop = button('Stop', () => {
    quiz = null;
    showQuiz();
    view?.look('front');
  });
  $('moves').replaceChildren(
    ...(over
      ? [
          button(
            quiz.n === quiz.list.length - 1 ? 'See the result' : 'Next question',
            () => {
              quiz.n++;
              if (quiz.n < quiz.list.length) ask();
              else {
                showQuiz();
                view?.look('front');
              }
            },
            { className: 'main' },
          ),
        ]
      : q.kind === 'find'
        ? [
            button(
              'Look deeper',
              () => {
                quiz.peel = !quiz.peel;
                showQuiz();
              },
              { 'aria-pressed': String(quiz.peel) },
            ),
            ...(quiz.hidden.size
              ? [
                  button('Show all again', () => {
                    quiz.hidden.clear();
                    showQuiz();
                  }),
                ]
              : []),
            button('Show the answer', () => settle(false)),
          ]
        : []),
    stop,
  );
  if (page() !== 'quiz') return;
  const mark = over || q.kind !== 'find';
  view?.show({ ...plain, hidden: quiz.hidden, chosen: mark ? q.id : null }, over ? title(q.id) : null);
  if (mark && !over) view?.visit(q.id, 3);
}
function finish() {
  const { right, missed, list } = quiz;
  $('nth').textContent = 'Round finished';
  $('question').textContent = `${right.length} of ${list.length} right on the first try`;
  $('hint').textContent = missed.length ? 'Look at these parts again:' : 'No mistakes.';
  $('options').replaceChildren();
  $('verdict').hidden = true;
  $('moves').replaceChildren(
    ...missed.map(openButton),
    button(
      'New round',
      () => {
        quiz = null;
        showQuiz();
      },
      { className: 'main' },
    ),
  );
}
const openButton = (id) =>
  button(title(id), () => {
    location.hash = 'explore';
    choose(id, true);
  });
function showRecord() {
  const list = weak(kept.record),
    answers = Object.values(kept.record).reduce((s, [r, w]) => [s[0] + r, s[1] + w], [0, 0]),
    total = answers[0] + answers[1];
  $('record').replaceChildren(
    el('h2', {}, 'Your results'),
    ...(total
      ? [
          el(
            'p',
            {},
            `Right on the first try: ${answers[0]} of ${total} answers. Parts asked so far: ${Object.keys(kept.record).length}.`,
          ),
          ...(kept.rounds.length
            ? [
                el(
                  'table',
                  {},
                  el(
                    'thead',
                    {},
                    el(
                      'tr',
                      {},
                      el('th', { scope: 'col' }, 'Last rounds'),
                      el('th', { scope: 'col', className: 'num' }, 'Right'),
                    ),
                  ),
                  el(
                    'tbody',
                    {},
                    ...kept.rounds
                      .slice(0, 5)
                      .map((r) =>
                        el(
                          'tr',
                          {},
                          el(
                            'td',
                            {},
                            new Date(r.time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
                          ),
                          el('td', { className: 'num' }, `${r.right} of ${r.total}`),
                        ),
                      ),
                  ),
                ),
              ]
            : []),
          ...(list.length
            ? [el('h3', {}, 'Weak parts'), el('div', { className: 'row' }, ...list.slice(0, 8).map(openButton))]
            : [el('p', { className: 'quiet' }, 'No weak parts so far.')]),
          el(
            'div',
            {},
            button('Delete my results', () => {
              kept = { record: {}, rounds: [] };
              keepResults();
              showRecord();
            }),
          ),
        ]
      : [
          el(
            'p',
            { className: 'quiet' },
            'Nothing yet. After your first round, your results and weak parts stand here.',
          ),
        ]),
  );
}
$('question').tabIndex = -1;

// The one 3D view moves to the page that is open
function enter() {
  const slot = document.querySelector(`[data-slot="${page()}"]`);
  if (!slot) return;
  if (!slot.contains($('stage'))) slot.append($('stage'));
  cutOpen();
  if (page() === 'explore') explore();
  if (page() === 'paths') walk();
  if (page() === 'quiz') {
    if (!quiz) view?.look('front');
    showQuiz();
  }
}
addEventListener('hashchange', enter);

showRecord();
walk(false);
try {
  [info, sizes] = await Promise.all([load('body.json'), load('sizes.json')]);
  explore();
  showParts();
  const asked = readLink(location.href, FACTS);
  if (location.search) history.replaceState(null, '', location.pathname + location.hash);
  const bin = await load('body.bin'),
    parts = unpack(info, bin);
  try {
    view = new BodyView($('stage'), {
      onPress: (id) => (page() === 'quiz' ? press(id) : page() === 'explore' ? choose(id) : null),
    });
  } catch {
    throw new Error(
      'The 3D view needs WebGL, which is turned off or missing in this browser. Turn on hardware acceleration or try another browser. The texts, the table of parts and one kind of quiz question still work.',
    );
  }
  view.load(parts, FACTS);
  view.look('front');
  enter();
  if (asked) choose(asked, true);
  tell('wait', '');
} catch (e) {
  tell('wait', e.message);
  enter();
}
document.body.dataset.ready = 'yes';
