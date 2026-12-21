// Preview of three ways to hang the work in the dark, with the real torch. Not part of the site.
import * as THREE from 'three';
import { PROJECTS, clamp } from './core.js';
import { LIT, VS, PICTURE_FS, SURFACE_FS, torchUniforms, makeTorch, makeBeam, holdTorch, createPost } from './torch.js';

const ease = t => t * t * (3 - 2 * t), ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.autoClear = false;
renderer.setClearColor('#030304');
const cam = new THREE.PerspectiveCamera(50, 1, .05, 120);
const U = torchUniforms(), torch = makeTorch(renderer), tl = new THREE.TextureLoader();
let scene, beam, post, frames = [], path = () => {}, W = 1, H = 1;

const PLAQUE_FS = `${LIT}
uniform sampler2D uMap; varying vec2 vUv; varying vec3 vW, vN;
void main(){ vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(t.rgb * (.04 + torchLight(vW, vN) * 1.3), t.a); }`;
function surface(col, grain = .12) { return new THREE.ShaderMaterial({ uniforms: { ...U, uCol: { value: new THREE.Color(col) }, uFade: { value: 1 }, uGrain: { value: grain }, uGloss: { value: 0 } }, vertexShader: VS, fragmentShader: SURFACE_FS }); }
function plaque(p) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 220; const g = c.getContext('2d');
  g.fillStyle = '#ece9e2'; g.font = '600 92px "Geist", system-ui'; g.fillText(p.name, 0, 96);
  g.fillStyle = '#a9a6a0'; g.font = '500 44px "Geist Mono", monospace'; g.fillText(p.kind.toUpperCase(), 0, 176);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(1.6, .39), new THREE.ShaderMaterial({ uniforms: { ...U, uMap: { value: t } }, vertexShader: VS, fragmentShader: PLAQUE_FS, transparent: true }));
}
// a framed picture: the photo, a deep black frame around it, a small plaque under it
function frame(p, h = 2.4) {
  const w = h * .8, grp = new THREE.Group();
  const UU = { ...U, uMap: { value: tl.load(`img/${p.imgs[0]}.webp`, t => { const a = t.image.width / t.image.height, pa = .8; UU.uCover.value.set(pa > a ? 1 : pa / a, pa > a ? a / pa : 1); }) }, uCover: { value: new THREE.Vector2(1, 1) }, uSpot: { value: 0 }, uFade: { value: 1 }, uHover: { value: 0 } };
  UU.uMap.value.colorSpace = THREE.SRGBColorSpace; UU.uMap.value.anisotropy = 8;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: UU, vertexShader: VS, fragmentShader: PICTURE_FS }));
  const box = new THREE.Mesh(new THREE.BoxGeometry(w + .18, h + .18, .08), surface('#1d1d20', .05)); box.position.z = -.045;
  const pl = plaque(p); pl.position.set(-w / 2 + .8, -h / 2 - .45, 0);
  grp.add(box, pic, pl); grp.userData = { p, U: UU, pic, bob: 0, home: null, homeQ: null };
  frames.push(grp); return grp;
}
function box(w, h, d, col, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), surface(col)); m.position.set(x, y, z); scene.add(m); return m; }
function plane(w, h, col, pos, rot) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), surface(col)); m.position.copy(pos); m.rotation.set(...rot); scene.add(m); return m; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const LAYOUTS = {
  // A: a run of small dark rooms; each project is on the far wall, the door to the next room beside it
  rooms() {
    const L = 10, Wd = 7, Ht = 4.4, n = PROJECTS.length;
    PROJECTS.forEach((p, i) => {
      const z0 = -i * L;
      plane(Wd, L, '#5b5b60', V(0, -1.9, z0 - L / 2), [-Math.PI / 2, 0, 0]);
      plane(Wd, L, '#3a3a3e', V(0, Ht - 1.9, z0 - L / 2), [Math.PI / 2, 0, 0]);
      plane(L, Ht, '#6e6e74', V(-Wd / 2, Ht / 2 - 1.9, z0 - L / 2), [0, Math.PI / 2, 0]);
      plane(L, Ht, '#6e6e74', V(Wd / 2, Ht / 2 - 1.9, z0 - L / 2), [0, -Math.PI / 2, 0]);
      // far wall: solid on the left (with the picture), a doorway on the right
      plane(4.6, Ht, '#6e6e74', V(-Wd / 2 + 2.3, Ht / 2 - 1.9, z0 - L), [0, 0, 0]);
      plane(2.4, Ht - 2.8, '#6e6e74', V(Wd / 2 - 1.2, Ht - 1.9 - (Ht - 2.8) / 2, z0 - L), [0, 0, 0]);
      const f = frame(p, 2.5); f.position.set(-1.1, .25, z0 - L + .06); scene.add(f);
    });
    path = (t, c) => { // walk room to room, drifting toward the door near each far wall
      const f = t * (n - .15), i = Math.floor(f), k = f - i, z = -i * L - 1.5 - k * (L - .5);
      const door = ease(clamp((k - .55) / .4)); c.position.set(door * 2.3 * (i < n - 1 ? 1 : 0), .3, z); return V(c.position.x - .4 * (1 - door), .25, z - 6);
    };
  },
  // B: big frames floating in a line in deep darkness, each turned a little toward you
  line() {
    PROJECTS.forEach((p, i) => { const f = frame(p, 2.8); f.position.set(i % 2 ? 1.9 : -1.9, .2, -6 - i * 8); f.rotation.y = i % 2 ? -.32 : .32; scene.add(f); });
    plane(60, 80, '#2e2e33', V(0, -2.4, -30), [-Math.PI / 2, 0, 0]);
    path = (t, c) => { const z = 2 - t * (PROJECTS.length * 8 + 2); c.position.set(0, .3, z); return V(0, .1, z - 8); };
  },
  // C: screens on plinths, scattered in a ring around you on a dark floor
  plinths() {
    plane(60, 60, '#4a4a50', V(0, -1.9, 0), [-Math.PI / 2, 0, 0]);
    const A = [-70, -25, 20, 65].map(d => THREE.MathUtils.degToRad(d)), R = 6.2;
    PROJECTS.forEach((p, i) => {
      const a = A[i], x = Math.sin(a) * R, z = -Math.cos(a) * R;
      const pl = box(1.4, 1.2, 1.4, '#77777d', x, -1.3, z); pl.rotation.y = -a;
      const f = frame(p, 1.9); f.position.set(x, .32, z); f.rotation.set(0, -a, 0); f.rotateX(-.16); scene.add(f);
    });
    path = (t, c) => { const a = THREE.MathUtils.lerp(A[0], A[3], t); c.position.set(0, .5, 1.2); return V(Math.sin(a) * 6, .1, 1.2 - Math.cos(a) * 6); };
  },
};

