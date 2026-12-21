import { boot, $, $$, wa, gridBackground, initReveal, blip, magnetic, rollify } from './core.js';
const page = document.body.dataset.page;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------- niche data ---------------- */
export const NICHE = {
  cafes: {
    title: 'Websites for cafés', short: 'Cafés', kind: 'Café', demo: 'demo/ember.html', demoName: 'Ember & Oat', img: 'img/ember-coffee.webp',
    line: 'People decide where to have coffee on their phone, standing on the street. Your website should make that decision in five seconds.',
    gets: [['A menu people can read at the table', 'Prices, photos and what is new, easy for you to change when the specials do.'], ['Table booking', 'Pick a day and time on the page, confirmed on your WhatsApp.'], ['Open or closed, live', 'The page knows your hours and says so before anyone walks over.'], ['The room, photographed', 'So people know the vibe before they come in.']],  faq: [['Can I change the menu myself?', 'Yes. The menu is one simple file, and I show you how to edit it on handover. Or send me a message and I change it the same day.'], ['Do I need online ordering?', 'Most cafés do better with booking and WhatsApp than with a full ordering system. If you already use Swiggy or Zomato, the site links straight to them.']]
  },
  salons: {
    title: 'Websites for salons and barbers', short: 'Salons', kind: 'Salon', demo: 'demo/fade.html', demoName: 'Fade House', img: 'img/fade-chair.webp',
    line: 'Your chair is only full if people can book it at eleven at night. The site books it for you.',
    gets: [['Every service with its price', 'Time, price and what it includes, so nobody has to call to ask.'], ['Slot booking', 'Pick a barber, pick a free slot, sent to your WhatsApp.'], ['Your team', 'Who cuts, what they are known for, their own work.'], ['Before and after', 'A gallery that shows the craft, not stock photos.']],  faq: [['Does booking connect to my calendar?', 'The standard version sends every booking to WhatsApp. If you use a booking tool already, I can link to it or embed it.'], ['Can each barber have a page?', 'Yes, as an add-on. Each one gets their own page with their work and their slots.']]
  },
  streetwear: {
    title: 'Websites for streetwear', short: 'Streetwear', kind: 'Streetwear', demo: 'demo/northward.html', demoName: 'Northward', img: 'img/northward-hoodie.webp',
    line: 'A drop sells out in the first hour or not at all. The page has to feel like the event.',
    gets: [['Drop pages with a countdown', 'Release time, sizes left and a sold-out state that still looks good.'], ['Product pages that sell', 'Big photography, every size, and the fabric up close.'], ['Cart to WhatsApp', 'Orders land in your chat with size and colour, ready to confirm.'], ['A lookbook', 'Your shoot laid out like a magazine, not a grid of squares.']],  faq: [['Can I take payments on the site?', 'Yes, with Razorpay or Shopify as an add-on. Many brands start with WhatsApp orders and add payments once drops grow.'], ['Will it handle a lot of people at drop time?', 'The site is static and served from a fast network, so a rush of visitors does not slow it down.']]
  },
  lifestyle: {
    title: 'Websites for lifestyle brands', short: 'Lifestyle', kind: 'Lifestyle', demo: 'demo/halcyon.html', demoName: 'halcyon', img: 'img/halcyon-bottle.webp',
    line: 'People buy skincare, candles and coffee with their eyes first. The site has to feel like holding the product.',
    gets: [['Product pages with texture', 'Close-ups that open as you scroll, so people can almost touch it.'], ['A guided chooser', 'A few questions that point each person to the right product.'], ['Story and ingredients', 'Why it is made the way it is, said plainly.'], ['Ordering', 'WhatsApp orders to start, a full store when you are ready.']],  faq: [['Can you write the words too?', 'Yes. I write the copy from a short call with you, in your voice, and you approve every line.'], ['What if I do not have photos yet?', 'I can plan a simple shoot list, or start with what you have and swap in better photos later.']]
  },
};

/* ---------------- shared: accordion ---------------- */
function accordion(root) {
  $$('details', root).forEach(d => {
    const s = $('summary', d);
    s.addEventListener('click', e => {
      e.preventDefault(); blip(d.open ? 420 : 640, .05);
      if (d.open) { d.classList.add('closing'); setTimeout(() => { d.open = false; d.classList.remove('closing'); }, 380); }
      else d.open = true;
    });
  });
}

