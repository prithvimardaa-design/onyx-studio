// The MacBook intro, from real footage.
// A photo-real spin (306 frames, motion-interpolated to 60fps) is scrubbed by scroll. Every frame's green
// screen was measured beforehand (four corners per frame), so the website is pasted onto the screen with
// the right perspective while the green is keyed out. The first and last frames are the same shot as an
// HD photo, so the glide-in and the push into the screen use the sharp photo instead of the video.
import * as THREE from 'three';
import { reduce } from './core.js';

const seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const ease = t => t * t * (3 - 2 * t);
const ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const FS = `
precision highp float;
uniform sampler2D uA, uPhoto, uSite;   // uA: the current video frame
uniform vec2 uTx;                       // one video texel
uniform float uPhotoMix, uKey, uHasQ, uEnd, uDim;
uniform vec2 uFit;                      // the part of the screen that will match the window, as a fraction of it
uniform mat3 uH;                        // scene uv -> site uv (homography from the measured corners)
uniform vec2 uRes, uImg;                // window size in px, picture size in px (after cover + zoom)
uniform vec2 uOff;                      // picture's top-left in px
varying vec2 vUv;
vec3 scene(vec2 s){
  // beyond the picture: carry its own dark edge outwards, fading to black
  float out_ = length(max(vec2(0.), max(-s, s - 1.)));
  s = clamp(s, 0.002, .998);
  vec2 fy = vec2(s.x, 1. - s.y);
  vec3 p = texture2D(uPhoto, fy).rgb;
  if (uPhotoMix > .999) return p * (1. - smoothstep(0., .25, out_));
  // the video is softer than the photo: a light unsharp mask narrows the gap between them
  vec3 v = texture2D(uA, fy).rgb;
  vec3 n = texture2D(uA, fy + vec2(uTx.x, 0.)).rgb + texture2D(uA, fy - vec2(uTx.x, 0.)).rgb
         + texture2D(uA, fy + vec2(0., uTx.y)).rgb + texture2D(uA, fy - vec2(0., uTx.y)).rgb;
  v = clamp(v + .55 * (v - n * .25), 0., 1.);
  return mix(v, p, uPhotoMix) * (1. - smoothstep(0., .25, out_));
}
void main(){
  vec2 px = vec2(vUv.x, 1. - vUv.y) * uRes;           // window px, y down
  vec2 s = (px - uOff) / uImg;                          // scene uv, y down
  vec3 c = scene(s);
  float g = c.g - max(c.r, c.b);
  float k = smoothstep(.10, .30, g) * uKey;             // how much of this pixel is green screen
  // site coordinates: through the screen's perspective, and at the very end exactly the window
  vec3 h = uH * vec3(s, 1.);
  vec2 su = clamp((h.xy / h.z - .5) / uFit + .5, 0., 1.);
  su = mix(su, vUv * vec2(1., -1.) + vec2(0., 1.), uEnd);
  // where the screen can't be tracked (a sliver, edge-on) it reads as a dark, switched-off screen, never green
  vec3 site = mix(vec3(.025, .03, .04), texture2D(uSite, vec2(su.x, 1. - su.y)).rgb * uDim, uHasQ);
  // take the green tint off the screen's edges
  vec3 d = c; d.g = min(d.g, max(d.r, d.b) + .04);
  vec3 col = mix(mix(c, d, smoothstep(0., .1, g)), site, k);
  col = mix(col, site, uEnd);
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;

// homography mapping the unit square (site uv, y down) to quad q, then inverted: scene uv -> site uv
function homography(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  const M = new THREE.Matrix3().set(a, b, c, d, e, f, g, h, 1); // square -> quad
  return M.invert();                                            // quad -> square
}

export async function initRealbook({ canvas, stage, onHandoff, onProgress, mark, cue, live, lead = 0 }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cam = new THREE.Camera(), scene = new THREE.Scene();
  const meta = await fetch('spin/frames.json').then(r => r.json());
  const tl = new THREE.TextureLoader();
  const load = (u, srgb = true) => { const t = tl.load(u); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
  const photo = load('spin/photo.webp'); photo.anisotropy = 8;
  // frames are separate pictures (upscaled 2x); the current one is painted into one canvas,
  // so the GPU only ever holds one video frame
  const imgs = new Array(meta.n), ok = new Uint8Array(meta.n);
  const want = i => { if (imgs[i]) return; const im = new Image(); im.decoding = 'async'; im.onload = () => ok[i] = 1; im.src = `spin/f/${String(i).padStart(3, '0')}.webp`; imgs[i] = im; };
  // load in a spread-out order (every 8th, then 4th...) so a rough version of the whole spin arrives first
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < meta.n; i += step) want(i);
  const fc = document.createElement('canvas'); fc.width = meta.w; fc.height = meta.h; const fg = fc.getContext('2d');
  const frameTex = new THREE.CanvasTexture(fc); frameTex.colorSpace = THREE.SRGBColorSpace; frameTex.minFilter = THREE.LinearFilter; frameTex.generateMipmaps = false;
  const nearest = i => { for (let d = 0; d < 24; d++) { if (ok[i - d]) return i - d; if (ok[i + d]) return i + d; } return -1; };
  let drawn = -1;
  // one whole frame at a time: blending two neighbours made a ghosted, blurry double image
  function paint(f) {
    let a = Math.round(f);
    if (!ok[a]) a = nearest(a); if (a < 0) return false;
    if (a === drawn) return true; drawn = a;
    fg.drawImage(imgs[a], 0, 0, fc.width, fc.height);
    frameTex.needsUpdate = true; return true;
  }
  const bad = load('tex/bad.webp');
  const good = live ? new THREE.CanvasTexture(live) : load('tex/good.webp');
  good.colorSpace = THREE.SRGBColorSpace; good.minFilter = THREE.LinearFilter; good.generateMipmaps = false;

  const U = {
    uA: { value: frameTex }, uTx: { value: new THREE.Vector2(1 / meta.w, 1 / meta.h) }, uPhoto: { value: photo }, uSite: { value: bad }, uPhotoMix: { value: 1 },
    uKey: { value: 1 }, uHasQ: { value: 1 }, uEnd: { value: 0 }, uDim: { value: .94 }, uH: { value: new THREE.Matrix3() },
    uRes: { value: new THREE.Vector2() }, uFit: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2() }, uOff: { value: new THREE.Vector2() },
  };
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, depthTest: false })));

  const BACK = Math.round(meta.n * .49);           // the frame where the lid's back faces us
  const Q0 = meta.q[0];                             // first (and last) frame's screen = the photo's screen

  function resize() { renderer.setSize(innerWidth, innerHeight, false); U.uRes.value.set(innerWidth, innerHeight); }
  addEventListener('resize', resize); resize();

  let target = 0, current = 0, wasHanded = false, lastLive = -1;
  const readScroll = () => { const r = stage.getBoundingClientRect(); target = Math.min(1, Math.max(0, (-r.top / (r.height - innerHeight) - lead) / (1 - lead))); };
  addEventListener('scroll', readScroll, { passive: true }); readScroll();
  const lerpQ = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);

  const clock = new THREE.Clock();
  (function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(.1, clock.getDelta()), t = clock.elapsedTime;
    // a big jump (the map, a reload part-way down) lands at once instead of replaying the intro
    current += (target - current) * (reduce || Math.abs(target - current) > .3 ? 1 : 1 - Math.pow(1 - .06, dt * 60));   // a little slower and softer than before
    const p = current;

    // which video frame: two eased halves with a pause on the back of the lid in between
    const s1 = ease3(seg(p, .28, .40)), s2 = ease3(seg(p, .50, .62));
    const f = s2 > 0 ? BACK + s2 * (meta.n - 1 - BACK) : s1 * BACK;
    const a = Math.floor(f), b = Math.min(meta.n - 1, a + 1);
    const have = paint(f);
    // the sharp photo covers the still parts (it is the same shot as frames 0 and the last)
    const inSpin = p < .625;   // the spin video from the very first frame, so the picture never jumps from sharp to soft
    U.uPhotoMix.value = inSpin ? seg(p, .603, .625) : 1;
    if (!have) U.uPhotoMix.value = 1;

    // the screen: its corners for this moment, and what it shows
    const qa = meta.q[a], qb = meta.q[b];
    const usePhoto = U.uPhotoMix.value > .5;
    const q = usePhoto ? Q0 : qa && qb ? lerpQ(qa, qb, f - a) : qa || qb;
    U.uHasQ.value = q ? 1 : 0;
    if (q) U.uH.value.copy(homography(q));
    const showGood = f > BACK;
    U.uSite.value = showGood ? good : bad;
    // the live page is still (the globe waits, frozen) so copying it a few times a second is plenty,
    // and every frame only in the last stretch where it fills the window
    if (showGood && live && (p > .9 || t - lastLive > .3)) { good.needsUpdate = true; lastLive = t; }

    // framing: cover the window; glide in from further back; then push into the screen until it fills the window
    const W = innerWidth, H = innerHeight, A = meta.w / meta.h;
    // cover on wide screens; on a phone fit the laptop's width (a little overscan) and let the dark room run above and below
    let iw = W / H < 1 ? W * 1.3 : W / H > A ? W : H * A, ih = iw / A;
    const glide = ease(seg(p, 0, .18)), breathe = 1 + .006 * Math.sin(t * .5) * (1 - seg(p, .74, .9));
    let s = (.7 + .3 * glide) * breathe;
    const k = ease3(seg(p, .74, .955));
    const qc = [(Q0[0][0] + Q0[2][0]) / 2, (Q0[0][1] + Q0[2][1]) / 2], qw = Q0[1][0] - Q0[0][0], qh = Q0[3][1] - Q0[0][1];
    const sEnd = Math.max(W / (qw * iw), H / (qh * ih)) * 1.002;
    s = s * Math.pow(sEnd / s, k);                                         // zoom in log space feels even
    const fx = .5 + (qc[0] - .5) * k, fy = .5 + (qc[1] - .5) * k;           // drift the focus onto the screen
    // the site keeps the window's shape on the screen, so it is never squashed and lands exactly at the end
    const sa = (qw * iw) / (qh * ih), wa = W / H;
    if (showGood) U.uFit.value.set(Math.min(1, wa / sa), Math.min(1, sa / wa)); else U.uFit.value.set(1, 1);
    U.uImg.value.set(iw * s, ih * s);
    U.uOff.value.set(W / 2 - fx * iw * s, H / 2 - fy * ih * s);
    U.uEnd.value = ease(seg(p, .9, .955));                                  // last stretch: exactly the page, pixel for pixel
    U.uDim.value = .94 + .06 * k;

    onProgress && onProgress(p);
    const h = ease(seg(p, .95, .99));
    if (cue) cue.style.opacity = 1 - seg(p, 0, .05);
    if (mark) mark.style.opacity = 1 - seg(p, .74, .8);
    const handed = h > .98;
    onHandoff(h, handed !== wasHanded ? (wasHanded = handed, true) : false, handed);
    canvas.style.visibility = h >= 1 ? 'hidden' : 'visible';
    if (h >= 1) return;
    renderer.render(scene, cam);
  })();
}
