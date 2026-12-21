// Shared behaviour for every Onyx page: cursor, sounds, letter roll, magnetic buttons,
// grain-on-click, scroll-linked text reveal, water-dive page transitions, contact footer.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
document.documentElement.classList.add('js');

export const WHATSAPP_NUMBER = ''; // placeholder: your WhatsApp number with country code, e.g. 919800000000
export const wa = text => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
export const EMAIL = 'hello@onyx.studio'; // placeholder
export const INSTAGRAM = 'https://www.instagram.com/'; // placeholder

export const PROJECTS = [
  { id: 'northward', name: 'Northward', kind: 'Streetwear', imgs: ['northward-hoodie', 'northward-street'],
    line: 'A drop page where the hoodie scrolls in like a film, sizes and stock live beside it.',
    more: 'Night shots from the street, sequenced as the visitor scrolls. Countdown, release and sold-out states for every limited run.' },
  { id: 'halcyon', name: 'Halcyon', kind: 'Lifestyle', imgs: ['halcyon-bottle', 'halcyon-hands'],
    line: 'One serum, one calm page, and a routine builder that picks the order for you.',
    more: 'Texture close-ups that open as you reach each step of the routine.' },
  { id: 'ember', name: 'Ember & Oat', kind: 'Café', imgs: ['ember-coffee', 'ember-interior'],
    line: 'Menu, mornings and table booking on a single page that smells of toast.',
    more: 'The café before opening, used as the booking backdrop. The menu reads well on a phone at the table.' },
  { id: 'fade', name: 'Fade House', kind: 'Salon', imgs: ['fade-chair', 'fade-tools'],
    line: 'Services and live slot booking in two taps, red and white like the pole.',
    more: 'Every service shown with the tools it takes, and a slot picker that lands in WhatsApp.' },
];
export const NICHES = ['All', 'Streetwear', 'Lifestyle', 'Café', 'Salon'];
export const projectById = id => PROJECTS.find(p => p.id === id) || PROJECTS[0];

/* ---------------- shell: cursor, grain, water, svg filter ---------------- */
function shell() {
  document.body.insertAdjacentHTML('afterbegin', `
<div id="cursor" aria-hidden="true"><i><em></em></i><span></span></div>
<div id="progress" aria-hidden="true"></div>
<p id="timer" aria-hidden="true"><b>00:00</b> on this page</p>
<canvas id="grain" aria-hidden="true"></canvas>
<div id="grow" hidden><img alt=""></div>`);
}

/* ---------------- sound ---------------- */
let ac = null, soundOn = sessionStorage.getItem('onyx:sound') === '1';
export function setSound(on) {
  soundOn = on; sessionStorage.setItem('onyx:sound', on ? '1' : '0');
  if (on && !ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  $$('[data-sound]').forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); });
}
export function blip(f = 660, d = 0.05, type = 'sine', v = 0.04) {
  if (!soundOn) return; if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f * 1.5, ac.currentTime + d);
  g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(1e-4, ac.currentTime + d);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
}
export function whoosh(dur = 0.5) {
  if (!soundOn) return; if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  const n = ac.sampleRate * dur, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  f.type = 'bandpass'; f.frequency.setValueAtTime(300, ac.currentTime); f.frequency.exponentialRampToValueAtTime(2600, ac.currentTime + dur);
  g.gain.value = 0.09; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start();
}

/* ---------------- cursor ---------------- */
export const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
let cursorEl, cursorLbl;
export function cursorTag(text) {
  if (!cursorEl) return;
  if (text) { cursorLbl.textContent = text; cursorEl.classList.add('tag'); } else cursorEl.classList.remove('tag');
}
const ICONS = {
  // small line icons that sit inside the cursor, one per page
  work: '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  pricing: '<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/></svg>',
  studio: '<svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 7l3 3"/></svg>',
  contact: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  project: '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>',
};
function initCursor() {
  cursorEl = $('#cursor'); cursorLbl = $('#cursor span');
  const icon = ICONS[document.body.dataset.cursorIcon];
  if (icon) { $('em', cursorEl).innerHTML = icon; cursorEl.classList.add('icon'); }
  let cx = pointer.x, cy = pointer.y;
  addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  // press: squish + a ring that ripples out from the click point
  addEventListener('pointerdown', e => {
    cursorEl.classList.add('press');
    const r = document.createElement('b'); r.className = 'ring'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    document.body.appendChild(r); setTimeout(() => r.remove(), 650);
  }, true);
  addEventListener('pointerup', () => cursorEl.classList.remove('press'), true);
  const TEXTY = 'p,h1,h2,h3,li,dd,dt,blockquote,pre,.lede,.body';
  document.addEventListener('mouseover', e => {
    const t = e.target.closest('a,button,label,input,textarea,select,[data-cursor]');
    cursorEl.classList.toggle('link', !!t);
    // over plain reading text the cursor becomes a thin text bar
    cursorEl.classList.toggle('text', !t && !!e.target.closest(TEXTY) && !e.target.closest('[data-no-text-cursor]'));
    if (t && t.dataset.cursor) cursorTag(t.dataset.cursor);
  });
  document.addEventListener('mouseout', e => { const t = e.target.closest('[data-cursor]'); if (t) cursorTag(null); });
  (function raf() { cx += (pointer.x - cx) * 0.2; cy += (pointer.y - cy) * 0.2; cursorEl.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(raf); })();
}

