// The last stretch of the home page, in one fixed canvas: the old café site you pull into shape,
// a quiet stretch for the founder, and the close, where a page assembles itself from its layers.
// Nothing scrolls over anything: scroll only moves the camera and the copy windows.
import * as THREE from 'three';
import { reduce, clamp } from './core.js';

const ease = t => t * t * (3 - 2 * t);
const ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const INK = '#0e0f14', BLUE = '#2b36ff', PAPER = '#eef0f6';
const SANS = '"Geist", system-ui, sans-serif', MONO = '"Geist Mono", ui-monospace, monospace';

// the route, as fractions of the world track. Shared with the page so copy and the map line up.
export const LEG = { pull: [0, .34], founder: [.34, .74], close: [.74, 1] };
export const TRACK_VH = 8.4;                        // viewport-heights of scroll the world owns

/* ---------- drawing helpers: every layer is a transparent canvas the size of the page ---------- */
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
function cover(g, img, x, y, w, h, r = 0) {
  if (!img) return;
  const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s;
  g.save(); if (r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); }
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); g.restore();
}
function text(g, s, x, y, size, weight = 600, color = INK, track = -.035, align = 'left', font = SANS) {
  g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if ('letterSpacing' in g) g.letterSpacing = `${track * size}px`;
  g.fillText(s, x, y);
}
function pill(g, x, y, w, h, fill, label, color, size, stroke) {
  g.beginPath(); g.roundRect(x, y, w, h, h / 2);
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = size * .09; g.stroke(); } else { g.fillStyle = fill; g.fill(); }
  text(g, label, x + w / 2, y + h / 2 + size * .36, size, 560, color, 0, 'center');
}
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function labelTex(name, note) {
  const c = document.createElement('canvas'); c.width = 1000; c.height = 120; const g = c.getContext('2d');
  g.fillStyle = BLUE; g.fillRect(0, 34, 14, 14);
  text(g, name.toUpperCase(), 34, 50, 34, 500, INK, .06, 'left', MONO);
  text(g, note, 34, 100, 32, 400, 'rgba(14,15,20,.66)', 0, 'left', MONO);
  return tex(c);
}

/* ---------- a "site": a stack of layers that lie flat as one page and can come apart along z ---------- */
function makeStack(layers, W, H, worldW, labels = true) {
  const worldH = worldW * H / W, group = new THREE.Group(), items = [];
  layers.forEach((L, i) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; L.draw(c.getContext('2d'), W, H);
    // the bottom layer is a solid page: it writes depth, so screens further down the route can't show through it
    const mat = new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: i === 0, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), mat); mesh.renderOrder = i;
    let lab = null;
    if (labels) {
      lab = new THREE.Mesh(new THREE.PlaneGeometry(worldW * .5, worldW * .06), new THREE.MeshBasicMaterial({ map: labelTex(L.name, L.note), transparent: true, depthWrite: false, opacity: 0, toneMapped: false }));
      lab.renderOrder = 50; group.add(lab);
    }
    group.add(mesh); items.push({ mesh, lab, mat });
  });
  group.userData = { items, worldW, worldH, apart: 0 };
  return group;
}
function layoutStack(st, gap) {
  const { items, worldW, worldH, apart } = st.userData, n = items.length;
  items.forEach(({ mesh, lab }, i) => {
    const z = (i - (n - 1)) * gap * apart;          // the top layer stays put; the rest fall back behind it
    mesh.position.set(0, 0, z);
    if (lab) { lab.position.set(-worldW / 2 + worldW * (.25 + i * .13), worldH / 2 + worldW * (.042 + (i % 2) * .05), z); lab.material.opacity = clamp((apart - .35) / .35) * lab.userData.fade; }
  });
}

/* ---------- the pages that live in the world ---------- */
function closeLayers(W, H) {
  const u = W / 100, port = H > W;
  return [
    { name: 'Colour', note: 'yours, not a theme', draw(g) {
      g.fillStyle = '#f7f8fb'; g.fillRect(0, 0, W, H);
      g.fillStyle = BLUE; if (port) g.fillRect(0, H * .78, W, H * .22); else g.fillRect(W * .64, 0, W * .36, H); } },
    { name: 'Grid', note: 'measured, not guessed', draw(g) {
      g.strokeStyle = 'rgba(14,15,20,.07)'; g.lineWidth = 1; const n = 12, cw = W / n;
      for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, H); g.stroke(); } } },
    { name: 'Wordmark', note: 'Onyx®', draw(g) {
      if (port) text(g, 'ONYX®', W / 2, H * .935, 14 * u, 650, '#f7f8fb', -.03, 'center');
      else text(g, 'ONYX®', W * .82, H * .9, 6.2 * u, 650, '#f7f8fb', -.03, 'center'); } },
  ];
}

/* ---------- the pull: one framed screen with the old site over the new, and a wipe you drag ---------- */
const PULL_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const PULL_FS = `
uniform sampler2D uBad, uGood; uniform float uK, uOp; varying vec2 vUv;
void main(){
  float edge = 1. - uK;                                  // the handle runs right to left
  vec3 c = vUv.x > edge ? texture2D(uGood, vUv).rgb : texture2D(uBad, vUv).rgb;
  float line = smoothstep(.0035, 0., abs(vUv.x - edge)) * step(.001, uK) * step(uK, .999);
  c = mix(c, vec3(1.), line);
  gl_FragColor = vec4(c, uOp);
}`;

