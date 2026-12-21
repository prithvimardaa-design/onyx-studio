// The torch and its light, made to read as real:
// - the light: inverse-square falloff, a cool-white hotspot with a warmer corona and a faint reflector
//   ring, soft spill, a little bounce light around wherever it lands, and a gloss highlight on shiny things;
// - the beam in the air: worked out per pixel from how close your line of sight passes to the beam's
//   axis, so it is soft and round from any angle, with slow drifting haze and dust, and it stops where it lands;
// - the torch: a machined aluminium flashlight, held in the right hand with a little lag, overshoot and breathing;
// - the picture: HDR, then bloom (the lens and hotspot glare), filmic tone mapping, fine grain and a vignette.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/* the same light on every surface. include in any fragment shader. Output is linear HDR. */
export const LIT = `
uniform vec3 uTorchPos, uTorchDir, uCam, uHit; uniform float uTorch, uAmb;
vec3 torchLight(vec3 w, vec3 n, float gloss, float shine){
  vec3 L = w - uTorchPos; float d = length(L); vec3 l = L / d;
  float c = clamp(dot(l, uTorchDir), -1., 1.), a = degrees(acos(c));          // degrees off the beam's axis
  vec3 up = abs(uTorchDir.y) < .99 ? vec3(0., 1., 0.) : vec3(1., 0., 0.);
  vec3 bx = normalize(cross(up, uTorchDir)), by = cross(uTorchDir, bx), pp = l - c * uTorchDir;
  float th = atan(dot(pp, by), dot(pp, bx));
  float hot = exp(-pow(a / 3.4, 2.));                                          // the hot centre
  float body = exp(-pow(a / 7.5, 2.)) * .42;                                   // the main pool
  float ring = exp(-pow((a - 9.2) / 1.3, 2.)) * .16;                           // the reflector's edge ring
  float spill = (1. - smoothstep(9., 32., a)) * .045;                          // wide faint spill
  float flaw = 1. + .05 * sin(a * 7.3) * (1. - hot) + .03 * sin(th * 9. + a * .6);   // a real reflector is never perfect
  float prof = (hot * 2.4 + body + ring + spill) * flaw;
  vec3 col = mix(vec3(1., .9, .76), vec3(.97, .985, 1.), hot);                 // cool-white core, warm edge
  float facing = dot(n, n) < .5 ? 1. : max(dot(-l, n), 0.);
  float atten = 22. / (1. + d * d);
  vec3 lit = col * prof * facing * atten;
  if (shine > 0.) {                                                            // gloss: the torch's reflection
    vec3 v = normalize(uCam - w), h = normalize(v - l);
    lit += col * pow(max(dot(n, h), 0.), gloss) * shine * prof * atten * 1.4;
  }
  float bounce = exp(-dot(w - uHit, w - uHit) / 9.) * .05;                     // light thrown back off what it hits
  return (lit + vec3(1., .93, .84) * bounce) * uTorch;
}`;
export const VS = 'varying vec2 vUv; varying vec3 vW, vN; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }';
export const PICTURE_FS = `${LIT}
uniform sampler2D uMap; uniform vec2 uCover; uniform float uSpot, uFade, uHover;
varying vec2 vUv; varying vec3 vW, vN;
void main(){
  vec3 c = texture2D(uMap, (vUv - .5) * uCover + .5).rgb;
  float pool = smoothstep(1.05, .1, length((vUv - vec2(.5, .64)) * vec2(1., .8)));
  vec3 l = vec3(uAmb) + torchLight(vW, vN, 60., .06) + uSpot * (.2 + .85 * pool) * vec3(1., .96, .9) + uHover * .03;
  gl_FragColor = vec4(c * l, uFade);
}`;
export const SURFACE_FS = `${LIT}
uniform vec3 uCol; uniform float uFade, uGrain, uGloss; varying vec2 vUv; varying vec3 vW, vN;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){
  vec2 q = vW.xz + vW.y;
  float g = 1. - uGrain + uGrain * (h(floor(q * 60.)) * .5 + vn(q * 1.3) * .5);    // speckle plus slow mottling, like concrete
  float rough = .6 + .8 * vn(q * .7);
  gl_FragColor = vec4(uCol * g * (vec3(uAmb) + torchLight(vW, vN, 0., 0.)) + torchLight(vW, vN, uGloss * rough, .35 * step(1., uGloss)) * .5, uFade);
}`;
export const torchUniforms = () => ({ uTorchPos: { value: new THREE.Vector3() }, uTorchDir: { value: new THREE.Vector3(0, 0, -1) }, uCam: { value: new THREE.Vector3() }, uHit: { value: new THREE.Vector3(0, 0, -50) }, uTorch: { value: 1 }, uAmb: { value: .012 } });

