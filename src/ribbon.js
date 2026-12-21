// Lusion-style ribbon: one glossy blue tube that winds down the page behind the text,
// drawing itself a little ahead of wherever you have scrolled.
import * as THREE from 'three';
import { reduce } from './core.js';

export function ribbon() {
  const canvas = document.createElement('canvas'); canvas.className = 'ribbon'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8890c0, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-.4, .8, 1); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb8f0ff, 1.2); rim.position.set(.6, -.3, .6); scene.add(rim);
  const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .22, clearcoat: 1, clearcoatRoughness: .15 });
  let mesh = null, total = 0, W = 0, H = 0, startY = 0;

  // a deterministic wobble so every page has its own path
  let seed = [...location.pathname].reduce((a, c) => a + c.charCodeAt(0), 7);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function build() {
    W = innerWidth; H = innerHeight;
    const startEl = document.querySelector('[data-ribbon-start]'), head = document.querySelector('.pageHead,.pHero');
    startY = startEl ? startEl.getBoundingClientRect().top + scrollY : head ? head.getBoundingClientRect().bottom + scrollY - 60 : H * .55;
    const endY = document.documentElement.scrollHeight - H * .4;
    seed = [...location.pathname].reduce((a, c) => a + c.charCodeAt(0), 7);
    const pts = []; let y = startY, side = rnd() > .5 ? 1 : -1;
    pts.push(new THREE.Vector3(side * -W * .7 + W / 2, -y + 120, 0));
    while (y < endY) {
      const loop = rnd() > .62;
      const x = W / 2 + side * W * (.18 + rnd() * .3);
      pts.push(new THREE.Vector3(x, -y, (rnd() - .5) * 200));
      if (loop) { // a lazy loop, like a dropped ribbon
        const r = 90 + rnd() * 80;
        pts.push(new THREE.Vector3(x + side * r, -y - r * .8, 120), new THREE.Vector3(x, -y - r * 1.6, 200), new THREE.Vector3(x - side * r * .9, -y - r * .7, 80));
      }
      y += 380 + rnd() * 360; side *= -1;
    }
    pts.push(new THREE.Vector3(W / 2 + side * W * .8, -endY - 200, 0));
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const seg = Math.min(3000, Math.max(300, Math.round(curve.getLength() / 6)));
    const r = Math.max(7, Math.min(20, W * .012));
    const geo = new THREE.TubeGeometry(curve, seg, r, 14, false);
    // blue at the top of the page, drifting to cyan further down (as on Lusion)
    const a = new THREE.Color('#2b36ff'), b = new THREE.Color('#3ad0ff'), col = [], c = new THREE.Color(), pos = geo.attributes.position;
    const y0 = -startY, y1 = -endY;
    for (let i = 0; i < pos.count; i++) { c.copy(a).lerp(b, Math.min(1, Math.max(0, (pos.getY(i) - y0) / (y1 - y0)))); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
    mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
    total = geo.index.count;
    renderer.setSize(W, H, false);
    draw();
  }

  function draw() {
    if (!mesh) return;
    cam.left = 0; cam.right = W; cam.top = -scrollY; cam.bottom = -scrollY - H; cam.updateProjectionMatrix();
    // the ribbon has been drawn down to a little below the bottom of the screen
    const reach = reduce ? 1 : Math.min(1, Math.max(0, (scrollY + H * .85 - startY) / (document.documentElement.scrollHeight - startY)));
    const tri = 14 * 6; mesh.geometry.setDrawRange(0, Math.floor(total * reach / tri) * tri);
    renderer.render(scene, cam);
  }
  let raf = 0; const q = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  addEventListener('scroll', q, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  // page height settles after fonts and images
  build(); setTimeout(build, 900); addEventListener('load', build);
  new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 200); }).observe(document.body);
}
