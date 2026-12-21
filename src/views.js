// The Work world: a globe of pictures that bursts into an Unseen-style two-column gallery.
import * as THREE from 'three';
import { $, $$, PROJECTS, NICHES, reduce, pointer, blip, whoosh, cursorTag, growInto } from './core.js';

const FOG = new THREE.Color('#eef0f6');
const IDQ = new THREE.Quaternion();

/* ---- the gallery cards: every photo, each with its own caption ---- */
const CAPS = {
  'northward-hoodie': 'Drop page, Streetwear', 'northward-street': 'Lookbook and night shoot',
  'halcyon-bottle': 'Product page, Skincare', 'halcyon-hands': 'Routine builder',
  'ember-coffee': 'Café website, Menu', 'ember-interior': 'Table booking', 'ember-cup': 'Mornings, Story', 'ember-toast': 'Menu with photo bullets', 'ember-room': 'Visit and hours',
  'fade-chair': 'Barber website, Booking', 'fade-tools': 'Services and prices', 'fade-razor': 'The chair, Story', 'fade-brush': 'Hot towel shave', 'fade-floor': 'Live slots',
};
const EXTRA = { ember: ['ember-cup', 'ember-toast', 'ember-room'], fade: ['fade-razor', 'fade-brush', 'fade-floor'] };
// interleave projects so neighbours differ
const CARDS = (() => {
  const lists = PROJECTS.map(p => [...p.imgs, ...(EXTRA[p.id] || [])].map(img => ({ ...p, img, cap: CAPS[img] || p.kind })));
  const out = []; for (let i = 0; lists.some(l => l[i]); i++) lists.forEach(l => l[i] && out.push(l[i]));
  return out;
})();

const tileVS = `
uniform float uHover; uniform vec2 uMouse;
varying vec2 vUv; varying float vB;
void main(){ vUv = uv; vec3 p = position; float d = distance(uv, uMouse);
  float b = smoothstep(0.6, 0.0, d) * uHover; p.z += b * 0.22; vB = b;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const tileFS = `