/* ---------------- letter roll (K95 technique: every letter has a top and a bottom copy) ---------------- */
export function rollify(el) {
  const txt = el.textContent; el.textContent = '';
  const wrap = document.createElement('span'); wrap.className = 'roll';
  const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = txt; el.appendChild(sr);
  wrap.setAttribute('aria-hidden', 'true');
  [...txt].forEach((c, i) => {
    const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i);
    const ch = c === ' ' ? '&nbsp;' : c.replace('&', '&amp;').replace('<', '&lt;');
    s.innerHTML = `<b>${ch}</b><b>${ch}</b>`; wrap.appendChild(s);
  });
  el.appendChild(wrap);
}

/* ---------------- magnetic ---------------- */
export function magnetic(el) {
  const inner = el.querySelector('.in'), k = el.classList.contains('talk') ? 0.18 : 0.32;
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${x * k}px,${y * k}px)`; if (inner) inner.style.transform = `translate(${x * k * .5}px,${y * k * .5}px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; if (inner) inner.style.transform = ''; });
  el.addEventListener('pointerenter', () => blip(600, 0.05));
}

/* ---------------- grain: a short burst on every click ---------------- */
function initGrain() {
  const c = $('#grain'), S = 256, g = document.createElement('canvas'); g.width = g.height = S;
  const x = g.getContext('2d'), img = x.createImageData(S, S);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0); c.width = c.height = 1; c.style.background = `url(${g.toDataURL()})`;
  let t; addEventListener('pointerdown', () => { c.classList.add('flash'); clearTimeout(t); t = setTimeout(() => c.classList.remove('flash'), 140); }, true);
}

