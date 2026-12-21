import { boot, $, $$, PROJECTS, projectById, wa, gridBackground, initReveal, blip, pointer, reduce, magnetic, rollify } from './core.js';
const page = document.body.dataset.page;

/* ================= project ================= */
if (page === 'project') {
  const p = projectById(new URLSearchParams(location.search).get('p'));
  const i = PROJECTS.indexOf(p), next = PROJECTS[(i + 1) % PROJECTS.length];
  const FEATURES = {
    Streetwear: [['Drop page', 'Countdown, release and sold-out states for each limited run.'], ['Product pages', 'One page per piece, the photography doing the selling.'], ['WhatsApp ordering', 'Size and colour land in your chat, ready to confirm.']],
    Lifestyle: [['Routine builder', 'Pick your skin type, get the order to use things in.'], ['Product pages', 'Texture close-ups that open as you scroll.'], ['Online store', 'Cart and checkout that match the brand.']],
    'Café': [['Menu', 'Easy to update, readable on a phone at the table.'], ['Table booking', 'Pick a time on the page, confirmed on WhatsApp.'], ['The room', 'Photos of the space so people know the vibe before they come.']],
    Salon: [['Services', 'Every service with its time, price and the tools it takes.'], ['Slot booking', 'Two taps to pick a slot, lands in WhatsApp.'], ['Team', 'Who cuts, what they are known for.']],
  };
  document.title = `${p.name} · Onyx®`;
  $('main').innerHTML = `
  <header class="pHero">
    <img src="img/${p.imgs[0]}.webp" alt="${p.name} concept, ${p.kind.toLowerCase()}" class="pHeroImg" data-par>
    <div class="pHeroShade"></div>
    <div class="pHeroText wrap"><p class="kicker">${p.kind} · Concept</p><h1 class="h1 pTitle"><span>${p.name}</span></h1></div>
  </header>
  <section class="band pIntro">
    <p class="kicker">The idea</p>
    <p class="h2" data-reveal>${p.line}</p>
    <p class="body" data-reveal>${p.more}</p>
  </section>
  <section class="pBig"><img src="img/${p.imgs[1]}.webp" alt="" data-par></section>
  <section class="band">
    <p class="kicker">What the site does</p>
    <ol class="feat">${FEATURES[p.kind].map(([h, d], k) => `<li><span class="fn">0${k + 1}</span><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
    <p class="note">A self-initiated concept. The live demo site for this niche is being built next.</p>
    <a class="btn solid mag" href="${wa(`Hi Onyx, I run a ${p.kind.toLowerCase()} brand and liked the ${p.name} concept.`)}" target="_blank" rel="noopener"><span class="in">Want one like this?</span></a>
  </section>
  <a class="pNext" href="project.html?p=${next.id}" data-cursor="Next">
    <span class="kicker">Next concept</span><span class="h1">${next.name}</span>
    <img src="img/${next.imgs[0]}.webp" alt="">
  </a>`;
  // arriving from "picture grows": the hero is already full screen, so no water on top
  if (sessionStorage.getItem('onyx:grow')) { sessionStorage.removeItem('onyx:grow'); document.documentElement.classList.remove('dived'); }
  boot({ current: 'work.html' });
  requestAnimationFrame(() => document.body.classList.add('in'));
  const par = $$('[data-par]');
  addEventListener('scroll', () => par.forEach(im => { const r = im.parentElement.getBoundingClientRect(); im.style.transform = `translateY(${(-r.top * .18).toFixed(1)}px) scale(1.12)`; }), { passive: true });
}

/* ================= studio ================= */
if (page === 'studio') {
  gridBackground();
  boot({ current: 'studio.html', ribbon: true });
  const st = $('#trail'); let lx = 0, ly = 0, n = 0;
  const imgs = PROJECTS.flatMap(p => p.imgs);
  const drop = (x, y, sound) => {
    if (Math.hypot(x - lx, y - ly) < Math.min(90, st.clientWidth * .16)) return; lx = x; ly = y;
    const im = document.createElement('img'); im.src = `img/${imgs[n++ % imgs.length]}.webp`; im.alt = '';
    im.style.left = x + 'px'; im.style.top = y + 'px'; im.style.rotate = (Math.random() * 10 - 5) + 'deg';
    st.appendChild(im); setTimeout(() => im.remove(), 1000); if (sound && n % 2) blip(500 + Math.random() * 300, .03, 'sine', .015);
  };
  let idle = true, seen = false;
  st.addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); idle = false; drop(e.clientX - r.left, e.clientY - r.top, true); });
  st.addEventListener('pointerleave', () => idle = true);
  // with no pointer on it (and on phones, where nobody hovers) the box draws its own slow loop, so it is never an empty frame
  new IntersectionObserver(([en]) => seen = en.isIntersecting).observe(st);
  if (!reduce) (function auto(t) {
    requestAnimationFrame(auto);
    if (!idle || !seen) return;
    const w = st.clientWidth, h = st.clientHeight, a = t / 1100;
    drop(w / 2 + Math.sin(a) * w * .34, h / 2 + Math.sin(a * 2) * h * .26, false);
  })(0);
}

/* ================= contact ================= */
if (page === 'contact') {
  gridBackground();
  boot({ current: 'contact.html' });
}
