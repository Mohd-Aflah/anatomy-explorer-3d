// 3D Anatomy Explorer. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { FACTS, SYSTEMS } from './facts.js';
import { unpack, deal } from './body.js';
const $ = (id) => document.getElementById(id),
  view = $('view'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  parts = new Map(),
  on = new Set(SYSTEMS.map((s) => s[0]));
let chosen = null,
  quiz = null,
  fly = null,
  asked = false;
const button = (text, act, main) => {
    const b = document.createElement('button');
    b.textContent = text;
    b.onclick = act;
    if (main) b.className = 'main';
    return b;
  },
  say = (name, text, ...acts) => {
    $('name').textContent = name;
    $('text').textContent = text;
    $('acts').replaceChildren(...acts);
  };
try {
  const gl = new THREE.WebGLRenderer({ canvas: view, antialias: true, alpha: true }),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(30, 1, 20, 12000),
    ctl = new OrbitControls(cam, view);
  gl.setPixelRatio(Math.min(2, devicePixelRatio));
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 0.95;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f9bd0, 1.7));
  const key = new THREE.DirectionalLight(0xfff1dd, 2.6),
    rim = new THREE.DirectionalLight(0xa9c0ff, 1.5);
  scene.add(key, rim, key.target, rim.target);
  const [info, bin] = await Promise.all(
      ['body.json', 'body.bin'].map(async (f) => {
        const r = await fetch(new URL('../model/' + f, import.meta.url));
        if (!r.ok) throw new Error('Could not load ' + f);
        return f.endsWith('json') ? r.json() : r.arrayBuffer();
      }),
    ),
    group = new THREE.Group();
  scene.add(group);
  for (const p of unpack(info, bin)) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p.position, 3));
    g.setIndex(new THREE.BufferAttribute(p.index, 1));
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    const skin = p.id === 'skin',
      m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          color: FACTS[p.id][1],
          roughness: p.system === 'bones' ? 0.75 : 0.42,
          side: skin ? THREE.FrontSide : THREE.DoubleSide,
        }),
      );
    m.name = p.id;
    m.userData.system = p.system;
    group.add(m);
    parts.set(p.id, m);
    const o = document.createElement('option');
    o.value = FACTS[p.id][0];
    $('names').append(o);
  }
  const look = () => {
    for (const m of parts.values()) {
      const { system } = m.userData,
        me = m.name === chosen,
        ghost = m.name === 'skin' && !me ? (chosen ? 0.05 : 0.13) : chosen && !me ? 0.07 : 1,
        a = m.material;
      m.visible = me || on.has(system);
      a.opacity = ghost;
      const t = ghost < 1;
      if (a.transparent !== t) {
        a.transparent = t;
        a.needsUpdate = true;
      }
      a.depthWrite = !t;
      m.renderOrder = me ? 0 : m.name === 'skin' ? 3 : t ? 2 : 1;
      a.emissive.set(me ? FACTS[m.name][1] : '#000000');
      a.emissiveIntensity = me ? 0.18 : 0;
    }
    draw();
  };
  const wide = () => innerWidth > 860,
    frame = (box, from, scale = 1) => {
      const c = box.getCenter(new THREE.Vector3()),
        s = box.getSize(new THREE.Vector3()),
        t = Math.tan((cam.fov * Math.PI) / 360),
        d = Math.max(s.y / 2 / t, (Math.hypot(s.x, s.z) / 2 / t / cam.aspect) * (wide() ? 1.7 : 1)) * scale + s.z / 2,
        dir = from ?? cam.position.clone().sub(ctl.target).normalize(),
        to = { p: c.clone().addScaledVector(dir, Math.max(d, 260)), t: c };
      if (still) {
        cam.position.copy(to.p);
        ctl.target.copy(to.t);
        fly = null;
      } else fly = { from: { p: cam.position.clone(), t: ctl.target.clone() }, to, start: performance.now() };
      draw();
    };
  const whole = new THREE.Box3().setFromObject(parts.get('skin')),
    home = (z) => frame(whole, new THREE.Vector3(z * 0.18, 0.04, z).normalize(), 1.04);
  const clear = () => {
      chosen = null;
      look();
      say('The human body', 'Drag to turn it. Press any part to see what it does.');
    },
    choose = (id, far) => {
      chosen = id;
      const [n, , t] = FACTS[id],
        m = parts.get(id);
      look();
      if (far) frame(m.geometry.boundingBox, null, 2.2);
      say(
        n,
        t,
        button('Closer', () => frame(m.geometry.boundingBox, null, 1.35)),
        button('Show everything', () => {
          clear();
          home(cam.position.z < ctl.target.z ? -1 : 1);
        }),
      );
    };
  const next = () => {
      if (!quiz.left.length) {
        const { right, total } = quiz;
        stopQuiz();
        say('Quiz finished', `You found ${right} of ${total} on the first try.`, button('Play again', startQuiz, true));
        return;
      }
      chosen = null;
      look();
      quiz.now = quiz.left.pop();
      quiz.missed = false;
      ask('');
    },
    ask = (t) =>
      say(
        `Find: ${FACTS[quiz.now][0].toLowerCase()}`,
        t || `Question ${quiz.total - quiz.left.length} of ${quiz.total}. Hide systems on the left to see deeper.`,
        button('Show me', () => {
          quiz.missed = true;
          answer(quiz.now);
        }),
        button('Stop', () => {
          stopQuiz();
          clear();
        }),
      ),
    stopQuiz = () => {
      quiz = null;
      $('quiz').disabled = false;
    },
    startQuiz = () => {
      const ids = deal([...parts.values()].filter((m) => m.visible && m.name !== 'skin').map((m) => m.name)).slice(
        0,
        10,
      );
      if (ids.length < 3)
        return say('Nothing to ask about', 'Show at least one system with a few parts, then start the quiz.');
      quiz = { left: ids, total: ids.length, right: 0 };
      $('quiz').disabled = true;
      next();
    };
  const answer = (id) => {
    if (id !== quiz.now) {
      quiz.missed = true;
      return ask(`That is the ${FACTS[id][0].toLowerCase()}. Try again.`);
    }
    const good = !quiz.missed;
    if (good) quiz.right++;
    chosen = id;
    look();
    frame(parts.get(id).geometry.boundingBox, null, 2.6);
    quiz.now = null;
    say(
      good ? 'Yes, that is it' : FACTS[id][0],
      FACTS[id][2],
      button(
        quiz.left.length ? 'Next' : 'See your score',
        () => {
          home(1);
          next();
        },
        true,
      ),
    );
  };
  for (const [id, label] of SYSTEMS) {
    const l = document.createElement('label'),
      c = document.createElement('input');
    c.type = 'checkbox';
    c.checked = true;
    c.onchange = () => {
      on[c.checked ? 'add' : 'delete'](id);
      if (chosen && !quiz && parts.get(chosen).userData.system === id && !c.checked) return clear();
      look();
    };
    l.append(c, label);
    $('systems').append(l);
  }
  $('find').onchange = (e) => {
    const v = e.target.value.trim().toLowerCase();
    if (!v || quiz) return;
    const id =
      Object.keys(FACTS).find((k) => FACTS[k][0].toLowerCase() === v) ??
      Object.keys(FACTS).find((k) => FACTS[k][0].toLowerCase().includes(v)) ??
      Object.keys(FACTS).find((k) => FACTS[k][2].toLowerCase().includes(v));
    if (id) choose(id, true);
    else {
      clear();
      say(
        'Not in this model',
        `Nothing here matches "${e.target.value}". The spinal cord, thyroid, lung tissue, nerves and most muscles are missing from it.`,
      );
    }
  };
  $('front').onclick = () => home(1);
  $('back').onclick = () => home(-1);
  $('quiz').onclick = startQuiz;
  let down = null;
  const ray = new THREE.Raycaster();
  view.addEventListener('pointerdown', (e) => {
    down = [e.clientX, e.clientY];
    fly = null;
  });
  view.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = view.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      cam,
    );
    const only = [...parts.values()].filter((m) => m.visible),
      inside = only.filter((m) => m.name !== 'skin'),
      hit = ray.intersectObjects(inside, false)[0] ?? (quiz ? null : ray.intersectObjects(only, false)[0]);
    if (quiz) {
      if (hit && quiz.now) answer(hit.object.name);
    } else if (hit) choose(hit.object.name);
    else clear();
  });
  view.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key],
      v = cam.position.clone().sub(ctl.target),
      s = new THREE.Spherical().setFromVector3(v);
    if (k) {
      s.theta += k[0];
      s.phi = Math.min(3, Math.max(0.14, s.phi + k[1]));
    } else if (e.key === '+' || e.key === '=') s.radius *= 0.85;
    else if (e.key === '-') s.radius /= 0.85;
    else return;
    e.preventDefault();
    fly = null;
    cam.position.setFromSpherical(s).add(ctl.target);
    draw();
  });
  ctl.enableDamping = !still;
  ctl.minDistance = 120;
  ctl.maxDistance = 7000;
  ctl.addEventListener('change', () => draw());
  function draw() {
    if (!asked) {
      asked = true;
      requestAnimationFrame(paint);
    }
  }
  function paint(now) {
    asked = false;
    if (fly) {
      const k = Math.min(1, (now - fly.start) / 900),
        e = 1 - (1 - k) ** 3;
      cam.position.lerpVectors(fly.from.p, fly.to.p, e);
      ctl.target.lerpVectors(fly.from.t, fly.to.t, e);
      if (k === 1) fly = null;
      else draw();
    }
    ctl.update();
    key.position.copy(cam.position).add(new THREE.Vector3(500, 900, 0));
    key.target.position.copy(ctl.target);
    rim.position
      .copy(ctl.target)
      .sub(cam.position)
      .add(ctl.target)
      .add(new THREE.Vector3(-700, 700, 0));
    rim.target.position.copy(ctl.target);
    gl.render(scene, cam);
  }
  const size = () => {
    const w = view.clientWidth,
      h = view.clientHeight;
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    draw();
  };
  new ResizeObserver(size).observe(view);
  size();
  cam.position.set(400, 900, 5200);
  ctl.target.set(0, 800, 100);
  home(1);
  clear();
  document.body.dataset.ready = 'yes';
} catch (e) {
  console.error(e);
  say(
    'The body could not be shown',
    /WebGL/i.test(e.message)
      ? 'Your browser has 3D graphics turned off. Turn on hardware acceleration, or try another browser.'
      : 'Reload the page. If you opened the file directly, start a local web server first.',
  );
}