/* ---------------- scroll-linked text reveal ---------------- */
function splitLines(el) {
  const words = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', el.textContent.trim()); el.textContent = '';
  const spans = words.map(w => { const s = document.createElement('span'); s.textContent = w + ' '; el.appendChild(s); return s; });
  const lines = []; let top = null;
  spans.forEach(s => { if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
  el.innerHTML = lines.map((l, i) => `<span class="ln" aria-hidden="true" style="--l:${i}"><span>${l.join('')}</span></span>`).join('');
}
export function initReveal(root = document) {
  const els = $$('[data-reveal]', root).filter(e => !e.dataset.split);
  els.forEach(e => { e.dataset.split = 1; splitLines(e); });
  const lines = $$('[data-reveal] .ln', root);
  const upd = () => {
    const vh = innerHeight;
    lines.forEach(ln => {
      const r = ln.getBoundingClientRect(), st = parseFloat(ln.style.getPropertyValue('--l')) * 0.03 * vh;
      const p = reduce ? 1 : clamp((vh * 0.96 - r.top - st) / (vh * 0.22));
      ln.style.setProperty('--p', p.toFixed(3));
      if (ln.parentElement.classList.contains('block')) { ln.style.setProperty('--s', (p < .5 ? p * 2 : (1 - p) * 2).toFixed(3)); ln.style.setProperty('--o', p < .5 ? 'left' : 'right'); }
    });
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
}

/* ---------------- page change, rebuilt from Lusion's ----------------
   Lusion: the page shrinks into an L-shaped window on black, the window fades to white,
   a tiny white L waits while LOADING scrambles beside it, then the L grows back, the white
   melts into the new page, and the window keeps growing (and turning) until the black is gone.
   Onyx does the same with an O. Inside the giant O, we are looking through the band of the ring. */
const RING = 'M-50 0a50 56 0 1 0 100 0a50 56 0 1 0 -100 0zM-30 0a30 38 0 1 0 60 0a30 38 0 1 0 -60 0z';
const SMALL = .5, ROT_OUT = [-22, -8], ROT_IN = [-8, 12];
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function ozSvg() {
  let s = $('#oz'); if (s) return s;
  document.body.insertAdjacentHTML('beforeend', `<svg id="oz" aria-hidden="true"><defs><mask id="ozMask" maskUnits="userSpaceOnUse"><rect class="mAll" fill="#fff"/><path class="mRing" fill="#000" fill-rule="evenodd" d="${RING}"/></mask></defs><rect class="ozBlack" mask="url(#ozMask)"/><path class="ozWhite" fill-rule="evenodd" d="${RING}"/></svg><p id="ozLoad" aria-hidden="true">LOADING</p>`);
  return $('#oz');
}
const ozBig = () => Math.hypot(innerWidth, innerHeight) / 14;          // the ring's band (20 units wide) more than covers the screen
function ozDraw(s, rot, white) {
  const svg = ozSvg(), W = innerWidth, H = innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  // zoom about a point inside the band (the left side of the O), so a huge O means "looking through the band"
  // the band point stays pinned near the middle of the screen; at the small size the whole O sits centred
  const t = `translate(${W / 2} ${H / 2}) rotate(${rot}) translate(${-40 * SMALL} 0) scale(${s}) translate(40 0)`;
  $$('.mAll,.ozBlack', svg).forEach(r => { r.setAttribute('width', W); r.setAttribute('height', H); });
  $('.mRing', svg).setAttribute('transform', t);
  const w = $('.ozWhite', svg); w.setAttribute('transform', t); w.style.opacity = white;
}
const lerpLog = (a, b, k) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * k);
let scramble = 0;
function loading(on) {
  const el = $('#ozLoad'); if (!el) return; el.classList.toggle('on', on); clearInterval(scramble);
  if (!on) return; const word = 'LOADING', G = '█▓▒░#%&@$?!';
  let n = 0; scramble = setInterval(() => { n++; el.textContent = [...word].map((ch, i) => i < n / 2 % (word.length + 4) ? ch : G[(Math.random() * G.length) | 0]).join(''); }, 55);
}
export function diveOut(onCovered) {
  if (reduce) return onCovered();
  const svg = ozSvg(); svg.classList.add('on'); whoosh(.7); blip(220, .35, 'sine', .03);
  const B = ozBig(), t0 = performance.now(), D = 950;
  (function f(now) {
    const t = clamp((now - t0) / D), e = ease(t);
    ozDraw(lerpLog(B, SMALL, e), ROT_OUT[0] + (ROT_OUT[1] - ROT_OUT[0]) * e, clamp((t - .35) / .5));
    if (t < 1) requestAnimationFrame(f);
    else { loading(true); setTimeout(onCovered, 60); }
  })(t0);
}
function diveIn() {
  const svg = ozSvg(); svg.classList.add('on'); ozDraw(SMALL, ROT_IN[0], 1);
  document.documentElement.classList.remove('dived');
  loading(true);
  const go = () => {
    loading(false); blip(440, .3, 'sine', .03);
    const B = ozBig(), t0 = performance.now(), D = 1000;
    (function f(now) {
      const t = clamp((now - t0) / D), e = ease(t);
      ozDraw(lerpLog(SMALL, B * 1.15, e), ROT_IN[0] + (ROT_IN[1] - ROT_IN[0]) * e, 1 - clamp((t - .12) / .4));
      if (t < 1) requestAnimationFrame(f); else svg.classList.remove('on');
    })(t0);
  };
  // wait for fonts and the first pictures, like Lusion waits for its scene, but never for long
  Promise.race([Promise.all([document.fonts.ready, new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))]), new Promise(r => setTimeout(r, 800))]).then(() => setTimeout(go, 120));
}
function initTransitions() {
  if (sessionStorage.getItem('onyx:dive') === '1') { sessionStorage.removeItem('onyx:dive'); diveIn(); }
  else document.documentElement.classList.remove('dived');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download') || a.dataset.noDive !== undefined) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    e.preventDefault();
    diveOut(() => { sessionStorage.setItem('onyx:dive', '1'); location.href = url.href; });
  });
  addEventListener('pageshow', e => { if (e.persisted && $('#oz')) { $('#oz').classList.remove('on'); loading(false); } });
}