uniform sampler2D uMap; uniform float uHover; uniform vec2 uMouse; uniform float uTime; uniform vec2 uCover; uniform vec2 uOff; uniform float uDim; uniform float uFade; uniform vec3 uFog;
varying vec2 vUv; varying float vB;
void main(){
  vec2 uv = (vUv - 0.5) * uCover + 0.5 + uOff;
  float dist = distance(vUv, uMouse);
  uv += normalize(vUv - uMouse + 1e-4) * sin(dist * 30.0 - uTime * 5.0) * 0.012 / (dist + 0.1) * uHover;
  uv = (uv - 0.5) * (1.0 - 0.05 * uHover) + 0.5;
  float s = 0.01 * uHover;
  vec3 c = vec3(texture2D(uMap, uv + vec2(s,0.)).r, texture2D(uMap, uv).g, texture2D(uMap, uv - vec2(s,0.)).b);
  c = mix(c, uFog, uDim * 0.85);
  gl_FragColor = vec4(c + vB * 0.06, uFade);
  #include <colorspace_fragment>
}`;

/* Unseen card: the sheet curls backwards over a roller near the top of the screen,
   sags a little at the bottom, and wobbles with scroll speed. */
const cardVS = `
uniform float uHalfH; uniform float uVel; uniform float uTime; uniform float uCurl; uniform float uHover; uniform vec2 uMouse;
varying vec2 vUv; varying float vShade; varying float vEdge;
void main(){
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  float ny = w.y / uHalfH;                       // -1 bottom .. 1 top of the screen
  // top roller: everything above y0 wraps around a cylinder and falls away from the camera
  float y0 = uHalfH * 0.42, r = uHalfH * 0.34;
  if (w.y > y0) { float s = (w.y - y0) * uCurl; float a = s / r; w.y = y0 + r * sin(min(a, 3.1)); w.z -= r * (1.0 - cos(min(a, 3.1))); }
  // a softer roller at the bottom
  float y1 = -uHalfH * 0.78, r1 = uHalfH * 0.6;
  if (w.y < y1) { float s = (y1 - w.y) * uCurl; float a = s / r1; w.y = y1 - r1 * sin(a); w.z -= r1 * (1.0 - cos(a)); }
  // scroll speed: the sheet bows and the edges ripple like paper
  w.z += sin(uv.x * 3.14159) * uVel * 0.9;
  w.y += sin(uv.x * 3.14159) * uVel * 0.35;
  w.z += sin(uv.x * 18.0 + uTime * 3.0 + w.y) * abs(uVel) * 0.06;
  // hover: the picture lifts slightly under the cursor
  w.z += smoothstep(0.5, 0.0, distance(uv, uMouse)) * uHover * 0.12;
  vShade = clamp(-w.z * 0.35, 0.0, 0.6);
  vEdge = abs(uVel);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const cardFS = `
uniform sampler2D uMap; uniform float uImg; uniform float uHover; uniform float uFade; uniform float uCap; uniform float uVel; uniform vec3 uFog;
varying vec2 vUv; varying float vShade; varying float vEdge;
void main(){
  vec2 uv = vUv;
  bool img = uv.y > 1.0 - uImg;            // the picture sits on top of the caption strip
  if (img) { float c = 1.0 - uImg * 0.5; uv = (uv - vec2(0.5, c)) * (1.0 - 0.06 * uHover) + vec2(0.5, c); }
  float s = min(0.006, vEdge * 0.012) + 0.003 * uHover;
  vec3 col = vec3(texture2D(uMap, uv + vec2(s, 0.)).r, texture2D(uMap, uv).g, texture2D(uMap, uv - vec2(s, 0.)).b);
  float a = uFade * (img ? 1.0 : uCap);
  col = mix(col, uFog, vShade);
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

function cardTexture(item, ready) {
  const W = 1200, IH = 620, CH = 150, c = document.createElement('canvas'); c.width = W; c.height = IH + CH;
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const im = new Image();
  im.onload = async () => {
    try { await document.fonts.load('600 34px "Geist"'); } catch (e) {}
    const a = im.width / im.height, pa = W / IH; let sw = im.width, sh = im.height;
    if (a > pa) sw = im.height * pa; else sh = im.width / pa;
    g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, W, IH);
    g.fillStyle = '#f7f7f9'; g.fillRect(0, IH, W, CH);
    g.fillStyle = '#0e0f14'; g.textBaseline = 'alphabetic';
    g.font = '600 34px "Geist", system-ui'; g.fillText(item.name, 12, IH + 52);
    g.font = '400 34px "Geist", system-ui'; g.fillText(item.cap, 12, IH + 96);
    g.font = '400 36px "Geist", system-ui'; g.textAlign = 'right'; g.fillText('↘', W - 10, IH + 96); g.textAlign = 'left';
    g.fillRect(0, IH + CH - 10, W, 3);
    tex.needsUpdate = true; ready && ready();
  };
  im.src = `img/${item.img}.webp`;
  return { tex, imgFrac: IH / (IH + CH), aspect: W / (IH + CH) };
}

export function createWork(root, { held = false } = {}) {
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); root.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setClearColor(FOG, 1); // opaque, so the laptop can show this canvas as its screen
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  const scene = new THREE.Scene();
  const loader = new THREE.TextureLoader(), cache = {};
  const tex = f => { if (!cache[f]) { const t = loader.load(`img/${f}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache[f] = t; } return cache[f]; };
  const ITEMS = PROJECTS.flatMap(p => p.imgs.map(img => ({ ...p, img })));

  /* ---- globe ---- */
  const ball = new THREE.Group(); scene.add(ball);
  const tiles = [], N = 96, R = 4.3;
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const item = ITEMS[i % ITEMS.length], crop = 0.55 + (i % 5) * 0.08, off = [((i * 37) % 10 - 5) * .02, ((i * 53) % 10 - 5) * .02];
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex(item.img) }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(.5, .5) }, uTime: { value: 0 }, uCover: { value: new THREE.Vector2(1, 1) }, uOff: { value: new THREE.Vector2(...off) }, uDim: { value: 0 }, uFade: { value: 1 }, uFog: { value: FOG } },
      vertexShader: tileVS, fragmentShader: tileFS, transparent: true,
    });
    const fit = () => { const im = mat.uniforms.uMap.value.image; if (!im || !im.width) return setTimeout(fit, 120); const a = im.width / im.height, pa = .92 / 1.18; mat.uniforms.uCover.value.set((pa > a ? 1 : pa / a) * crop, (pa > a ? a / pa : 1) * crop); };
    fit();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.92, 1.18, 12, 12), mat);
    m.position.set(Math.cos(th) * r * R, y * R, Math.sin(th) * r * R); m.lookAt(m.position.clone().multiplyScalar(2));
    m.userData = { item, hover: 0, home: m.position.clone(), q: m.quaternion.clone(), out: m.position.clone().normalize().multiplyScalar(4 + (i % 7)) };
    ball.add(m); tiles.push(m);
  }

  /* ---- gallery cards, each born from one tile of the globe ---- */
  const cards = CARDS.map((item, i) => {
    const t = cardTexture(item), from = tiles[(i * 7) % N];
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: t.tex }, uImg: { value: t.imgFrac }, uHalfH: { value: 1 }, uVel: { value: 0 }, uTime: { value: 0 }, uCurl: { value: 0 }, uHover: { value: 0 }, uMouse: { value: new THREE.Vector2(.5, .5) }, uFade: { value: 0 }, uCap: { value: 0 }, uFog: { value: FOG } },
      vertexShader: cardVS, fragmentShader: cardFS, transparent: true, side: THREE.DoubleSide, depthWrite: false,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(t.aspect, 1, 40, 40), mat);
    m.userData = { item, from, aspect: t.aspect, hover: 0, show: 1, showT: 1, slot: i, x: 0, y: 0, s: 1 };
    m.visible = false; scene.add(m);
    from.userData.isCard = true;
    return m;
  });

  /* ---- state ---- */
  const st = { rx: .25, ry: 0, vx: 0, vy: .003, burst: 0, b: 0, S: 0, Sd: 0, vel: 0 };
  let layout = { top: 0, pitch: 0, cw: 0, height: 0 }, filter = 'All';
  const mouse = new THREE.Vector2(9, 9); let inside = false, drag = null, moved = 0, hovered = null, hit = null;
  const ray = new THREE.Raycaster(), tmp = new THREE.Vector3();
  const tag = document.createElement('div'); tag.className = 'tagFloat'; tag.innerHTML = '<b></b><small></small>'; document.body.appendChild(tag);
  const D = () => innerWidth < 700 ? 19 : 13.6; // camera distance once burst

  function computeLayout() {
    const vw = innerWidth, one = vw < 700, cols = one ? 1 : 2;
    const cw = one ? vw - 32 : Math.min(vw * .39, 720), gap = one ? 0 : vw * .028;
    const ch = cw / (1200 / 770), pitch = ch + (one ? 22 : vw * .016);
    const vis = cards.filter(c => c.userData.showT > .5);
    vis.forEach((c, i) => c.userData.slot = i);
    const rows = Math.ceil(vis.length / cols), top = one ? 150 : Math.max(200, innerHeight * .29);
    layout = { cols, cw, ch, gap, pitch, top, rows, height: top + rows * pitch + 80 };
    root.dispatchEvent(new CustomEvent('layout', { detail: layout }));
  }
  function size() {
    renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
    camera.fov = innerWidth < 700 ? 62 : 50; camera.updateProjectionMatrix(); computeLayout();
  }
  addEventListener('resize', size); size();

  root.addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); inside = true;
    if (drag && st.b < .2) { const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); drag = [e.clientX, e.clientY]; st.vy = dx * .0016; st.vx = dy * .0016; } });
  root.addEventListener('pointerleave', () => { inside = false; mouse.set(9, 9); });
  root.addEventListener('pointerdown', e => { if (held || e.target.closest('.galHead')) return; drag = [e.clientX, e.clientY]; moved = 0; });
  addEventListener('pointerup', () => { drag = null; });
  root.addEventListener('click', () => {
    if (held || !hovered || moved > 6) return;
    const it = hovered.userData.item, box = new THREE.Box3().setFromObject(hovered), c = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { tmp.set(x, y, z).project(camera); c.push([(tmp.x + 1) / 2 * innerWidth, (1 - tmp.y) / 2 * innerHeight]); }
    const xs = c.map(v => v[0]), ys = c.map(v => v[1]);
    let r = { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    if (hovered.userData.card) r.height *= hovered.material.uniforms.uImg.value; // grow from the picture, not the caption
    growInto(`img/${it.img}.webp`, r, `project.html?p=${it.id}`);
  });

  function setFilter(n) {
    filter = n; cards.forEach(c => c.userData.showT = n === 'All' || c.userData.item.kind === n ? 1 : 0);
    tiles.forEach(t => t.userData.dimT = n === 'All' || t.userData.item.kind === n ? 0 : 1);
    computeLayout(); whoosh(.35);
  }

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, clock.getDelta()), t = clock.elapsedTime, m = reduce ? 0 : 1, F = x => 1 - Math.pow(1 - x, dt * 60);
    if (!drag) { st.vy += ((held ? 0 : .0025 * m) - st.vy) * .02; st.vx *= .95; }
    if (!held) { st.ry += st.vy; st.rx = Math.max(-1.2, Math.min(1.2, st.rx + st.vx)); }
    // while the intro is on top the globe must be whole at once, never caught halfway through a burst
    st.b += (st.burst - st.b) * (reduce || held ? 1 : F(.09));
    if (held) st.Sd = st.S;
    const b = st.b, e = b * b * (3 - 2 * b);
    // smooth gallery scroll, and how fast it is moving
    const prev = st.Sd; st.Sd += (st.S - st.Sd) * (reduce ? 1 : F(.11)); st.vel += (((st.Sd - prev) / (dt * 60 || 1) / 60) - st.vel) * F(.2);
    const vel = Math.max(-1.2, Math.min(1.2, st.vel)) * m;

    const dist = 12.6 + (D() - 12.6) * e;
    camera.position.set(0, 0, innerWidth < 700 ? 19 : dist);
    if (inside && !held && b < .5) { camera.position.x += mouse.x * .5 * (1 - b * 2); camera.position.y += mouse.y * .35 * (1 - b * 2); }
    camera.lookAt(0, 0, 0);
    ball.rotation.set(st.rx * (1 - e), st.ry * (1 - e), 0);

    // pixels to world units on the z=0 plane
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z, k = halfH * 2 / innerHeight;
    const L = layout;

    // globe tiles: the non-card tiles fly outward and vanish; card tiles hand over to their card
    tiles.forEach((tl, i) => {
      const u = tl.userData, U = tl.material.uniforms;
      u.hover += ((tl === hovered ? 1 : 0) - u.hover) * .12; u.dim = (u.dim || 0) + ((u.dimT || 0) - (u.dim || 0)) * .08;
      U.uHover.value = u.hover; U.uTime.value = t;
      const fly = Math.max(0, Math.min(1, (e - .08) / .7));
      tl.position.copy(u.home).multiplyScalar(1 + u.hover * .22 * (1 - b)).lerp(u.out, u.isCard ? 0 : fly);
      tl.quaternion.copy(u.q);
      const sc = 1 + u.hover * .9 * (1 - b); tl.scale.set(sc, sc, 1);
      U.uFade.value = u.isCard ? (b < .04 ? 1 : 0) : 1 - Math.max(0, Math.min(1, (e - .1) / .65));
      tl.visible = U.uFade.value > .01;
      tl.getWorldPosition(tmp); U.uDim.value = Math.max(u.dim, Math.max(0, Math.min(.9, -tmp.z / 4.3 * .9)) * (1 - u.hover));
    });

    // cards: start where their tile sits on the globe, land in the two-column gallery
    cards.forEach(c => {
      const u = c.userData, U = c.material.uniforms;
      u.show += (u.showT - u.show) * .1;
      const col = u.slot % L.cols, row = Math.floor(u.slot / L.cols);
      const gx = L.cols === 1 ? 0 : (col === 0 ? -1 : 1) * (L.cw + L.gap) / 2;
      const gy = innerHeight / 2 - (L.top + row * L.pitch + L.ch / 2 - st.Sd);
      u.x += (gx - u.x) * F(.12); u.y += (gy - u.y) * F(.12);
      const target = tmp.set(u.x * k, u.y * k, 0);
      u.from.getWorldPosition(c.position);
      const cardH = L.ch * k, w = cardH * u.aspect;
      const lag = Math.max(0, Math.min(1, (e - .15 - (u.slot % 6) * .03) / .7)), le = lag * lag * (3 - 2 * lag);
      c.position.lerp(target, le);
      c.quaternion.copy(u.from.getWorldQuaternion(new THREE.Quaternion())).slerp(IDQ, le);
      const fromW = .92 / w, fromH = 1.18 / cardH, sh = .8 + .2 * u.show;
      c.scale.set(cardH * (fromW + (1 - fromW) * le) * sh, cardH * (fromH + (1 - fromH) * le) * sh, 1);
      c.visible = b > .03 && u.show > .02;
      u.hover += ((c === hovered ? 1 : 0) - u.hover) * .12;
      U.uHalfH.value = halfH; U.uVel.value = vel; U.uTime.value = t; U.uCurl.value = le; U.uHover.value = u.hover;
      U.uFade.value = Math.min(1, b * 8) * u.show; U.uCap.value = Math.max(0, (le - .7) / .3);
      c.userData.card = true;
    });

    ray.setFromCamera(mouse, camera);
    const targets = b > .6 ? cards.filter(c => c.visible && c.userData.show > .5) : tiles.filter(x => x.visible);
    hit = inside && !drag && !held ? ray.intersectObjects(targets)[0] : null;
    const now = hit && (b > .6 || (hit.object.userData.dim || 0) < .5) ? hit.object : null;
    if (now !== hovered) {
      hovered = now;
      if (hovered && b < .6) { const it = hovered.userData.item; blip(720 + Math.random() * 160, .04, 'triangle', .03); tag.querySelector('b').textContent = '↗ ' + it.name; tag.querySelector('small').textContent = it.kind + ' · Concept'; tag.classList.add('on'); cursorTag('Open'); }
      else if (hovered) { blip(680, .03, 'triangle', .02); tag.classList.remove('on'); cursorTag('Open'); }
      else { tag.classList.remove('on'); cursorTag(null); }
    }
    if (hovered && b < .6) { tag.style.left = pointer.x + 18 + 'px'; tag.style.top = pointer.y - 60 + 'px'; }
    if (hovered && hit.uv) (hovered.material.uniforms.uMouse.value).lerp(hit.uv, .25);
    renderer.render(scene, camera);
  }
  frame();
  return {
    setBurst(p) { st.burst = p; root.classList.toggle('isGallery', p > .6); },
    setScroll(px) { st.S = Math.max(0, px); },
    get layout() { return layout; },
    setFilter, get filter() { return filter; },
    hold(h) { held = h; if (h) { tag.classList.remove('on'); cursorTag(null); } }, root,
  };
}