function knurl() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = -256; i < 512; i += 10) {
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.moveTo(i + 256, 0); g.lineTo(i, 256); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 3); return t;
}
function brushed() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 512; const g = c.getContext('2d');
  for (let y = 0; y < 512; y++) { const v = 110 + Math.random() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, 8, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,252,244,1)'); r.addColorStop(.18, 'rgba(255,242,220,.5)'); r.addColorStop(1, 'rgba(255,230,190,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

/* the flashlight, pointing down -z. Its own scene, drawn over the room. */
export function makeTorch(renderer) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .01, 20);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .22;                                  // a dark room: only faint reflections
  const anod = new THREE.MeshPhysicalMaterial({ color: '#16171a', metalness: .9, roughness: .34, roughnessMap: brushed(), clearcoat: .5, clearcoatRoughness: .25 });
  const grip = new THREE.MeshPhysicalMaterial({ color: '#141518', metalness: .85, roughness: .48, bumpMap: knurl(), bumpScale: 1.6 });
  const steel = new THREE.MeshPhysicalMaterial({ color: '#d4d6db', metalness: 1, roughness: .12, clearcoat: .6 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#0b0b0c', roughness: .85 });
  const g = new THREE.Group();
  const prof = [[0, .72], [.098, .72], [.112, .705], [.112, .62], [.104, .61], [.104, .58], [.11, .57], [.11, .06], [.1, .05], [.1, -.02], [.106, -.03], [.106, -.16], [.15, -.33], [.168, -.36], [.168, -.47], [.16, -.48]];
  const lathe = (pts, mat) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)).reverse(), 96), mat); m.rotation.x = Math.PI / 2; g.add(m); return m; };
  lathe(prof, anod);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.1135, .1135, .46, 96, 1, true), grip); sleeve.rotation.x = Math.PI / 2; sleeve.position.z = .32; g.add(sleeve);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.TorusGeometry(.118 + i * .009, .006, 10, 96), anod); f.position.z = -.19 - i * .028; g.add(f); }
  lathe([[.158, -.48], [.172, -.485], [.172, -.53], [.15, -.535]], steel);
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .025), steel); const a = i / 6 * Math.PI * 2; t.position.set(Math.cos(a) * .166, Math.sin(a) * .166, -.54); t.rotation.z = a; g.add(t); }
  // the reflector cup lit from inside, the LED itself bright enough to bloom
  const refl = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 1, roughness: .06, side: THREE.DoubleSide, emissive: '#fff1dc', emissiveIntensity: .5 });
  lathe([[.02, -.40], [.06, -.43], [.12, -.47], [.148, -.5]], refl);
  const led = new THREE.Mesh(new THREE.CircleGeometry(.024, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 8.8, 8.4) })); led.position.z = -.405; led.rotation.y = Math.PI; g.add(led);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.15, 64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transmission: 1, thickness: .02, ior: 1.5, transparent: true, opacity: .2, clearcoat: 1 }));
  glass.position.z = -.505; glass.rotation.y = Math.PI; g.add(glass);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(1.6, 1.5, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(.34, .34, 1); glow.position.z = -.57; g.add(glow);
  const sw = new THREE.Mesh(new THREE.SphereGeometry(.07, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), rubber); sw.rotation.x = Math.PI / 2; sw.position.z = .72; sw.scale.set(1, .5, 1); g.add(sw);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.035, .007, 8, 32), steel); ring.position.set(0, -.11, .66); ring.rotation.y = Math.PI / 2; g.add(ring);
  // light on the torch itself: a cool faint rim from the room, and warm light thrown back from where it shines
  const rim = new THREE.DirectionalLight('#aab6ff', .35); rim.position.set(-2, 3, 1);
  const back = new THREE.DirectionalLight('#ffe2bd', 1.2); back.position.set(0, -.5, -3);
  scene.add(rim, back, g);
  const s = { px: 0, py: 0, vx: 0, vy: 0, t: 0 };
  return { scene, cam, g, glow, led, back, s, setPower(p) { glow.material.opacity = p; led.material.color.setRGB(9 * p + .2, 8.8 * p + .2, 8.4 * p + .2); refl.emissiveIntensity = .5 * p; back.intensity = 1.2 * p; } };
}

/* the beam in the air: drawn on the inside of a cone, its brightness worked out from how close each
   line of sight passes to the beam's axis; it stops at the surface it lands on. Plus dust. */