/* ---------------- picture grows into the page ---------------- */
export function growInto(src, rect, href) {
  // every page change zooms through the O, starting from the middle of what was clicked
  diveOut(() => { sessionStorage.setItem('onyx:dive', '1'); location.href = href; });
}

/* ---------------- footer: copy email, live time, wordmark ---------------- */
function initFooter() {
  const ft = $('footer.end'); if (!ft) return;
  const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const c = $('.clock', ft); const tick = () => c.textContent = fmt.format(new Date()) + ' IST'; tick(); setInterval(tick, 1000);
  $$('[data-copy]', ft).forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) { /* clipboard blocked: still show feedback */ }
    b.classList.add('done'); blip(990, .08); setTimeout(() => b.classList.remove('done'), 1400);
  });
  const wm = $('.wordmark', ft);
  new IntersectionObserver(([en]) => { if (en.isIntersecting) { wm.classList.add('in'); whoosh(1); } }, { threshold: .3 }).observe(wm);
}
export function footerHTML() {
  return `<footer class="end" aria-label="Contact">
  <p class="endLine">Small brands deserve to be seen.</p>
  <a class="talk mag" href="${wa('Hi Onyx, I would like to start a project.')}" target="_blank" rel="noopener" data-cursor="WhatsApp"><span class="in">Let's talk <span class="ar" aria-hidden="true">→</span></span></a>
  <dl class="endRow">
    <div><dt>Email</dt><dd><button class="copy rollhost" data-copy="${EMAIL}" data-cursor="Copy"><span data-roll>${EMAIL}</span><span class="pop" aria-live="polite">Copied</span></button></dd></div>
    <div><dt>Studio time · India</dt><dd class="clock">--:--</dd></div>
    <div><dt>Instagram</dt><dd><a class="rollhost" href="${INSTAGRAM}" target="_blank" rel="noopener"><span data-roll>DM the studio</span></a></dd></div>
  </dl>
  <nav class="sitemap" aria-label="All pages">
    <ul><li>Studio</li><li><a href="work.html">Work</a></li><li><a href="studio.html">Studio</a></li><li><a href="founder.html">Founder</a></li></ul>
    <ul><li>Websites for</li><li><a href="for-cafes.html">Cafés</a></li><li><a href="for-salons.html">Salons and barbers</a></li><li><a href="for-streetwear.html">Streetwear</a></li><li><a href="for-lifestyle.html">Lifestyle brands</a></li></ul>
    <ul><li>Start</li><li><a href="start.html">Start a project</a></li><li><a href="faq.html">FAQ</a></li><li><a href="contact.html">Contact</a></li></ul>
    <ul><li>Small print</li><li><a href="privacy.html">Privacy</a></li><li><a href="terms.html">Terms</a></li></ul>
  </nav>
  <div class="legal"><span>© 2026 Onyx® · Independent web design studio, India</span><span>Concept work shown is self-initiated</span></div>
  <div class="wordmark" aria-hidden="true"><span style="--i:0">O</span><span style="--i:1">N</span><span style="--i:2">Y</span><span style="--i:3">X<sup>®</sup></span></div>
</footer>`;
}
export function navHTML(current) {
  const l = (href, label) => `<li><a href="${href}" class="rollhost"${current === href ? ' aria-current="page"' : ''}><span data-roll>${label}</span><i aria-hidden="true"></i></a></li>`;
  return `<nav class="nav" aria-label="Main">
  <a href="index.html" class="logo rollhost" aria-label="Onyx home"><span data-roll>ONYX®</span></a>
  <div class="navR">
    <button class="pill round" data-sound aria-label="Sound off"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span></button>
    <a href="start.html" class="pill dark rollhost"${current === 'start.html' ? ' aria-current="page"' : ''}><span data-roll>Let's talk</span><b class="dot" aria-hidden="true"></b></a>
    <button class="pill rollhost" aria-expanded="false" aria-controls="menuCards" data-menu><span data-roll>Menu</span><b class="dots" aria-hidden="true"></b></button>
  </div>
  <div class="menuCards" id="menuCards">
    <ul class="mc mcLinks">${l('index.html', 'Home')}${l('work.html', 'Work')}${l('founder.html', 'Founder')}${l('faq.html', 'FAQ')}${l('contact.html', 'Contact')}</ul>
    <a class="mc mcStart" href="start.html"><b>Start a project</b><span>Four quick steps. I reply on WhatsApp within a day.</span><em aria-hidden="true">→</em></a>
    <a class="mc mcDark" href="demo/ember.html"><span>Live demo sites</span><em aria-hidden="true">↗</em></a>
  </div>
</nav>`;
}

