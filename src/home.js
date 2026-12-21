import { boot, $, $$, reduce, clamp, setSound, blip, whoosh, wa } from './core.js';
import { initRealbook } from './realbook.js';
import { createWorld, LEG, TRACK_VH } from './world.js';
import { createDarkroom } from './darkroom.js';
import { createRefine, STEPS } from './refine.js';
import { createWork } from './views.js';
import { founderObject } from './founderObj.js';

boot({ current: 'index.html', footer: false, field: false });

/* ---- 1. logo builds itself (first visit in a session) ---- */
const L = $('#loader'), gate = $('#gate');
const firstVisit = !sessionStorage.getItem('onyx:seen');
function runLoader(done) {
  const slots = $$('.slot i', L), count = $('.count', L), final = ['O', 'N', 'Y', 'X'], lockAt = [900, 1250, 1600, 1950];
  const G = 'ABCDEFGHJKLNOPRSTUVXYZ0123456789&#';
  let t = 0, last = performance.now();
  if (reduce) { slots.forEach((s, i) => s.textContent = final[i]); L.classList.add('done', 'up'); return done(); }
  (function tick(now) {
    t += Math.min(120, now - last); last = now;
    slots.forEach((s, i) => {
      if (t < lockAt[i]) s.textContent = G[(Math.random() * G.length) | 0];
      else if (s.textContent !== final[i]) s.textContent = final[i];
    });
    count.textContent = String(Math.min(100, Math.round(t / 22))).padStart(3, '0');
    if (t < 2300) requestAnimationFrame(tick); else { L.classList.add('done'); setTimeout(() => { L.classList.add('up'); done(); }, 450); }
  })(last);
}
if (firstVisit) {
  runLoader(() => {});
  $$('[data-enter]', gate).forEach(b => b.onclick = () => { setSound(b.dataset.enter === '1'); whoosh(.7); gate.classList.add('gone'); sessionStorage.setItem('onyx:seen', '1'); });
} else { L.remove(); gate.remove(); }
$('.waGo').href = wa("Hi Onyx, I'd like to talk about a website for my brand.");

/* ---- 2. the scroll is four stretches, one after the other ---- */
const T = { stage: $('#stage'), refine: $('#refineT'), dark: $('#darkT'), world: $('#worldT') };
const VH = { refine: 1.4, dark: 7.2, world: TRACK_VH + 1 };
const sizeTracks = () => Object.entries(VH).forEach(([k, v]) => T[k].style.height = `${Math.round(v * innerHeight)}px`);
sizeTracks(); addEventListener('resize', sizeTracks);
const prog = k => clamp((scrollY - T[k].offsetTop) / (T[k].offsetHeight - innerHeight));
const inside = k => scrollY >= T[k].offsetTop - 1 && scrollY < T[k].offsetTop + T[k].offsetHeight - innerHeight + 1;
const DARK_IN = .3;                          // the first part of the dark stretch flies into the globe; the rest walks the gallery

await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
const room = createDarkroom($('#dark'));
window.__onyx = { get room() { return room; } };
const globeRoot = $('#globeRoot'), work = createWork(globeRoot);
const refine = createRefine($('#refine'), $('canvas', globeRoot));
const world = await createWorld($('#world'));
refine.draw(0);

/* ---- 3. copy windows: hold at full strength, then go; at most 4vh of travel ---- */
const blocks = $$('[data-win]').map(el => { const [a, b] = el.dataset.win.split(' ').map(Number); return { el, a, b, on: el.dataset.on }; });
function windows() {
  for (const B of blocks) {
    const tr = T[B.on], raw = (scrollY - tr.offsetTop) / (tr.offsetHeight - innerHeight);
    const v = B.on === 'stage' ? prog('stage') : raw >= -.001 ? raw : -1;   // unclamped, so a block ends when its stretch does
    const r = B.b > 1 ? .03 : Math.min(.06, (B.b - B.a) * .3);
    let o = v < B.a || v > B.b ? 0 : Math.min(1, (v - B.a) / r, (B.b - v) / r);
    if (B.a === 0 && v >= 0) o = Math.min(1, (B.b - v) / r);
    if (B.on === 'stage' && scrollY > T.stage.offsetTop + T.stage.offsetHeight) o = 0;
    const t = B.b > B.a ? clamp((v - B.a) / (B.b - B.a)) : 0;
    B.el.style.opacity = o.toFixed(3); B.el.style.transform = `translateY(${(2 - 4 * t).toFixed(2)}vh)`;
    B.el.style.visibility = o > .01 ? 'visible' : 'hidden'; B.el.classList.toggle('live', o > .5);
    $$('a,button', B.el).forEach(x => x.tabIndex = o > .5 ? 0 : -1);
  }
}

