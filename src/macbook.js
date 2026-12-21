import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INSTANT = new URLSearchParams(location.search).has('instant');

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = t => t * t * (3 - 2 * t);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a));

/* ---------------- renderer ---------------- */
export function initMacbook({ canvas, stage, onHandoff, onProgress, mark, cue, live }) {
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color('#030303');
scene.fog = new THREE.FogExp2('#030303', 0.035);
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 200);

/* ---------------- environment: black room, one warm softbox overhead ----------------
   aluminium is mostly reflection, so the env decides how "real" the metal reads */
{
  const env = new THREE.Scene();
  env.background = new THREE.Color('#000000');
  const panel = (w, h, pos, col, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
  };
  panel(6, 6, [0.8, 10, 2], '#ffd9ae', 5.5);   // the spotlight's own softbox
  panel(14, 1.2, [0, 3, 10], '#ffffff', 0.9);  // faint long strip for a front highlight line
  panel(1.2, 10, [-10, 2, -2], '#c9d4ff', 0.6);// cool kicker so the edges separate from black
  panel(1.2, 10, [10, 2, -4], '#ffe8d0', 0.5);
  panel(20, 20, [0, -10, 0], '#1a1410', 0.6);  // dim warm floor bounce
  panel(12, 5, [0, -3, -10], '#fff1e0', 1.3);   // behind: gives the lid's back a soft sheen mid-spin
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
  scene.environmentIntensity = 1.1;
}

/* ---------------- materials ---------------- */
const alu = new THREE.MeshPhysicalMaterial({ color: '#dfe2e7', metalness: 1, roughness: 0.36, clearcoat: 0.12, clearcoatRoughness: 0.45 });
const aluDark = new THREE.MeshStandardMaterial({ color: '#2a2b2e', metalness: 1, roughness: 0.45 });
const keyMat = new THREE.MeshStandardMaterial({ color: '#0d0d0f', metalness: 0, roughness: 0.62 });
const wellMat = new THREE.MeshStandardMaterial({ color: '#1b1c1f', metalness: 0.6, roughness: 0.55 });
const padMat = new THREE.MeshPhysicalMaterial({ color: '#bfc1c6', metalness: 0.9, roughness: 0.18, clearcoat: 0.6, clearcoatRoughness: 0.15 });
const glassBlack = new THREE.MeshPhysicalMaterial({ color: '#050506', metalness: 0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });

/* speaker grille: a dot pattern used as a darkening map */
function grilleTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#d0d0d0'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#141414';
  for (let y = 4; y < 512; y += 8) for (let x = 4 + ((y / 8) % 2) * 4; x < 64; x += 8) { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* walnut planks, generated: grain stretched along x, slight waviness, per-plank tone */
function woodTex() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const img = g.createImageData(S, S), d = img.data;
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), cc = hash(xi, yi + 1), dd = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (cc - a) * v + (a - b - cc + dd) * u * v;
  };
  const fbm = (x, y) => { let s = 0, a = .5; for (let i = 0; i < 4; i++) { s += a * noise(x, y); x *= 2; y *= 2; a *= .5; } return s; };
  const dark = [52, 30, 18], mid = [101, 63, 38], light = [148, 99, 60];
  const PL = 7;
  for (let py = 0; py < S; py++) {
    const y = py / S, plank = Math.floor(y * PL), tone = 0.82 + hash(plank, 7) * 0.32, off = hash(plank, 3) * 100;
    for (let px = 0; px < S; px++) {
      const x = px / S;
      const warp = fbm(x * 2 + off, y * 6) * 3.2;
      let gr = fbm(x * 1.4 + off, y * 95 + warp);
      gr = Math.pow(gr, 1.6);
      const fleck = noise(x * 260 + off, y * 900) > 0.86 ? 0.75 : 1;
      const seam = Math.abs((y * PL) % 1) < 0.006 ? 0.55 : 1;
      let r, gg, b;
      if (gr < 0.5) { const t = gr / 0.5; r = dark[0] + (mid[0] - dark[0]) * t; gg = dark[1] + (mid[1] - dark[1]) * t; b = dark[2] + (mid[2] - dark[2]) * t; }
      else { const t = (gr - 0.5) / 0.5; r = mid[0] + (light[0] - mid[0]) * t; gg = mid[1] + (light[1] - mid[1]) * t; b = mid[2] + (light[2] - mid[2]) * t; }
      const k = tone * fleck * seam, i = (py * S + px) * 4;
      d[i] = r * k; d[i + 1] = gg * k; d[i + 2] = b * k; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

/* ---------------- the desk: round walnut top on a pedestal ---------------- */
const R = 4.6, TOP = 0.32;
{
  const wood = woodTex();
  const woodMat = new THREE.MeshPhysicalMaterial({ map: wood, roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.22, metalness: 0 });
  const top = new THREE.Mesh(new THREE.CircleGeometry(R, 128), woodMat);
  top.rotation.x = -Math.PI / 2; top.receiveShadow = true; scene.add(top);
  // rounded edge profile, lathed around
  const prof = [];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI; prof.push(new THREE.Vector2(R - 0.06 + Math.cos(a) * 0.06 + 0.0, -TOP / 2 + Math.sin(a) * TOP / 2 * -1)); }
  const edgeTex = wood.clone(); edgeTex.repeat.set(6, 0.05); edgeTex.needsUpdate = true;
  const edge = new THREE.Mesh(new THREE.LatheGeometry(prof.reverse(), 160), new THREE.MeshPhysicalMaterial({ map: edgeTex, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.25 }));
  edge.castShadow = edge.receiveShadow = true; scene.add(edge);
  const under = new THREE.Mesh(new THREE.CircleGeometry(R - 0.06, 64), new THREE.MeshStandardMaterial({ color: '#1e130b', roughness: 0.9 }));
  under.rotation.x = Math.PI / 2; under.position.y = -TOP; scene.add(under);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 7.2, 48), new THREE.MeshStandardMaterial({ color: '#2a1b10', roughness: 0.6, metalness: 0.1 }));
  ped.position.y = -TOP - 3.6; ped.castShadow = true; scene.add(ped);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.12, 64), new THREE.MeshStandardMaterial({ color: '#21150c', roughness: 0.55 }));
  foot.position.y = -7.5 + 0.06; scene.add(foot);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#0b0a09', roughness: 0.92 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -7.5; floor.receiveShadow = true; scene.add(floor);
}