/* ================= FAQ ================= */
if (page === 'faq') {
  const Q = {
    'Price and payment': [
      ['How much does a website cost?', 'Every brand needs something different, so I quote each project after a short chat. <a href="start.html">Tell me about yours</a> and I send a clear quote within a day.'],
      ['How do I pay?', 'Half to start, half before the site goes live. UPI or bank transfer, with a proper invoice.'],
      ['Are there monthly fees?', 'No fee to me. You pay a small yearly fee for your own domain, and hosting for most sites is free.'],
    ],
    'Time and process': [
      ['How long does it take?', 'A launch site takes about a week. Brand sites take two to three weeks, immersive sites four to six. The slowest part is usually waiting for photos and words.'],
      ['What do you need from me?', 'Your logo, a few photos, and twenty minutes on a call to tell me about the brand. I write the rest and you approve it.'],
      ['How many changes can I ask for?', 'Two full rounds of changes at the design stage, and small fixes after launch for two weeks. Nobody gets stuck with something they do not like.'],
    ],
    'After launch': [
      ['Can I update the site myself?', 'Menus, prices and photos are easy to change, and I show you how. For bigger changes, message me.'],
      ['Will people find me on Google?', 'Every site is built to be found: fast, readable by search engines, and set up with Google Business. Ranking still takes time and reviews.'],
      ['What if something breaks?', 'Message me on WhatsApp. Fixes for anything I built are free for the first three months.'],
    ],
  };
  $('#faqList').innerHTML = Object.entries(Q).map(([g, qs]) => `<section class="faqGroup"><h2 class="faqG">${g}</h2>${qs.map(([q, a]) => `<details class="qa"><summary><span>${q}</span><i aria-hidden="true"></i></summary><div class="ans"><p>${a}</p></div></details>`).join('')}</section>`).join('');
  accordion($('#faqList'));
  const f = $('#faqFind');
  f.addEventListener('input', () => {
    const v = f.value.trim().toLowerCase(); let n = 0;
    $$('.qa').forEach(d => { const hit = !v || d.textContent.toLowerCase().includes(v); d.hidden = !hit; if (hit) n++; });
    $$('.faqGroup').forEach(g => g.hidden = !$$('.qa:not([hidden])', g).length);
    $('#faqNone').hidden = n > 0;
  });
  gridBackground(); boot({ current: 'faq.html' });
}

/* ================= niche ================= */
if (page === 'niche') {
  const n = NICHE[document.body.dataset.niche];
  document.title = `${n.title} · Onyx®`;
  $('main').innerHTML = `
  <header class="pageHead nicheHead"><p class="kicker">For ${n.short.toLowerCase()}</p><h1 class="h1" data-reveal>${n.title}</h1><p class="lede" data-reveal>${n.line}</p>
    <div class="ctaRow"><a class="btn lime mag" href="start.html?niche=${n.kind}"><span class="in">Start your site</span></a><a class="btn ghost rollhost" href="${n.demo}" data-cursor="Open"><span data-roll>See the demo</span></a></div></header>
  <section class="band nicheGets"><h2 class="h2" data-reveal>What you get</h2><ol class="gets">${n.gets.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol></section>
  <section class="band nicheDemo"><a class="demoBig" href="${n.demo}" data-cursor="Open demo"><img src="${n.img}" alt="${n.demoName}, a sample ${n.short.toLowerCase()} site" loading="lazy"><span class="demoCap"><b>${n.demoName}</b><span>A working sample site. Click around, book, order.</span></span></a></section>
  <section class="band nichePkg"><div><h2 class="h2" data-reveal>How it usually goes</h2><p class="lede">Most are ready in two to three weeks, and every quote comes after a short chat about your place.</p><a class="rollhost under" href="start.html?niche=${n.kind}"><span data-roll>Get your quote</span></a></div>
    <div class="faqMini">${n.faq.map(([q, a]) => `<details class="qa"><summary><span>${q}</span><i aria-hidden="true"></i></summary><div class="ans"><p>${a}</p></div></details>`).join('')}</div></section>
  <section class="band nicheEnd"><p class="statement" data-reveal>Your ${n.kind === 'Café' ? 'café' : n.short.toLowerCase() === 'salons' ? 'salon' : 'brand'} already has the hard part: people who love it. Let's make sure everyone else can find it.</p><a class="btn solid mag" href="start.html?niche=${n.kind}"><span class="in">Start your site</span></a></section>`;
  accordion($('main'));
  gridBackground(); boot({ current: '' });
}

