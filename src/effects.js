// Two quiet site-wide effects. Both skip touch-only devices' pointer parts and respect reduced motion.
import { reduce } from './core.js';

/* A liquid trail behind the cursor: a ribbon of ink that thickens with speed and drains away. */
export function liquidCursor() {
  if (reduce || !matchMedia('(pointer: fine)').matches) return;
  const c = document.createElement('canvas'); c.className = 'inkTrail'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
  const g = c.getContext('2d'); let W, H, dpr;
  const size = () => { dpr = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; };
  size(); addEventListener('resize', size);
  const pts = []; let mx = -99, my = -99, x = -99, y = -99;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (x < -50) { x = mx; y = my; } });
  (function loop() {
    requestAnimationFrame(loop);
    // the ink lags the pointer a little, like something with weight
    const px = x, py = y; x += (mx - x) * .35; y += (my - y) * .35;
    const v = Math.hypot(x - px, y - py);
    if (v > .3) pts.push({ x, y, r: Math.min(34, 7 + v * .9), life: 1 });
    for (const p of pts) p.life -= .028;
    while (pts.length && pts[0].life <= 0) pts.shift();
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (pts.length < 2) return;
    // one smooth stroke through the points; each segment as wide as the ink still left there
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], l = b.life * b.life;
      g.strokeStyle = '#2b36ff'; g.lineWidth = b.r * l * (.4 + .6 * b.life);   // solid ink; the canvas itself is see-through, so overlaps don't bead
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); g.lineTo(b.x, b.y); g.stroke();
    }
  })();
}

/* The background on the light pages: soft light that drifts and leans toward the pointer,
   with fine dust floating in it that moves out of the pointer's way. */
export function lightField() {
  const c = document.createElement('canvas'); c.className = 'lightField'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const g = c.getContext('2d'); let W, H, dpr;
  const size = () => { dpr = Math.min(devicePixelRatio, 1.5); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; };
  size(); addEventListener('resize', size);
  const glows = [[.2, .25, '#c9cfff'], [.8, .3, '#dfe3f3'], [.55, .8, '#d4dcff'], [.1, .85, '#e8eaf2']].map(([x, y, col], i) => ({ x, y, col, s: .5 + i * .27 }));
  const dust = Array.from({ length: Math.round(Math.min(160, innerWidth / 9)) }, () => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, r: .6 + Math.random() * 1.4, a: .15 + Math.random() * .35, ph: Math.random() * 6.28 }));
  let mx = .5, my = .5, sx = .5, sy = .5, t = 0, near = false;
  addEventListener('pointermove', e => { mx = e.clientX / W; my = e.clientY / H; near = true; });
  (function loop() {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    t += reduce ? 0 : .004; sx += (mx - sx) * .04; sy += (my - sy) * .04;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#eef0f6'; g.fillRect(0, 0, W, H);
    for (const o of glows) {
      const x = (o.x + Math.sin(t * o.s + o.y * 5) * .08 + (sx - .5) * .12) * W, y = (o.y + Math.cos(t * o.s * .8 + o.x * 4) * .07 + (sy - .5) * .1) * H;
      const r = Math.max(W, H) * .42, gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, o.col); gr.addColorStop(1, 'rgba(238,240,246,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    // a faint lift of light right under the pointer
    if (near) { const gr = g.createRadialGradient(sx * W, sy * H, 0, sx * W, sy * H, 260); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    for (const p of dust) {
      const dx = p.x - sx, dy = (p.y - sy) * H / W, d = Math.hypot(dx, dy);
      if (near && d < .09 && !reduce) { const f = (.09 - d) / .09 * .0009; p.vx += dx / (d + 1e-4) * f; p.vy += dy / (d + 1e-4) * f; }
      p.vx *= .94; p.vy *= .94; p.x += p.vx + (reduce ? 0 : Math.sin(t * 2 + p.ph) * .00008); p.y += p.vy - (reduce ? 0 : .00006);
      if (p.y < -.02) p.y = 1.02; if (p.x < -.02) p.x = 1.02; if (p.x > 1.02) p.x = -.02;
      g.fillStyle = `rgba(30,36,80,${p.a})`; g.beginPath(); g.arc(p.x * W, p.y * H, p.r, 0, 6.29); g.fill();
    }
  })();
}