/* ---------------- the MacBook (built to 14" proportions, 1 unit = 10 cm) ---------------- */
const W = 3.126, D = 2.212, BH = 0.105, LT = 0.052, OPEN = 0.33; // lid leans back ~19 degrees
const mac = new THREE.Group(); scene.add(mac);
const display = {};
{
  const base = new THREE.Mesh(new RoundedBoxGeometry(W, BH, D, 6, 0.045), alu);
  base.position.y = BH / 2; base.castShadow = base.receiveShadow = true; mac.add(base);
  const topY = BH + 0.0005;
  // keyboard well + keys
  const well = new THREE.Mesh(new RoundedBoxGeometry(2.78, 0.006, 1.2, 3, 0.002), wellMat);
  well.position.set(0, topY, -0.33); mac.add(well);
  const rows = [
    { h: 0.5, keys: [1.5, ...Array(12).fill(1), 1] },
    { h: 1, keys: [...Array(13).fill(1), 1.5] },
    { h: 1, keys: [1.5, ...Array(13).fill(1)] },
    { h: 1, keys: [1.8, ...Array(11).fill(1), 1.7] },
    { h: 1, keys: [2.3, ...Array(10).fill(1), 2.2] },
    { h: 1, keys: [1, 1, 1, 1.25, 5, 1.25, 1, 'arrows'] },
  ];
  const pitch = 0.19, gap = 0.028, rowsH = rows.reduce((s, r) => s + r.h, 0) * pitch;
  const kgeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
  const inst = new THREE.InstancedMesh(kgeo, keyMat, 90); let n = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  const addKey = (x, z, w, d) => { ps.set(x, topY + 0.012, z); sc.set(w, 0.016, d); m4.compose(ps, q, sc); inst.setMatrixAt(n++, m4); };
  let z = -0.33 - rowsH / 2;
  rows.forEach(r => {
    const rowH = r.h * pitch; let x = -14.5 * pitch / 2;
    r.keys.forEach(k => {
      if (k === 'arrows') {
        const kw = pitch - gap;
        addKey(x + pitch * .5, z + rowH * .75, kw, rowH / 2 - gap * .6);            // left
        addKey(x + pitch * 1.5, z + rowH * .25, kw, rowH / 2 - gap * .6);           // up
        addKey(x + pitch * 1.5, z + rowH * .75, kw, rowH / 2 - gap * .6);           // down
        addKey(x + pitch * 2.5, z + rowH * .75, kw, rowH / 2 - gap * .6);           // right
        x += pitch * 3; return;
      }
      addKey(x + k * pitch / 2, z + rowH / 2, k * pitch - gap, rowH - gap); x += k * pitch;
    });
    z += rowH;
  });
  inst.count = n; inst.castShadow = true; inst.receiveShadow = true; mac.add(inst);
  // trackpad (glass-smooth aluminium with a fine groove)
  const groove = new THREE.Mesh(new RoundedBoxGeometry(1.44, 0.002, 0.9, 3, 0.05), wellMat);
  groove.position.set(0, topY, 0.58); mac.add(groove);
  const pad = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.003, 0.88, 3, 0.05), padMat);
  pad.position.set(0, topY + 0.001, 0.58); mac.add(pad);
  // speaker grilles either side of the keys
  const gt = grilleTex();
  [-1, 1].forEach(sx => {
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 1.16), new THREE.MeshStandardMaterial({ map: gt, metalness: 1, roughness: 0.4, color: '#c9cbcf' }));
    gm.rotation.x = -Math.PI / 2; gm.position.set(sx * 1.47, topY + 0.0008, -0.33); mac.add(gm);
  });
  // hinge
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.62, 24), aluDark);
  hinge.rotation.z = Math.PI / 2; hinge.position.set(0, BH + 0.01, -D / 2 + 0.06); mac.add(hinge);
  // feet
  [[-1.3, -0.85], [1.3, -0.85], [-1.3, 0.85], [1.3, 0.85]].forEach(([x, zz]) => {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 16), new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.8 }));
    f.position.set(x, -0.006, zz); mac.add(f);
  });

  // lid: pivots on the hinge line
  const lid = new THREE.Group(); lid.position.set(0, BH + 0.01, -D / 2 + 0.06); lid.rotation.x = -OPEN; mac.add(lid);
  const LH = 2.2;
  const shell = new THREE.Mesh(new RoundedBoxGeometry(W, LH, LT, 6, 0.024), alu);
  shell.position.set(0, LH / 2, -LT / 2); shell.castShadow = true; lid.add(shell);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(W - 0.03, LH - 0.03, 0.004, 3, 0.02), glassBlack);
  bezel.position.set(0, LH / 2, 0.002); lid.add(bezel);
  const DW = 3.02, DH = 1.8875; // 16:10
  const screenMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.95, 0.95, 0.95), toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), screenMat);
  screen.position.set(0, 0.08 + DH / 2, 0.0045); lid.add(screen);
  // camera notch
  const notch = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.07, 0.002, 2, 0.02), glassBlack);
  notch.position.set(0, 0.08 + DH - 0.035 + 0.01, 0.0055); lid.add(notch);
  // glass sheen over the panel: picks up the softbox as a moving highlight
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, LH - 0.03), new THREE.MeshPhysicalMaterial({ color: '#000', transparent: true, opacity: 0.18, roughness: 0.04, metalness: 0, clearcoat: 1, envMapIntensity: 1.4, depthWrite: false }));
  glass.position.set(0, LH / 2, 0.0062); lid.add(glass);
  // the screen lights the keyboard
  // a soft point light just in front of the panel: lights keys and desk, can't reach the lid's back
  // kept low, near the keys, so its reflection never lands on the glass in front of the screen
  const screenLight = new THREE.PointLight('#ff7ad9', 0.6, 3.2, 2);
  screenLight.position.set(0, -0.25, 0.75); lid.add(screenLight);
  Object.assign(display, { lid, screen, screenMat, screenLight, glass, DW, DH });
}
mac.position.set(0, 0, 0.3);

/* contact shadow: grounds the laptop where shadow maps get soft */
{
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.003; mac.add(m);
}

/* ---------------- lighting: one warm spot, a breath of fill ---------------- */
const spotPos = new THREE.Vector3(1.2, 11, 2.2);
const spot = new THREE.SpotLight('#ffe0bd', 2600, 0, 0.36, 0.5, 2);
spot.position.copy(spotPos); spot.target.position.set(0, 0, 0.2);
spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.00025; spot.shadow.normalBias = 0.02;
spot.shadow.camera.near = 4; spot.shadow.camera.far = 22;
scene.add(spot, spot.target);
scene.add(new THREE.HemisphereLight('#3a3f55', '#140d08', 0.06));

