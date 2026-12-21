// The makeover: the old website sits on top; moving the mouse wipes it away to show the Onyx version.
// The brush grows the longer you keep moving. At 90% it finishes by itself and opens the new site.
import { $, $$, reduce, blip, whoosh, growInto, cursorTag } from './core.js';

const BRANDS = {
  cafe: { before: 'img/ember-before.webp', after: 'img/ember-after.webp', beforeM: 'img/ember-before-m.webp', afterM: 'img/ember-after-m.webp', href: 'demo/ember.html', beforeHref: 'demo/ember-before.html', name: 'Ember & Oat' },
};

export function initMakeover(root) {
  if (!root) return;
  const frame = $('.mkFrame', root), cv = $('canvas', frame), g = cv.getContext('2d'), after = $('.mkAfter', frame);
  const pct = $('.mkPct', root), ring = $('.mkRing circle:last-child', root), hint = $('.mkHint', root);
  const GX = 48, GY = 30; let cells, done = 0, brand, img = new Image(), w = 0, h = 0, dpr = 1, moving = 0, last = null, finishing = false;

  function load(key) {
    // phones get phone-sized screenshots of both sites
    brand = BRANDS[key]; const ph = innerWidth < 760;
    after.src = ph ? brand.afterM : brand.after; img = new Image(); img.onload = reset; img.src = ph ? brand.beforeM : brand.before;
    $('.mkOld', root).href = brand.beforeHref; $('.mkNew', root).href = brand.href;
  }
  function reset() {
    dpr = Math.min(devicePixelRatio, 2); w = frame.offsetWidth; h = frame.offsetHeight;  // its real size, not the scaled one
    cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const a = img.width / img.height, s = w / h > a ? w / img.width : h / img.height; // cover, pinned top-left like the picture under it
    g.drawImage(img, 0, 0, img.width * s, img.height * s);
    cells = new Uint8Array(GX * GY); done = 0; moving = 0; finishing = false; frame.classList.remove('done'); show();
  }
  function show() {
    const p = done / cells.length; pct.textContent = Math.round(p * 100) + '%';
    ring.style.strokeDashoffset = (1 - p) * 113;
  }
  function brush(x, y, r) {
    g.globalCompositeOperation = 'destination-out';
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.65, 'rgba(0,0,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    // count the cells the solid part of the brush has cleared
    const cw = w / GX, ch = h / GY, rr = r * .7;
    for (let j = Math.max(0, ((y - rr) / ch) | 0); j <= Math.min(GY - 1, ((y + rr) / ch) | 0); j++)
      for (let i = Math.max(0, ((x - rr) / cw) | 0); i <= Math.min(GX - 1, ((x + rr) / cw) | 0); i++) {
        const k = j * GX + i, cx = (i + .5) * cw, cy = (j + .5) * ch;
        if (!cells[k] && (cx - x) ** 2 + (cy - y) ** 2 < rr * rr) { cells[k] = 1; done++; }
      }
  }
  function move(e) {
    if (finishing || !cells || !frame.classList.contains('open')) return;
    const r = frame.getBoundingClientRect(), x = (e.clientX - r.left) * w / r.width, y = (e.clientY - r.top) * h / r.height;
    moving = Math.min(1, moving + .012);                      // keep moving and the brush keeps growing
    const rad = Math.min(w, h) * (.07 + moving * .16 + (done / cells.length) * .12);
    if (last) { const d = Math.hypot(x - last[0], y - last[1]), n = Math.ceil(d / (rad * .3)); for (let s = 1; s <= n; s++) brush(last[0] + (x - last[0]) * s / n, last[1] + (y - last[1]) * s / n, rad); }
    else brush(x, y, rad);
    last = [x, y]; show(); hint.classList.add('gone');
    if (done / cells.length >= .9) finish();
  }
  function finish() {
    finishing = true; blip(880, .25, 'sine', .04); whoosh(.6);
    frame.classList.add('done'); pct.textContent = '100%'; ring.style.strokeDashoffset = 0;
    const t0 = performance.now(), cx = last ? last[0] : w / 2, cy = last ? last[1] : h / 2;
    (function grow(now) { // the hole opens to the whole frame
      const k = Math.max(.001, Math.min(1, (now - t0) / (reduce ? 1 : 650)));
      brush(cx, cy, Math.hypot(w, h) * k * 1.1);
      if (k < 1) requestAnimationFrame(grow);
      else setTimeout(() => growInto(brand.after, frame.getBoundingClientRect(), brand.href), reduce ? 0 : 350);
    })(t0);
  }
  frame.addEventListener('pointermove', move);
  frame.addEventListener('pointerleave', () => { last = null; cursorTag(null); });
  frame.addEventListener('pointerenter', () => cursorTag('Reveal'));
  frame.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') frame.setPointerCapture(e.pointerId); });
  frame.style.touchAction = 'pan-y';
  setInterval(() => { moving = Math.max(0, moving - .04); }, 120); // pause and the brush shrinks back
  $('.mkSkip', root).onclick = () => { if (!finishing) { last = [w / 2, h / 2]; finish(); } };
  $$('.mkTabs button', root).forEach(b => b.onclick = () => { if (b.disabled) return; $$('.mkTabs button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); load(b.dataset.b); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(reset, 200); });
  load('cafe');

  // like Lusion's reel: the old site starts as a small rounded card, rises and grows with the scroll,
  // the two words slide apart to make room, and it opens up to fill the screen. Then it is yours to wipe.
  const words = $$('.mkWord', root), ui = $('.mkUI', root);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let cur = 0;
  (function tick() {
    requestAnimationFrame(tick);
    const r = root.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const q = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    cur += (q - cur) * (reduce ? 1 : .14);
    const k = ease(Math.min(1, Math.max(0, (cur + .12) / .62)));    // already a small card when it arrives; fully open by ~half way
    const s0 = innerWidth < 760 ? .62 : .34, s = s0 + (1 - s0) * k;
    frame.style.transform = `translate3d(0,${(1 - k) * 14}vh,0) scale(${s})`;
    frame.style.borderRadius = `${(1 - k) * 28 / s}px`;
    const gap = (innerWidth * s) / 2 + 24;                               // the words sit just outside the card's edges
    if (innerWidth < 760) { words.forEach(wd => wd.style.transform = 'translate(-50%,-50%)'); }  // stacked above and below on phones
    else { words[0].style.transform = `translate(${-gap}px,-50%)`; words[1].style.transform = `translate(${gap}px,-50%)`; }
    words.forEach(wd => wd.style.opacity = 1 - Math.min(1, k * 1.6));
    const open = k > .985;
    if (open !== frame.classList.contains('open')) { frame.classList.toggle('open', open); ui.classList.toggle('on', open); if (open) blip(560, .2, 'sine', .03); }
  })();
}