/* ================= start a project (brief form) ================= */
if (page === 'start') {
  const KINDS = ['Café', 'Salon', 'Streetwear', 'Lifestyle', 'Something else'];
  const PKGS = [['launch', 'One page', 'Everything on a single page, live in about a week'], ['brand', 'A few pages', 'Menu, booking or ordering, ready in two to three weeks'], ['immersive', 'Something bigger', 'Motion, 3D and a signature moment'], ['unsure', 'Not sure yet', 'We will work it out together']];
  const ADDS = ['Online payments', 'Booking', 'Copywriting', 'Photography plan', 'Logo refresh', 'Hindi version'];
  const WHEN = ['As soon as possible', 'In a month', 'In two or three months', 'Just exploring'];
  const q = new URLSearchParams(location.search);
  const st = { kind: KINDS.includes(q.get('niche')) ? q.get('niche') : '', brand: '', link: '', pkg: '', adds: [], when: '', name: '', phone: '', note: '' };
  let step = 0;
  const steps = $$('.step'), total = steps.length;
  const chips = (key, list, multi) => list.map(v => `<button type="button" class="chip" data-k="${key}" data-v="${esc(v)}" aria-pressed="${multi ? st[key].includes(v) : st[key] === v}">${v}</button>`).join('');
  function render() {
    $('#kinds').innerHTML = chips('kind', KINDS);
    $('#pkgs').innerHTML = PKGS.map(([id, nm, d]) => `<button type="button" class="pkgPick" data-k="pkg" data-v="${id}" aria-pressed="${st.pkg === id}"><b>${nm}</b><span>${d}</span></button>`).join('');
    $('#adds').innerHTML = chips('adds', ADDS, true);
    $('#when').innerHTML = chips('when', WHEN);
    $$('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, v = b.dataset.v; blip(600 + Math.random() * 200, .04);
      if (Array.isArray(st[k])) st[k] = st[k].includes(v) ? st[k].filter(x => x !== v) : [...st[k], v]; else st[k] = v;
      render(); check();
    });
  }
  $$('#startBrief input, #startBrief textarea').forEach(i => { i.value = st[i.name] || ''; i.addEventListener('input', () => { st[i.name] = i.value.trim(); check(); }); });
  const ok = () => [st.kind && st.brand, st.pkg, st.when, st.name && /^[+\d\s-]{8,}$/.test(st.phone)][step];
  function check() { if (step === total - 1) $('#preview').textContent = summary(); $('#next').disabled = !ok(); $('#hint').textContent = ok() ? '' : ['Pick what you sell and add your brand name.', 'Pick a size, or choose Not sure yet.', 'When would you like to launch?', 'Add your name and a WhatsApp number.'][step]; }
  function summary() {
    const p = PKGS.find(x => x[0] === st.pkg);
    return `Hi Onyx, I'd like to start a project.\n\nBrand: ${st.brand}${st.link ? ` (${st.link})` : ''}\nWhat we sell: ${st.kind}\nSize: ${p ? p[1] : '-'}${st.adds.length ? `\nAdd-ons: ${st.adds.join(', ')}` : ''}\nTimeline: ${st.when}\nName: ${st.name}\nWhatsApp: ${st.phone}${st.note ? `\n\n${st.note}` : ''}`;
  }
  function go(i) {
    step = i; steps.forEach((s, k) => { s.hidden = k !== step; s.classList.toggle('in', k === step); });
    $('#stepNum').textContent = `Step ${step + 1} of ${total}`; $('#bar').style.transform = `scaleX(${(step + 1) / total})`;
    $('#back').hidden = step === 0; $('#next').innerHTML = step === total - 1 ? '<span class="in">Send on WhatsApp</span>' : '<span class="in">Next</span>';
    if (step === total - 1) $('#preview').textContent = summary();
    check(); const f = $('input, button.chip, button.pkgPick', steps[step]); f && f.focus({ preventScroll: true });
  }
  $('#next').onclick = () => {
    if (!ok()) return;
    if (step < total - 1) return go(step + 1);
    try { sessionStorage.setItem('onyx:brief', JSON.stringify(st)); } catch (e) {}
    window.open(wa(summary()), '_blank', 'noopener'); location.href = 'thanks.html';
  };
  $('#back').onclick = () => go(step - 1);
  $('#startBrief').addEventListener('submit', e => { e.preventDefault(); $('#next').click(); });
  render(); go(0);
  gridBackground(); boot({ current: 'start.html', ribbon: false });
}

/* ================= thank you ================= */
if (page === 'thanks') {
  let b = null; try { b = JSON.parse(sessionStorage.getItem('onyx:brief')); } catch (e) {}
  if (b && b.name) { $('#thx').textContent = `Thank you, ${b.name.split(' ')[0]}.`; $('#thxBrand').textContent = `I'll read the brief for ${b.brand} today and reply on WhatsApp within a day.`; }
  gridBackground(); boot({ current: '', ribbon: false });
}

/* ================= founder, legal, 404 ================= */
if (page === 'founder' || page === 'legal') { boot({ current: page === 'founder' ? 'founder.html' : '', ribbon: page === 'founder' }); }
if (page === '404') {
  const h = $('.big404'); let n = 0;
  h.addEventListener('click', () => { n++; blip(300 + n * 60, .06); h.style.setProperty('--r', (n * 7 % 360) + 'deg'); if (n === 7) h.textContent = 'OK'; });
  gridBackground(); boot({ current: '', ribbon: false });
}