/* visible light cone + dust in the beam */
{
  const h = spotPos.length() * 1.0, rad = Math.tan(0.34) * h;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 64, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uH: { value: h } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; uniform float uH;
      void main(){ vY = position.y / uH + 0.5; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vY; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float a = edge * smoothstep(0.0, 0.9, vY) * smoothstep(1.0, 0.75, vY) * 0.08;
        gl_FragColor = vec4(vec3(1.0,0.82,0.6)*a, a); }`,
  }));
  cone.position.copy(spotPos).multiplyScalar(0.5);
  cone.lookAt(0, 0, 0); cone.rotateX(-Math.PI / 2); scene.add(cone);
  const N = 160, pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) { const t = Math.random(), r = Math.sqrt(Math.random()) * rad * t; const a = Math.random() * 7; pos.set([Math.cos(a) * r, -h / 2 + (1 - t) * h, Math.sin(a) * r], i * 3); seed[i] = Math.random() * 100; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: `attribute float seed; uniform float uT; varying float vA;
      void main(){ vec3 p = position; p.x += sin(uT*0.2+seed)*0.25; p.z += cos(uT*0.17+seed*1.3)*0.25; p.y += sin(uT*0.1+seed*0.7)*0.3;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = (1.0+fract(seed)*1.6) * 26.0 / -mv.z; vA = 0.25+0.75*abs(sin(uT*0.5+seed)); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5); float a = smoothstep(0.5,0.0,d)*vA*0.16; gl_FragColor = vec4(vec3(1.,0.86,0.66)*a, a); }`,
  }));
  dust.position.copy(cone.position); dust.quaternion.copy(cone.quaternion); scene.add(dust);
  display.dust = dust;
}

/* ---------------- post: soft bloom, vignette, grain ---------------- */
const rt = new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.28, 0.65, 0.82); composer.addPass(bloom);
composer.addPass(new OutputPass());
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uVig: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; uniform float uVig; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uT) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float v = smoothstep(0.95, 0.25, length(vUv-0.5)*1.25);
      c.rgb *= mix(1.0, v, uVig); c.rgb += (h(vUv*1000.0)-0.5)*0.035*uVig; gl_FragColor = c; }`,
});
composer.addPass(finish);

/* ---------------- screen textures ---------------- */
const tl = new THREE.TextureLoader();
const texBad = tl.load('tex/bad.webp');
// the good screen is the live Work page itself, copied from its canvas every frame,
// so the picture on the laptop is exactly (and as sharp as) the page you land on
const texGood = live ? new THREE.CanvasTexture(live) : tl.load('tex/good.webp');
[texBad, texGood].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); });
function fitLive() {
  // at the end the 16:10 display covers the window; map the window-shaped part of it to the whole page
  if (!live) return; const A = innerWidth / innerHeight, S = display.DW / display.DH;
  const fx = A < S ? A / S : 1, fy = A > S ? S / A : 1;
  texGood.repeat.set(1 / fx, 1 / fy); texGood.offset.set(-(1 - fx) / (2 * fx), -(1 - fy) / (2 * fy));
}
display.screenMat.map = texBad; display.screenMat.needsUpdate = true;
let showingGood = false;
function setScreen(good) {
  if (good === showingGood) return; showingGood = good;
  display.screenMat.map = good ? texGood : texBad; display.screenMat.needsUpdate = true;
  display.screenLight.color.set(good ? '#cfd3ff' : '#ff7ad9');
}

/* once the screen faces us for good, it is drawn after the post effects, without tone mapping,
   so its colours are exactly the page's (the composer would grey them a little) */
const overlay = new THREE.Scene();
const screenTwin = new THREE.Mesh(display.screen.geometry, display.screenMat); screenTwin.matrixAutoUpdate = false; overlay.add(screenTwin);

/* ---------------- size ---------------- */
let portrait = false;
function resize() {
  const w = innerWidth, h = innerHeight; portrait = h > w;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  camera.aspect = w / h; camera.fov = portrait ? 48 : 32; camera.updateProjectionMatrix();
}
addEventListener('resize', () => { resize(); fitLive(); }); resize(); fitLive();

/* ---------------- scroll choreography ----------------
   0.00-0.28  camera glides in from far away
   0.28-0.34  holds: close enough
   0.34-0.70  MacBook spins 360; screen swaps while its back faces us
   0.70-0.74  holds on the new screen
   0.74-0.96  camera pushes square into the display until it fills the window
   0.96-1.00  the real Work page fades in on top                                       */