/* ---- 4. who is on top: the laptop, the page being refined, the v1 globe, the dark room, or the closing world ---- */
const refineCanvas = $('#refine'), darkCanvas = $('#dark'), stepTag = $('.stepTag span'), wwd = $('.whatwedo'), stepP = $('.stepTag');
let calmUntil = 0, handed = false, rp = 0, playAt = 0, doneAt = 0;
// once the camera is inside the laptop, the cursor refines the page on its own; the page holds still meanwhile
function startRefine() {
  if (playAt || rp >= 1) return;
  // arriving from further down (the map, a reload, the back button): the page is already refined
  if (reduce || scrollY > T.refine.offsetTop + innerHeight * .5) { rp = 1; doneAt = performance.now() - 1e4; return; }
  playAt = performance.now(); document.documentElement.classList.add('locked');
}
const REFINE_MS = 6500;
function layers() {
  const now = performance.now();
  if (playAt && rp < 1) { rp = clamp((now - playAt) / REFINE_MS); if (rp >= 1) { doneAt = now; document.documentElement.classList.remove('locked'); calmUntil = now + 600; } }
  refine.draw(rp);
  const shown = handed ? (rp < 1 ? 1 : 1 - clamp((now - doneAt) / 600)) : 0;
  refineCanvas.style.opacity = shown.toFixed(3);
  wwd.classList.toggle('on', handed && playAt > 0 && rp < .15);
  const step = handed && STEPS.find(([, a, b]) => rp >= a && rp < b); stepTag.textContent = step ? step[0] : ''; stepP.classList.toggle('on', !!step);
  document.body.classList.toggle('refining', handed && rp < 1);
  // the v1 globe, then the camera flies into it as the lights go down
  const d = scrollY < T.dark.offsetTop ? 0 : prog('dark'), kIn = ease3(clamp(d / DARK_IN));
  const gOn = handed && rp >= 1 ? 1 - shown : 0;
  globeRoot.style.opacity = (gOn * (1 - clamp((kIn - .55) / .4))).toFixed(3);
  globeRoot.style.transform = `scale(${(1 + kIn * kIn * 3.2).toFixed(4)})`;
  globeRoot.style.filter = kIn > .01 ? `brightness(${(1 - kIn * .85).toFixed(3)})` : '';
  globeRoot.style.pointerEvents = gOn > .5 && kIn < .05 ? 'auto' : 'none';
  const w = scrollY < T.world.offsetTop ? -1 : prog('world');
  room.set(1, clamp((d - DARK_IN) / (1 - DARK_IN)), clamp((d - DARK_IN * .8) / (DARK_IN * .5)));
  darkCanvas.style.opacity = (w < 0 ? clamp((kIn - .35) / .5) : 1 - clamp(w / .06)).toFixed(3);
  darkCanvas.style.pointerEvents = w < 0 && kIn > .95 ? 'auto' : 'none';
  world.set(Math.max(0, w));
  document.body.classList.toggle('inDark', kIn > .6 && w < .03);
}
const ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ---- 5. the dark gallery: point, bob, click to bring a project forward, scroll through it ---- */
const cap = $('.focusCap'), tag = $('.torchTag');
let focused = null, q = 0, savedY = 0;
function openProject(g) {
  if (!g || focused) return;
  focused = g; q = 0; savedY = scrollY; room.focus(g); blip(660, .1, 'sine', .04);
  $('.meta', cap).textContent = g.p.kind; $('h2', cap).textContent = g.p.name; $('.line', cap).textContent = g.p.line;
  $('.fcProject', cap).href = `project.html?p=${g.p.id}`; $('.fcDemo', cap).href = `demo/${g.p.id}.html`;
  cap.hidden = false; requestAnimationFrame(() => cap.classList.add('on'));
  document.documentElement.classList.add('locked'); document.body.classList.add('focusing'); tag.classList.remove('on');
  $('.fcBack', cap).focus({ preventScroll: true });
}
function closeProject() {
  if (!focused) return;
  focused = null; room.unfocus(); cap.classList.remove('on'); setTimeout(() => { if (!focused) cap.hidden = true; }, 500);
  document.documentElement.classList.remove('locked'); document.body.classList.remove('focusing'); scrollTo(0, savedY); calmUntil = performance.now() + 1200;
}
function advance(dq) {
  if (!focused) return;
  q = clamp(q + dq, -.08, 1.001); room.pass(Math.max(0, q));
  cap.style.opacity = (1 - clamp((q - .55) / .3)).toFixed(3);
  if (q >= 1 || q <= -.08) closeProject();
}
darkCanvas.addEventListener('click', e => openProject(room.pick(e.clientX, e.clientY) || room.hovered));
addEventListener('wheel', e => { if (playAt && rp < 1) { e.preventDefault(); return; } if (focused) { e.preventDefault(); advance(e.deltaY / (innerHeight * 3.2)); } else if (performance.now() < calmUntil) e.preventDefault(); }, { passive: false });
let ty = null;
addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', e => { if (playAt && rp < 1) { e.preventDefault(); return; } if (!focused || ty == null) return; e.preventDefault(); advance((ty - e.touches[0].clientY) / (innerHeight * 2.4)); ty = e.touches[0].clientY; }, { passive: false });
addEventListener('keydown', e => {
  if (!focused) return;
  const k = { ArrowDown: .1, PageDown: .25, ' ': .25, ArrowUp: -.1, PageUp: -.25 }[e.key];
  if (e.key === 'Escape') { closeProject(); e.preventDefault(); } else if (k != null) { advance(k); e.preventDefault(); }
});
$('.fcBack', cap).onclick = closeProject;
addEventListener('pointermove', e => {
  const on = !focused && room.hovered && e.pointerType === 'mouse' && document.body.classList.contains('inDark');
  tag.classList.toggle('on', !!on);
  if (on) tag.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 16}px)`;
});

/* ---- 5b. the founder: the page writes itself as you scroll, the signature draws, the O drops through ---- */
const fObj = founderObject($('#founderObj')), fWords = [];
$$('.founderFull .writes p').forEach(p => { p.innerHTML = p.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); fWords.push(...$$('.w', p)); });
const sig = $('.sigText'), fBox = $('.founderFull');
function founder() {
  const w = scrollY < T.world.offsetTop ? -1 : (scrollY - T.world.offsetTop) / (T.world.offsetHeight - innerHeight);
  const f = clamp((w - LEG.founder[0]) / (LEG.founder[1] - LEG.founder[0]));
  const on = w > LEG.founder[0] - .02 && w < LEG.founder[1] + .02;
  fObj.set(f, on);
  const n = Math.floor(clamp((f - .08) / .62) * fWords.length);
  fWords.forEach((el, i) => el.classList.toggle('on', i < n || reduce));
  const s = clamp((f - .7) / .16); sig.style.strokeDashoffset = (1400 * (1 - s)).toFixed(0); sig.style.fill = `rgba(14,15,20,${clamp((s - .7) / .3).toFixed(3)})`;
  // on a phone the page is taller than the screen: it rises as the words arrive
  if (innerWidth < 760) fBox.style.marginTop = `${(-clamp((f - .2) / .6) * Math.max(0, fBox.scrollHeight - innerHeight + 150)).toFixed(0)}px`;
}

/* ---- 6. the map ---- */
const route = $$('.route [data-go]'), bar = $('.routeBar b');
const go = { stage: () => 0, refine: () => T.refine.offsetTop + 2, dark: () => T.dark.offsetTop + DARK_IN * (T.dark.offsetHeight - innerHeight) * 1.1,
  pull: () => T.world.offsetTop + .2 * (T.world.offsetHeight - innerHeight), founder: () => T.world.offsetTop + .55 * (T.world.offsetHeight - innerHeight), close: () => document.documentElement.scrollHeight };
function map() {
  const w = prog('world'), inW = scrollY >= T.world.offsetTop;
  const at = scrollY < T.refine.offsetTop ? 'stage' : scrollY < T.dark.offsetTop ? 'refine' : !inW ? 'dark' : w < LEG.founder[0] ? 'pull' : w < LEG.close[0] ? 'founder' : 'close';
  route.forEach(b => b.setAttribute('aria-current', String(b.dataset.go === at)));
  bar.style.setProperty('--k', (scrollY / (document.documentElement.scrollHeight - innerHeight)).toFixed(4));
}
route.forEach(b => b.onclick = () => { closeProject(); scrollTo({ top: go[b.dataset.go](), behavior: reduce ? 'auto' : 'smooth' }); });

/* ---- 7. the pull: a handle over the old café site; drag it left and the new site wipes in ---- */
const handle = $('.pullHandle'), pullCopy = $('.pullCopy'), say = $('.pullSay', pullCopy), open = $('.pullOpen', pullCopy), pullH = $('h2', pullCopy);
let dragging = false, done = false;
function setPull(v) {
  v = clamp(v); world.pull(v); handle.setAttribute('aria-valuenow', Math.round(v * 100));
  if (v > .9 && !done) { done = true; world.pull(1); blip(880, .12, 'sine', .04); pullH.textContent = 'Same café. New website.'; say.textContent = 'Ember & Oat, rebuilt by Onyx.'; open.tabIndex = 0; pullCopy.classList.add('fixed'); }
  if (v < .02 && done) { done = false; pullH.textContent = 'Most small brands still look like this.'; say.textContent = 'Drag the handle to fix it.'; pullCopy.classList.remove('fixed'); }
}
function placeHandle() {
  const w = prog('world'), on = scrollY >= T.world.offsetTop && w > LEG.pull[0] + .08 && w < LEG.pull[1] + .005;
  handle.classList.toggle('on', on); if (!on) return;
  const r = world.pullRect(), k = world.pulled;
  handle.style.transform = `translate(${(r.r - (r.r - r.l) * k).toFixed(1)}px, ${((r.t + r.b) / 2).toFixed(1)}px)`;
  handle.style.setProperty('--h', `${(r.b - r.t).toFixed(0)}px`); handle.dataset.l = r.l; handle.dataset.r = r.r;
}
handle.addEventListener('pointerdown', e => { dragging = true; handle.setPointerCapture(e.pointerId); handle.classList.add('grab'); e.preventDefault(); });
handle.addEventListener('pointermove', e => { if (!dragging) return; const l = +handle.dataset.l, r = +handle.dataset.r; setPull((r - e.clientX) / (r - l)); });
const letGo = () => { if (!dragging) return; dragging = false; handle.classList.remove('grab'); if (!done) setPull(world.pulled > .5 ? 1 : 0); };
handle.addEventListener('pointerup', letGo); handle.addEventListener('pointercancel', letGo);
handle.addEventListener('keydown', e => { const s = { ArrowLeft: .1, ArrowRight: -.1, Home: -1, End: 1 }[e.key]; if (s != null) { setPull(world.pulled + s); e.preventDefault(); } });

/* ---- 8. the laptop: real footage; its screen shows the unfinished page, and the camera flies into it ---- */
const LEAD = .2, YIKES = [.085, .185], PAUSES = [null, [.405, .495], [.625, .715]], lines = $$('.pause span');
initRealbook({
  canvas: $('#gl'), stage: T.stage, live: refineCanvas, lead: LEAD,
  onProgress(p) {
    PAUSES.forEach((w, i) => {
      const [a, b] = w || YIKES, v = w ? p : prog('stage'), k = (v - a) / (b - a), el = lines[i], vin = clamp(k / .3), vout = clamp((k - .7) / .3);
      el.style.transform = `translateY(${(k < 0 ? 110 : k > 1 ? -110 : (1 - vin) * 110 - vout * 110).toFixed(1)}%)`; el.style.opacity = k < 0 || k > 1 ? 0 : 1;
    });
  },
  onHandoff(h, changed, isHanded) { if (changed) { handed = isHanded; document.body.classList.toggle('handed', handed); if (handed) startRefine(); layers(); } },
});

function tick() { if (!focused) { windows(); layers(); map(); founder(); } }
addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
(function loop() { requestAnimationFrame(loop); placeHandle(); if (!focused) layers(); })();
tick();