/* ---------------- reactive grid background ---------------- */
export function gridBackground() {
  const c = document.createElement('canvas'); c.className = 'gridbg'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const g = c.getContext('2d'); let w, h, dpr, sx = -999, sy = -999, inside = false;
  const size = () => { dpr = Math.min(devicePixelRatio, 2); w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr; };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', () => inside = true); document.addEventListener('pointerleave', () => inside = false);
  const GAP = 46, R = 180;
  const warp = (x, y) => { const dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy); if (d > R || !inside) return [x, y, 0]; const k = (1 - d / R) ** 2; return [x + dx / (d + 1e-3) * k * 34, y + dy / (d + 1e-3) * k * 34, k]; };
  (function loop(t) {
    requestAnimationFrame(loop);
    sx += (pointer.x - sx) * .15; sy += (pointer.y - sy) * .15;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    if (inside) { const gr = g.createRadialGradient(sx, sy, 0, sx, sy, R * 1.2); gr.addColorStop(0, 'rgba(43,54,255,.08)'); gr.addColorStop(1, 'rgba(43,54,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    const off = (scrollY * .35) % GAP, wave = (t || 0) / 1000;
    const line = pts => { for (let i = 1; i < pts.length; i++) { const [x0, y0, k0] = pts[i - 1], [x1, y1, k1] = pts[i]; g.strokeStyle = `rgba(14,15,20,${.045 + Math.max(k0, k1) * .3})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } };
    g.lineWidth = 1;
    for (let x = 0; x <= w + GAP; x += GAP) { const p = []; for (let y = 0; y <= h; y += 14) p.push(warp(x + Math.sin(y / 120 + wave) * 2, y)); line(p); }
    for (let y = -off; y <= h + GAP; y += GAP) { const p = []; for (let x = 0; x <= w; x += 14) p.push(warp(x, y + Math.sin(x / 120 + wave) * 2)); line(p); }
  })();
}

/* ---------------- scroll progress + time on page ---------------- */
function initProgress() {
  const bar = $('#progress'), tm = $('#timer b'), t0 = Date.now();
  const upd = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`; };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); tm.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000);
}

/* ---------------- boot ---------------- */
export function boot({ current = '', footer = true, ribbon = false, field = true } = {}) {
  import('./effects.js').then(m => { m.liquidCursor(); if (field) m.lightField(); });
  shell();
  // the ribbon only runs through the story pages, and only where there is room beside the text
  if (ribbon && innerWidth >= 900) import('./ribbon.js').then(m => m.ribbon());
  if (!$('nav.nav')) document.body.insertAdjacentHTML('afterbegin', navHTML(current));
  // once the page moves under it, the nav gets a quiet backing so it never sits on top of text
  const nav = $('.nav'); if (nav) { const f = () => nav.classList.toggle('scrolled', scrollY > 30); addEventListener('scroll', f, { passive: true }); f(); }
  if (footer && !$('footer.end')) document.body.insertAdjacentHTML('beforeend', footerHTML());
  initCursor(); initGrain(); initTransitions(); initFooter(); initProgress();
  $$('[data-roll]').forEach(rollify);
  $$('.rollhost').forEach(h => h.addEventListener('mouseenter', () => blip(520 + Math.random() * 120, .04, 'triangle', .025)));
  $$('.mag').forEach(magnetic);
  $$('[data-sound]').forEach(b => { b.classList.toggle('on', soundOn); b.onclick = () => { setSound(!soundOn); blip(880); }; });
  const mb = $('[data-menu]'); if (mb) { mb.onclick = () => { const o = document.documentElement.toggleAttribute('data-menu'); mb.setAttribute('aria-expanded', o); blip(o ? 640 : 420); }; document.addEventListener('pointerdown', e => { if (document.documentElement.hasAttribute('data-menu') && !e.target.closest('.menuCards') && !mb.contains(e.target)) mb.click(); }, true); addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.hasAttribute('data-menu')) { mb.click(); mb.focus(); } }); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.hasAttribute('data-menu')) mb.click(); });
  document.fonts.ready.then(() => initReveal()); setTimeout(() => initReveal(), 1500);
}