let mode = new URLSearchParams(location.search).get('l') || 'rooms', focus = null;
function build(m) {
  mode = m; frames = []; focus = null; scene = new THREE.Scene(); scene.fog = new THREE.Fog('#030304', 8, 34);
  LAYOUTS[m](); beam = makeBeam(scene); post = createPost(renderer, scene, cam, torch); post.size(W, H, Math.min(devicePixelRatio, 2));
  frames.forEach(f => { f.userData.home = f.position.clone(); f.userData.homeQ = f.quaternion.clone(); });
  document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === m)));
  scrollTo(0, 0);
}
document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => build(b.dataset.l));

const pointer = new THREE.Vector2(0, -.05), ptr = pointer.clone(), ray = new THREE.Raycaster(), look = new THREE.Vector3(), tmp = new THREE.Vector3();
addEventListener('pointermove', e => pointer.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1));
addEventListener('pointerdown', e => pointer.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1));
function size() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 66 : 50; cam.updateProjectionMatrix(); post && post.size(W, H, Math.min(devicePixelRatio, 2)); }
size(); addEventListener('resize', size);
let hovered = null;
canvas.addEventListener('click', () => { focus = focus ? null : hovered; });
addEventListener('keydown', e => { if (e.key === 'Escape') focus = null; });

let t = 0, last = performance.now(), sp = 0;
build(mode);
(function frameLoop(now) {
  requestAnimationFrame(frameLoop);
  const dt = Math.min(.1, (now - last) / 1000); last = now; t += dt;
  ptr.lerp(pointer, 1 - Math.pow(.88, dt * 60));
  const target = clamp(scrollY / (document.documentElement.scrollHeight - innerHeight)); sp += (target - sp) * (1 - Math.pow(.92, dt * 60));
  look.copy(path(sp, cam));
  cam.lookAt(look); cam.rotateY(-ptr.x * .32); cam.rotateX(ptr.y * .14); cam.updateMatrixWorld();
  // the torch: from the right hand, toward the pointer
  ray.setFromCamera(pointer, cam);
  const from = U.uTorchPos.value.set(.42, -.36, -.1).applyMatrix4(cam.matrixWorld);
  const hit = ray.intersectObjects(scene.children, true).find(h => h.object.type === 'Mesh' && h.object.geometry.type !== 'ConeGeometry');
  const to = hit ? hit.point.clone() : ray.ray.at(12, tmp.clone());
  U.uTorchDir.value.copy(to).sub(from).normalize();
  beam.update(from, to, 1, t, cam.position);
  hovered = focus ? null : (ray.intersectObjects(frames.map(f => f.userData.pic))[0]?.object.parent || null);
  canvas.style.cursor = hovered ? 'pointer' : 'default';
  frames.forEach(f => {
    const u = f.userData; u.bob += ((hovered === f ? 1 : 0) - u.bob) * .15; u.U.uHover.value = u.bob;
    const fk = focus === f ? 1 : 0; u.fk = (u.fk || 0) + (fk - (u.fk || 0)) * .08;
    tmp.set(0, .05, -4.2).applyMatrix4(cam.matrixWorld);
    f.position.lerpVectors(u.home, tmp, ease3(u.fk)); f.quaternion.slerpQuaternions(u.homeQ, cam.quaternion, ease3(u.fk));
    f.position.y += Math.abs(Math.sin(t * 5.2)) * .12 * u.bob;
    u.U.uSpot.value = u.fk;
  });
  U.uCam.value.copy(cam.position); if (hit) U.uHit.value.copy(hit.point);
  holdTorch(torch, W, H, ptr, 1, dt); post.render(t);
})(last);