/* ---------- the world ---------- */
export async function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(PAPER, 1);
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(PAPER, 16, 40);
  const FOV = 34, D = 10, cam = new THREE.PerspectiveCamera(FOV, 1, .05, 200);
  await Promise.all([document.fonts.load(`600 80px ${SANS}`), document.fonts.load(`500 40px ${MONO}`)]).catch(() => {});
  const tl = new THREE.TextureLoader(), lt = s => { const t = tl.load(s); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  let badT, goodT, pullPort;
  const pullTex = port => { if (pullPort === port) return; pullPort = port; badT = lt(`img/ember-before${port ? '-m' : ''}.webp`); goodT = lt(`img/ember-after${port ? '-m' : ''}.webp`); };

  const PULL_Z = -10, CLOSE_Z = PULL_Z - 30;
  let close, pull, W = 0, H = 0, stops = [];
  const pullU = { uBad: { value: null }, uGood: { value: null }, uK: { value: 0 }, uOp: { value: 1 } };

  function build() {
    [close, pull].forEach(g => g && scene.remove(g));
    W = innerWidth; H = innerHeight; const a = W / H, port = a < 1;
    renderer.setSize(W, H, false); cam.aspect = a; cam.updateProjectionMatrix();
    const viewH = 2 * D * Math.tan(THREE.MathUtils.degToRad(FOV / 2)), viewW = viewH * a;
    const px = Math.min(2400, Math.round(W * Math.min(devicePixelRatio, 2))), py = Math.round(px / a);
    // the pull screen: the old and new café sites, same size, filling most of the view
    pullTex(port);
    pullU.uBad.value = badT; pullU.uGood.value = goodT;
    const pa = port ? 780 / 1688 : 1440 / 900, ph = port ? viewH * .56 : Math.min(viewH * .58, viewW * .6 / pa);
    pull = new THREE.Mesh(new THREE.PlaneGeometry(ph * pa, ph), new THREE.ShaderMaterial({ uniforms: pullU, vertexShader: PULL_VS, fragmentShader: PULL_FS, transparent: true }));
    pull.position.set(0, port ? -viewH * .09 : -viewH * .09, PULL_Z); scene.add(pull);
    close = makeStack(closeLayers(px, py), px, py, viewW); close.position.z = CLOSE_Z; scene.add(close);
    close.userData.items.forEach(it => it.lab && (it.lab.userData.fade = 1));
    // camera stops after the dive: [u, position, look-at]
    const V = (x, y, z) => new THREE.Vector3(x, y, z), L = LEG;
    stops = [];
    const pAt = V(0, 0, PULL_Z + D * (port ? 1 : .98));
    stops.push([0, pAt.clone().add(V(0, 0, 4)), V(0, pull.position.y, PULL_Z)], [L.pull[0] + .1, pAt, V(0, pull.position.y, PULL_Z)], [L.pull[1], pAt.clone().add(V(0, 0, -.3)), V(0, pull.position.y, PULL_Z)]);
    stops.push([L.founder[0] + .04, V(0, .9, PULL_Z - 4), V(0, .4, PULL_Z - 18)], [L.founder[1], V(0, .5, PULL_Z - 10), V(0, 0, PULL_Z - 26)]);
    stops.push([L.close[0] + .08, V(0, 0, CLOSE_Z + D), V(0, 0, CLOSE_Z)], [1, V(0, 0, CLOSE_Z + D), V(0, 0, CLOSE_Z)]);
  }
  build();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });

  let u = 0, target = 0, last = performance.now(), pointer = [0, 0], ptr = [0, 0], k = 0, kTarget = 0;
  addEventListener('pointermove', e => { pointer = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; });
  const pos = new THREE.Vector3(), look = new THREE.Vector3();
  function pose(u) {
    let i = 1; while (i < stops.length - 1 && stops[i][0] < u) i++;
    const [ua, pa, la] = stops[i - 1], [ub, pb, lb] = stops[i], t = ease3(seg(u, ua, ub));
    pos.lerpVectors(pa, pb, t); look.lerpVectors(la, lb, t);
    close.userData.apart = 1 - ease3(seg(u, LEG.close[0] + .01, LEG.close[0] + .085));
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    const lerp = reduce ? 1 : 1 - Math.pow(1 - .075, dt * 60);
    u += (target - u) * lerp;
    k += (kTarget - k) * (reduce ? 1 : 1 - Math.pow(1 - .25, dt * 60)); pullU.uK.value = k;
    ptr[0] += (pointer[0] - ptr[0]) * lerp * .5; ptr[1] += (pointer[1] - ptr[1]) * lerp * .5;
    pose(u);
    layoutStack(close, 2.6);
    pullU.uOp.value = clamp((pos.z - PULL_Z - .4) / 1.8);
    const co = seg(u, LEG.close[0] - .01, LEG.close[0] + .03); close.userData.items.forEach(({ mat, lab }) => { mat.opacity = co; if (lab) lab.userData.fade = co; });
    const drift = reduce ? 0 : 1 - seg(u, LEG.close[0], LEG.close[0] + .08);
    cam.position.copy(pos); cam.position.x += ptr[0] * .3 * drift; cam.position.y -= ptr[1] * .2 * drift;
    cam.lookAt(look);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);

  return {
    set(p) { target = p; }, jump(p) { target = u = p; },
    pull(v) { kTarget = clamp(v); }, get pulled() { return kTarget; },
    // where the pull screen sits on screen, so the handle can be laid over it
    pullRect() {
      const g = pull.geometry.parameters, v = new THREE.Vector3(), r = { l: 1e9, r: -1e9, t: 1e9, b: -1e9 };
      for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        v.set(x * g.width / 2, y * g.height / 2, 0).applyMatrix4(pull.matrixWorld).project(cam);
        const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight;
        r.l = Math.min(r.l, sx); r.r = Math.max(r.r, sx); r.t = Math.min(r.t, sy); r.b = Math.max(r.b, sy);
      }
      return r;
    },
  };
}