let wasHanded = false;
let target = 0, current = 0;
const readScroll = () => { const r = stage.getBoundingClientRect(); target = clamp(-r.top / (r.height - innerHeight)); };
addEventListener('scroll', readScroll, { passive: true }); readScroll();

const camFar = () => portrait ? new THREE.Vector3(0, 4.2, 22) : new THREE.Vector3(0.6, 3.4, 15.5);
const camNear = () => portrait ? new THREE.Vector3(0, 2.4, 9.2) : new THREE.Vector3(0.25, 1.9, 6.4);
const lookFar = new THREE.Vector3(0, 0.6, 0), lookNear = new THREE.Vector3(0, 0.9, 0);
const tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3(), sc = new THREE.Vector3(), nrm = new THREE.Vector3(), q = new THREE.Quaternion();

function screenFill() {
  // where the camera must sit so the display covers the whole window, looking straight at it
  display.screen.getWorldPosition(sc);
  display.screen.getWorldQuaternion(q);
  nrm.set(0, 0, 1).applyQuaternion(q);
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dV = (display.DH / 2) / t, dH = (display.DW / 2) / (t * camera.aspect);
  const d = Math.min(dV, dH) * 0.999; // a hair inside so no bezel shows
  return { pos: sc.clone().addScaledVector(nrm, d), look: sc.clone() };
}

const clock = new THREE.Clock();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, clock.getDelta()), t = clock.elapsedTime;
  current += (target - current) * (reduce || INSTANT ? 1 : 1 - Math.pow(1 - 0.075, dt * 60));
  const p = current;

  // 1) glide in
  const g = ease(seg(p, 0, 0.18));
  tmpP.lerpVectors(camFar(), camNear(), g);
  tmpL.lerpVectors(lookFar, lookNear, g);
  // gentle idle drift so the still moments still breathe
  tmpP.x += Math.sin(t * 0.35) * 0.06 * (1 - seg(p, 0.74, 0.9)); tmpP.y += Math.sin(t * 0.28) * 0.04 * (1 - seg(p, 0.74, 0.9));

  // 2) spin
  // spin in two halves with a pause in between, while the lid's back faces us (the screen swaps then)
  const s1 = ease(seg(p, 0.28, 0.40)), s2 = ease(seg(p, 0.50, 0.62));
  mac.rotation.y = (s1 + s2) * Math.PI;
  setScreen(s1 > 0.97);

  // 3) push into the display
  onProgress && onProgress(p);
  const k = ease(seg(p, 0.74, 0.955));
  if (k > 0) { const f = screenFill(); tmpP.lerp(f.pos, k); tmpL.lerp(f.look, k); }
  camera.position.copy(tmpP); camera.lookAt(tmpL);
  finish.uniforms.uVig.value = 1 - k;
  bloom.strength = 0.28 * (1 - k);                     // by the end the picture is untouched: no bloom, grain or vignette
  display.glass.material.opacity = 0.18 * (1 - seg(p, 0.66, 0.8));
  display.screenMat.color.setScalar(0.95 + 0.05 * k);
  if (live && showingGood && p > 0.4) texGood.needsUpdate = true;
  scene.fog.density = 0.035 * (1 - k);

  // 4) hand off to the live page
  const h = ease(seg(p, 0.95, 0.99));
  if (cue) cue.style.opacity = 1 - seg(p, 0, 0.05);
  if (mark) mark.style.opacity = 1 - seg(p, 0.74, 0.8);
  const handed = h > 0.98;
  onHandoff(h, handed !== wasHanded ? (wasHanded = handed, true) : false, handed);
  canvas.style.visibility = h >= 1 ? 'hidden' : 'visible';
  if (h >= 1) return; // the work world is on top; stop paying for this scene

  display.dust.material.uniforms.uT.value = t;
  finish.uniforms.uT.value = t % 10;
  const twin = showingGood && p > 0.63;
  display.screen.visible = !twin;
  composer.render();
  if (twin) {
    display.screen.updateWorldMatrix(true, false); screenTwin.matrix.copy(display.screen.matrixWorld);
    renderer.autoClear = false; renderer.clearDepth(); renderer.render(overlay, camera); renderer.autoClear = true;
  }
}
frame();
}