/* ---- gallery header, as on Unseen: a title and filter pills with counts ---- */
export function mountWorkUI(work) {
  const ui = document.createElement('div'); ui.className = 'galHead';
  const count = n => n === 'All' ? CARDS.length : CARDS.filter(c => c.kind === n).length;
  ui.innerHTML = `<h2 class="galTitle">Selected Projects</h2>
  <div class="galFilters" role="group" aria-label="Filter projects">${NICHES.map(n => `<button aria-pressed="${n === 'All'}" data-n="${n}">${n}<sup>${count(n)}</sup></button>`).join('')}</div>
  <p class="globeHint">Drag the globe · Scroll to open it</p>`;
  work.root.appendChild(ui);
  $$('.galFilters button', ui).forEach(b => b.onclick = () => { $$('.galFilters button', ui).forEach(x => x.setAttribute('aria-pressed', x === b)); work.setFilter(b.dataset.n); blip(620); });
  return ui;
}

/* ---- page wiring: from `start` (px), burst over one screen, then scroll the gallery; then the layer scrolls away ---- */
export function driveGallery(work, { start = () => 0, burstLen = () => innerHeight, dwell = () => 0, space }) {
  const fit = () => { space.style.height = Math.max(0, work.layout.height - innerHeight) + innerHeight * .2 + 'px'; };
  work.root.addEventListener('layout', fit); fit();
  const upd = () => {
    // a calm stretch first: the globe holds together for a while before it starts to come apart
    const s0 = start(), dw = dwell(), bl = burstLen(), y = scrollY - s0 - dw;
    work.setBurst(Math.max(0, Math.min(1, y / bl)));
    const g = y - bl, room = Math.max(0, work.layout.height - innerHeight);
    work.setScroll(Math.min(room, Math.max(0, g)));
    const past = Math.max(0, g - room - innerHeight * .2);
    work.root.style.transform = past ? `translate3d(0,${-past}px,0)` : '';
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  return upd;
}