export function makeBeam(scene) {
  const U = { uO: { value: 0 }, uFrom: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, 0, -1) }, uLen: { value: 12 }, uCam: { value: new THREE.Vector3() }, uT: { value: 0 } };
  const cone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 16, 48, 1, false), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uO, uLen, uT; uniform vec3 uFrom, uDir, uCam; varying vec3 vW;
      float h(vec3 p){ return fract(sin(dot(p, vec3(41.3, 289.1, 117.7))) * 43758.5); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
        return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
                   mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){
        // walk along this line of sight through the beam and add up the light scattered toward you
        vec3 rd = normalize(vW - uCam); float tEnd = length(vW - uCam), acc = 0.;
        float j = h(vec3(gl_FragCoord.xy, uT)) , dt = tEnd / 20.;
        for (int i = 0; i < 20; i++) {
          vec3 p = uCam + rd * (float(i) + j) * dt, L = p - uFrom; float d = length(L), c = dot(L, uDir) / max(d, 1e-3);
          if (c * d > uLen || d < .05) continue;                        // past where the light lands
          float a = degrees(acos(clamp(c, -1., 1.)));
          float prof = exp(-pow(a / 3.2, 2.)) + exp(-pow(a / 7.5, 2.)) * .3 + exp(-pow((a - 9.2) / 1.3, 2.)) * .06;
          float haze = .45 + 1.1 * n3(p * 1.6 + vec3(uT * .08, uT * .03, -uT * .06));
          acc += prof * haze / (1. + d * d * .12);
        }
        float k = acc * dt * uO * .075;
        gl_FragColor = vec4(vec3(1., .95, .87) * k, 1.);
      }` }));
  cone.geometry.translate(0, -8, 0); cone.geometry.rotateX(-Math.PI / 2); cone.frustumCulled = false; scene.add(cone);
  const n = 1400, pos = new Float32Array(n * 3), sz = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 16; pos[i * 3 + 1] = (Math.random() - .5) * 10; pos[i * 3 + 2] = (Math.random() - .5) * 16; sz[i] = .5 + Math.random() * Math.random() * 2.5; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { uP: { value: new THREE.Vector3() }, uD: { value: new THREE.Vector3(0, 0, -1) }, uO: { value: 0 }, uT: { value: 0 }, uLen: { value: 12 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 uP, uD; uniform float uT, uLen; attribute float sz; varying float vA;
      void main(){ vec3 p = position + vec3(sin(uT * .17 + position.y * 1.3) * .35, sin(uT * .11 + position.x) * .3 - uT * .02, cos(uT * .13 + position.z) * .35);
        vec3 L = p - uP; float d = length(L), c = dot(L / d, uD);
        vA = smoothstep(.975, .995, c) * (1. - smoothstep(uLen - .4, uLen, d)) / (1. + d * .25) * (.6 + .4 * sin(uT * 2. + position.x * 9.));
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_PointSize = sz * 2.4 * (5. / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: 'uniform float uO; varying float vA; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .96, .88) * smoothstep(.5, .05, r) * vA * uO * 1.6, 1.); }' }));
  dust.frustumCulled = false; scene.add(dust);
  return {
    update(from, to, power, t, camPos) {
      U.uFrom.value.copy(from); U.uDir.value.copy(to).sub(from).normalize(); U.uLen.value = from.distanceTo(to); U.uCam.value.copy(camPos); U.uT.value = t; U.uO.value = power;
      cone.position.copy(from); cone.lookAt(to);
      dust.position.copy(camPos); const u = dust.material.uniforms; u.uP.value.copy(from).sub(camPos); u.uD.value.copy(U.uDir.value); u.uO.value = power; u.uT.value = t; u.uLen.value = U.uLen.value;
    },
  };
}

/* place the torch lower right, with a hand's lag, overshoot and breathing */
export function holdTorch(torch, W, H, ptr, power, dt) {
  const port = W < H, s = torch.s; s.t += dt;
  torch.cam.aspect = W / H; torch.cam.updateProjectionMatrix();
  // a spring: the hand follows the pointer, a little late, and settles with a small overshoot
  const k = 60, damp = 11; s.vx += ((ptr.x - s.px) * k - s.vx * damp) * dt; s.vy += ((ptr.y - s.py) * k - s.vy * damp) * dt; s.px += s.vx * dt; s.py += s.vy * dt;
  const br = Math.sin(s.t * 1.3) * .012, sw = Math.sin(s.t * .7) * .01;           // breathing
  torch.g.position.set((port ? .34 : .92) + s.px * .08 + sw, (port ? -1.02 : -.74) + s.py * .06 + br - (1 - power) * .9, -3.3);
  torch.g.rotation.set(.1 + s.py * .32 + br * .6 - s.vy * .012, .32 - s.px * .5 - s.vx * .015, s.px * .06 - s.vx * .02);
  torch.setPower(power);
}

/* the frame: the room, then the torch over it, then glare, tone mapping, grain and a vignette */
export function createPost(renderer, scene, cam, torch) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const comp = new EffectComposer(renderer);
  comp.addPass(new RenderPass(scene, cam));
  const tp = new RenderPass(torch.scene, torch.cam); tp.clear = false; tp.clearDepth = true; comp.addPass(tp);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .55, .6, .82); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const grain = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uT: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float v = smoothstep(1.15, .35, length((vUv - .5) * vec2(1.25, 1.)));
        float n = h(vUv * 900. + fract(uT) * 37.) - .5; gl_FragColor = vec4(c * mix(.55, 1., v) + n * .028, 1.); }` });
  comp.addPass(grain);
  return {
    size(W, H, pr) { comp.setPixelRatio(pr); comp.setSize(W, H); bloom.resolution.set(W / 2, H / 2); },
    render(t) { grain.uniforms.uT.value = t; comp.render(); },
  };
}
