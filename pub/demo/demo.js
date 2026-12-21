// shared by the four demo sites: entrances as things come into view, the Onyx badge
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  window.demoWatch = () => document.querySelectorAll('.rise:not(.in)').forEach(el => reduce ? el.classList.add('in') : io.observe(el));
  window.demoWatch();
  // a slim strip at the very top says whose demo this is, without sitting on top of anything
  const b = document.createElement('a'); b.className = 'onyxBadge'; b.dataset.ui = ''; b.href = '../work.html';
  b.innerHTML = '<span>A demo site by Onyx®, the web studio.</span> <span>Back to Onyx <span aria-hidden="true">↗</span></span>'; document.body.prepend(b);
})();
