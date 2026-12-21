// The dark gallery: the work floats in a line in the dark, each frame turned a little toward you,
// alternating left and right over a polished floor. Scrolling walks you down the line. You hold a torch
// (lower right): where you point it, things light up. A project you point at bobs; click it and it comes
// to the centre under a spotlight; scrolling then takes you through its pictures while the spotlight fades.
import * as THREE from 'three';
import { PROJECTS, reduce, clamp } from './core.js';
import { LIT, VS, PICTURE_FS, SURFACE_FS, torchUniforms, makeTorch, makeBeam, holdTorch, createPost } from './torch.js';

const ease = t => t * t * (3 - 2 * t);
const ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const EXTRA = { ember: ['ember-cup', 'ember-toast', 'ember-room'], fade: ['fade-razor', 'fade-brush', 'fade-floor'] };
const GAP = 8, START = -6;
const PLAQUE_FS = `${LIT}
uniform sampler2D uMap; uniform float uFade; varying vec2 vUv; varying vec3 vW, vN;
void main(){ vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(t.rgb * (.03 + torchLight(vW, vN, 0., 0.) * 1.1), t.a * uFade); }`;

function plaqueTex(p) {
  const c = document.createElement('canvas'); c.width = 900; c.height = 220; const g = c.getContext('2d');
  g.fillStyle = '#ece9e2'; g.font = '600 92px "Geist", system-ui'; g.fillText(p.name, 0, 96);
  g.fillStyle = '#a9a6a0'; g.font = '500 44px "Geist Mono", monospace'; g.fillText(p.kind.toUpperCase(), 0, 176);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createDarkroom(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const PR = Math.min(devicePixelRatio, 1.75); renderer.setPixelRatio(PR);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, .05, 120);
  scene.background = new THREE.Color('#020203');
  const U = torchUniforms(), torch = makeTorch(renderer), beam = makeBeam(scene), post = createPost(renderer, scene, cam, torch);
  const tl = new THREE.TextureLoader();
  const surface = (col, grain, gloss = 0) => new THREE.ShaderMaterial({ uniforms: { ...U, uCol: { value: new THREE.Color(col) }, uFade: { value: 1 }, uGrain: { value: grain }, uGloss: { value: gloss } }, vertexShader: VS, fragmentShader: SURFACE_FS });

  // the floor: dark polished concrete, so the light pools and glints on it
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 120), surface('#3a3a3f', .35, 90)); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.4, -30); scene.add(floor);

  const cards = [], groups = [], mains = [];
  PROJECTS.forEach((p, gi) => {
    const side = gi % 2 ? 1 : -1, home = new THREE.Vector3(side * 1.9, .25, START - gi * GAP), rot = -side * .32;
    const grp = { p, cards: [], side, home };
    [...p.imgs, ...(EXTRA[p.id] || [])].slice(0, 5).forEach((img, j) => {
      const UU = { ...U, uMap: { value: null }, uCover: { value: new THREE.Vector2(1, 1) }, uSpot: { value: 0 }, uFade: { value: j ? 0 : 1 }, uHover: { value: 0 } };
      UU.uMap.value = tl.load(`img/${img}.webp`, t => { const a = t.image.width / t.image.height, pa = .8; UU.uCover.value.set(pa > a ? 1 : pa / a, pa > a ? a / pa : 1); });
      UU.uMap.value.colorSpace = THREE.SRGBColorSpace; UU.uMap.value.anisotropy = 8;
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(2.24, 2.8), new THREE.ShaderMaterial({ uniforms: UU, vertexShader: VS, fragmentShader: PICTURE_FS, transparent: true }));
      const holder = new THREE.Group(); holder.add(pic);
      if (!j) {   // the main picture gets a deep black frame and a plaque
        const box = new THREE.Mesh(new THREE.BoxGeometry(2.44, 3, .1), surface('#17171a', .08, 40)); box.position.z = -.056; holder.add(box);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .39), new THREE.ShaderMaterial({ uniforms: { ...U, uMap: { value: plaqueTex(p) }, uFade: { value: 1 } }, vertexShader: VS, fragmentShader: PLAQUE_FS, transparent: true }));
        pl.position.set(-.32, -1.82, 0); holder.add(pl); grp.plaque = pl;
      }
      holder.userData = { grp, U: UU, pass: j, home: home.clone(), homeQ: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), fk: 0 };
      holder.position.copy(home); holder.quaternion.copy(holder.userData.homeQ); holder.visible = !j;
      pic.userData.grp = grp; scene.add(holder); cards.push(holder); grp.cards.push(holder); if (!j) mains.push(pic);
    });
    groups.push(grp);
  });
  const LEN = -START + (PROJECTS.length - 1) * GAP;

  /* ---------- state ---------- */
  const st = { power: 0, pw: 0, open: 0, pan: 0, pn: 0, focus: null, f: 0, fT: 0, q: 0, qT: 0, bob: 0 };
  let W = 1, H = 1, pointer = new THREE.Vector2(0, -.05), ptr = pointer.clone(), hovered = null;
  function size() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); post.size(W, H, PR); cam.aspect = W / H; cam.fov = W < H ? 64 : 48; cam.updateProjectionMatrix(); }
  size(); addEventListener('resize', size);
  const aim = e => pointer.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1);
  addEventListener('pointermove', aim); addEventListener('pointerdown', aim);

  const ray = new THREE.Raycaster(), pick = new THREE.Raycaster(), tmp = new THREE.Vector3(), to = new THREE.Vector3(), look = new THREE.Vector3();
  const aimables = [floor, ...cards.filter(c => !c.userData.pass).flatMap(c => c.children)];
  let last = performance.now(), t = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, (now - last) / 1000); last = now; t += dt;
    if (parseFloat(canvas.style.opacity || 1) < .005 || st.open < .01) return;      // not on screen: nothing to draw
    const F = k => reduce ? 1 : 1 - Math.pow(1 - k, dt * 60);
    st.pw += (st.power - st.pw) * F(.08); st.pn += (st.pan - st.pn) * F(.07);
    st.f += (st.fT - st.f) * F(.07); st.q += (st.qT - st.q) * F(.1);
    ptr.lerp(pointer, F(.14));

    // the camera walks down the line; you can look around a little with the pointer
    const port = W < H, z = 3 - st.pn * (LEN + (port ? 1 : 2)), calm = 1 - st.f * .85;
    cam.position.set(Math.sin(t * .23) * .04, .3 + Math.sin(t * .31) * .03, z);
    look.set(0, .15, z - 8); cam.lookAt(look);
    cam.rotateY(-ptr.x * .34 * calm); cam.rotateX(ptr.y * .16 * calm); cam.updateMatrixWorld();
    U.uCam.value.copy(cam.position);

    // the torch: from the right hand, toward what is under the pointer
    const power = ease(st.pw) * (1 - st.f * .82);
    U.uTorch.value = power;
    ray.setFromCamera(ptr, cam);
    const from = U.uTorchPos.value.set(.4, -.34, -.15).applyMatrix4(cam.matrixWorld);
    const hit = ray.intersectObjects(aimables, false)[0];
    to.copy(hit ? hit.point : ray.ray.at(18, tmp)); U.uHit.value.copy(to);
    U.uTorchDir.value.copy(to).sub(from).normalize();
    beam.update(from, to, power, t, cam.position);
    holdTorch(torch, W, H, ptr, power, dt);

    // pointed at (the pointer itself, so hover and click agree): that project bobs
    const ph = st.pw > .9 && st.f < .05 ? (pick.setFromCamera(pointer, cam), pick.intersectObjects(mains)[0]) : null;
    hovered = ph ? ph.object.userData.grp : null;
    canvas.style.cursor = hovered ? 'pointer' : 'default';

    cards.forEach(c => {
      const u = c.userData, UU = u.U, g = u.grp, mine = st.focus === g, fk = mine ? ease3(st.f) : 0;
      g.bob = (g.bob || 0) + ((hovered === g ? 1 : 0) - (g.bob || 0)) * F(.15); UU.uHover.value = g.bob;
      c.position.copy(u.home); c.quaternion.copy(u.homeQ);
      c.position.y += Math.abs(Math.sin(t * 5.2)) * .12 * g.bob + Math.sin(t * .6 + g.home.z) * .03;   // a slow float, a bob when pointed at
      if (fk > 0) {   // this project's pictures line up in front of you; the scroll carries you through them
        const n = g.cards.length, gap = 6, travel = st.q * ((n - 1) * gap + 6);
        const zz = -4.2 - u.pass * gap + travel, x = u.pass === 0 ? 0 : (u.pass % 2 ? -1 : 1) * (port ? .25 : 1);
        tmp.set(x, .05, zz).applyMatrix4(cam.matrixWorld);
        c.position.lerp(tmp, fk); c.quaternion.slerp(cam.quaternion, fk);
        c.visible = true;
        UU.uFade.value = (u.pass ? fk : 1) * (1 - clamp((zz + 1.6) / 1.2));
        UU.uSpot.value = fk * (1 - ease(seg(st.q, 0, .45))) * (u.pass === 0 ? 1 : .6);
      } else {
        c.visible = !u.pass; UU.uFade.value = u.pass ? 0 : st.focus && st.f > .02 ? 1 - st.f * .8 : 1; UU.uSpot.value = 0;
      }
      if (g.plaque) g.plaque.material.uniforms.uFade.value = 1 - fk;
    });
    post.render(t);
  }
  requestAnimationFrame(frame);

  return {
    canvas, groups,
    set(open, pan, power = 1) { st.open = open; st.pan = pan; st.power = power; },
    get hovered() { return hovered; },
    get focused() { return st.focus; },
    focus(g) { st.focus = g; st.fT = 1; st.q = st.qT = 0; },
    pass(q) { st.qT = clamp(q); },
    unfocus() { st.fT = 0; setTimeout(() => { if (st.fT === 0) { st.focus = null; st.q = st.qT = 0; } }, 900); },
    get passQ() { return st.q; },
    pick(x, y) {
      if (st.pw < .9) return null;
      pick.setFromCamera(new THREE.Vector2(x / W * 2 - 1, -(y / H) * 2 + 1), cam);
      const h = pick.intersectObjects(mains)[0]; return h ? h.object.userData.grp : null;
    },
  };
}
