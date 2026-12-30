// The body in 3D. Copyright (c) 2026 Mohammed Aflah. MIT Licence.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { cut, stays, strength } from './appearance.js';

const still = matchMedia('(prefers-reduced-motion: reduce)'),
  VIEWS = {
    front: [0.18, 0.04, 1],
    back: [-0.18, 0.04, -1],
    left: [1, 0.04, 0],
    right: [-1, 0.04, 0],
    above: [0, 1, 0.02],
  };
export class BodyView {
  parts = new Map();
  #asked = false;
  #fly = null;
  #colours;
  #cut = null;
  #tag = null;
  #last = null;
  /** Throws when the browser has no WebGL. `box` holds the canvas and the name of the chosen part. */
  constructor(box, { onPress } = {}) {
    this.box = box;
    this.canvas = box.querySelector('canvas');
    this.sign = box.querySelector('.sign');
    this.gl = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.gl.setPixelRatio(Math.min(2, devicePixelRatio));
    this.gl.toneMapping = THREE.ACESFilmicToneMapping;
    this.gl.toneMappingExposure = 0.95;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 20, 12000);
    this.camera.position.set(400, 900, 5200);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = !still.matches;
    this.controls.minDistance = 120;
    this.controls.maxDistance = 7000;
    this.controls.addEventListener('change', () => this.draw());
    this.key = new THREE.DirectionalLight(0xfff1dd, 2.6);
    this.rim = new THREE.DirectionalLight(0xa9c0ff, 1.5);
    this.scene.add(
      new THREE.HemisphereLight(0xffffff, 0x8f9bd0, 1.7),
      this.key,
      this.rim,
      this.key.target,
      this.rim.target,
    );
    let down = null;
    this.canvas.addEventListener('pointerdown', (e) => {
      down = [e.clientX, e.clientY];
      this.#fly = null;
    });
    this.canvas.addEventListener('pointerup', (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 7) onPress?.(this.#at(e));
      down = null;
    });
    this.canvas.addEventListener('keydown', (e) => this.#keys(e));
    new ResizeObserver(() => this.#fit()).observe(box);
    addEventListener('themechange', () => this.draw());
  }

  load(parts, facts) {
    this.#colours = facts;
    for (const p of parts) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(p.position, 3));
      g.setIndex(new THREE.BufferAttribute(p.index, 1));
      g.computeVertexNormals();
      g.computeBoundingBox();
      g.computeBoundingSphere();
      const m = new THREE.Mesh(
        g,
        new THREE.MeshStandardMaterial({
          color: facts[p.id][1],
          roughness: p.system === 'bones' ? 0.75 : 0.42,
          side: p.id === 'skin' ? THREE.FrontSide : THREE.DoubleSide,
        }),
      );
      m.name = p.id;
      m.userData.system = p.system;
      this.scene.add(m);
      this.parts.set(p.id, m);
    }
    this.whole = this.parts.get('skin').geometry.boundingBox;
    this.#fit();
  }

  /** Draws every part as src/appearance.js says. A name can stand beside the chosen part. */
  show(state, name = null) {
    this.state = state;
    for (const m of this.parts.values()) {
      const s = strength(m.name, m.userData.system, state),
        me = m.name === state.chosen,
        a = m.material,
        glassy = s < 1;
      m.visible = s > 0;
      a.opacity = s;
      if (a.transparent !== glassy) {
        a.transparent = glassy;
        a.needsUpdate = true;
      }
      a.depthWrite = !glassy;
      m.renderOrder = me ? 0 : m.name === 'skin' ? 3 : glassy ? 2 : 1;
      a.emissive.set(me ? this.#colours[m.name][1] : '#000000');
      a.emissiveIntensity = me ? 0.18 : 0;
    }
    this.#tag = name && state.chosen ? { text: name, box: this.parts.get(state.chosen).geometry.boundingBox } : null;
    this.sign.textContent = this.#tag?.text ?? '';
    this.draw();
  }

  /** where: { axis: 'side' | 'height' | 'depth', at: 0 to 1, flip }, or null for no cut. */
  slice(where) {
    const p = where && cut(where, this.whole.min.toArray(), this.whole.max.toArray());
    this.#cut = p;
    this.gl.clippingPlanes = p ? [new THREE.Plane(new THREE.Vector3(...p.normal), p.constant)] : [];
    this.draw();
  }

  /** Turns to a standard view: of the chosen part when there is one, or of the whole body. */
  look(side, id = null) {
    this.#frame(id ? this.parts.get(id).geometry.boundingBox : this.whole, VIEWS[side], id ? 1.9 : 1.04);
  }
  /** Goes to a part and keeps looking from the same side. */
  visit(id, room = 2.2) {
    this.#frame(this.parts.get(id).geometry.boundingBox, null, room);
  }
  zoom(by) {
    this.#fly = null;
    const v = this.camera.position.clone().sub(this.controls.target).multiplyScalar(by);
    this.camera.position.copy(this.controls.target).add(v.clampLength(120, 7000));
    this.draw();
  }
  /** Where the camera looks from, or will look from once it has arrived. */
  #direction() {
    const p = this.#fly?.to.p ?? this.camera.position,
      t = this.#fly?.to.t ?? this.controls.target;
    return p.clone().sub(t).normalize();
  }
  #frame(box, from, scale) {
    const c = box.getCenter(new THREE.Vector3()),
      s = box.getSize(new THREE.Vector3()),
      t = Math.tan((this.camera.fov * Math.PI) / 360),
      dir = from ? new THREE.Vector3(...from).normalize() : this.#direction(),
      flat = Math.abs(dir.y) > 0.9, // from above, the depth of the body is its height on the screen
      high = flat ? s.z : s.y,
      wide = flat ? s.x : Math.hypot(s.x * dir.z, s.z * dir.x),
      far = Math.max(high / 2 / t, wide / 2 / t / this.camera.aspect) * scale + (flat ? s.y : s.z) / 2,
      to = { p: c.clone().addScaledVector(dir, Math.max(far, 260)), t: c };
    this.#last = { box, from: dir.toArray(), scale };
    if (still.matches || !this.canvas.clientWidth) {
      this.camera.position.copy(to.p);
      this.controls.target.copy(to.t);
      this.#fly = null;
    } else
      this.#fly = {
        from: { p: this.camera.position.clone(), t: this.controls.target.clone() },
        to,
        start: performance.now(),
      };
    this.draw();
  }

  #at(e) {
    const r = this.canvas.getBoundingClientRect(),
      ray = new THREE.Raycaster();
    ray.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      this.camera,
    );
    const seen = [...this.parts.values()].filter((m) => m.visible),
      first = (list) =>
        ray.intersectObjects(list, false).find((h) => stays(this.#cut, h.point.toArray()))?.object.name ?? null;
    // the chosen part is seen through all others, and the skin is a veil: what lies behind it is meant first
    return (
      first(seen.filter((m) => m.name === this.state.chosen)) ??
      first(seen.filter((m) => m.name !== 'skin')) ??
      first(seen)
    );
  }
  #keys(e) {
    const turn = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key];
    if (turn) {
      const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
      s.theta += turn[0];
      s.phi = Math.min(3, Math.max(0.14, s.phi + turn[1]));
      this.#fly = null;
      this.camera.position.setFromSpherical(s).add(this.controls.target);
      this.draw();
    } else if (e.key === '+' || e.key === '=') this.zoom(0.85);
    else if (e.key === '-') this.zoom(1 / 0.85);
    else return;
    e.preventDefault();
  }

  #fit() {
    const w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    if (!w || !h) return; // not on the screen
    const before = this.camera.aspect;
    this.gl.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    // the frame got another shape, so what was framed last is framed again
    if (this.#last && Math.abs(before - this.camera.aspect) > 0.15) {
      const { box, from, scale } = this.#last;
      this.#frame(box, from, scale);
      this.#land();
    }
    if (this.parts.size) this.#render();
  }
  #land() {
    if (!this.#fly) return;
    this.camera.position.copy(this.#fly.to.p);
    this.controls.target.copy(this.#fly.to.t);
    this.#fly = null;
  }

  /** Draws once, soon. Nothing is drawn while the view is hidden or nothing changes. */
  draw() {
    if (this.#asked) return;
    this.#asked = true;
    requestAnimationFrame((now) => {
      this.#asked = false;
      if (!this.canvas.clientWidth) return this.#land();
      if (this.#fly) {
        const k = Math.min(1, Math.max(0, now - this.#fly.start) / 800),
          e = 1 - (1 - k) ** 3;
        this.camera.position.lerpVectors(this.#fly.from.p, this.#fly.to.p, e);
        this.controls.target.lerpVectors(this.#fly.from.t, this.#fly.to.t, e);
        if (k === 1) this.#fly = null;
        else this.draw();
      }
      this.controls.update();
      this.#render();
    });
  }
  #render() {
    const { position } = this.camera,
      { target } = this.controls;
    this.key.position.copy(position).add(new THREE.Vector3(500, 900, 0));
    this.key.target.position.copy(target);
    this.rim.position
      .copy(target)
      .multiplyScalar(2)
      .sub(position)
      .add(new THREE.Vector3(-700, 700, 0));
    this.rim.target.position.copy(target);
    this.gl.render(this.scene, this.camera);
    this.#place();
  }
  /** The name stands above its part and never leaves the frame. */
  #place() {
    this.sign.hidden = !this.#tag;
    if (!this.#tag) return;
    const { min, max } = this.#tag.box,
      w = this.canvas.clientWidth,
      h = this.canvas.clientHeight;
    let left = Infinity,
      right = -Infinity,
      top = Infinity;
    for (let i = 0; i < 8; i++) {
      const p = new THREE.Vector3(i & 1 ? min.x : max.x, i & 2 ? min.y : max.y, i & 4 ? min.z : max.z).project(
        this.camera,
      );
      left = Math.min(left, ((p.x + 1) / 2) * w);
      right = Math.max(right, ((p.x + 1) / 2) * w);
      top = Math.min(top, ((1 - p.y) / 2) * h);
    }
    const half = this.sign.offsetWidth / 2 + 8,
      tall = this.sign.offsetHeight + 8;
    this.at = [Math.min(w - half, Math.max(half, (left + right) / 2)), Math.min(h - 8, Math.max(tall, top - 6))];
    this.sign.style.transform = `translate(${this.at[0]}px, ${this.at[1]}px) translate(-50%, -100%)`;
  }

  /** A picture with the background, the name of the chosen part, and who made it. */
  picture(notes) {
    this.#render();
    const c = document.createElement('canvas'),
      x = c.getContext('2d'),
      from = this.canvas,
      s = from.width / (from.clientWidth || from.width),
      css = getComputedStyle(this.box),
      sign = getComputedStyle(this.sign);
    c.width = from.width;
    c.height = from.height;
    x.fillStyle = css.backgroundColor;
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(from, 0, 0);
    x.font = `${13 * s}px ${css.fontFamily}`;
    x.fillStyle = css.color;
    x.textAlign = 'right';
    notes.forEach((t, i) =>
      x.fillText(t, c.width - 14 * s, c.height - (14 + 19 * (notes.length - 1 - i)) * s, c.width - 28 * s),
    );
    if (this.#tag) {
      x.font = `600 ${15 * s}px ${css.fontFamily}`;
      const w = x.measureText(this.#tag.text).width + 20 * s,
        [px, py] = this.at.map((v) => v * s);
      x.fillStyle = sign.backgroundColor;
      x.fillRect(px - w / 2, py - 30 * s, w, 30 * s);
      x.fillStyle = sign.color;
      x.textAlign = 'center';
      x.fillText(this.#tag.text, px, py - 10 * s);
    }
    return c.toDataURL('image/png');
  }
}
