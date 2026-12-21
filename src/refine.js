// "This is what we do": a rough first draft of the Onyx homepage, and a cursor that refines it,
// one decision at a time, until it is the real homepage with the globe. Drawn in a 2D canvas so the
// laptop screen in the intro can show the same unfinished page before the camera flies in.
import { clamp } from './core.js';

const ease = t => t * t * (3 - 2 * t);
const ease3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const mixC = (a, b, k) => `rgb(${[0, 1, 2].map(i => Math.round(mix(a[i], b[i], k))).join(',')})`;

// the steps, as stretches of the refine track: [name, start, end]
export const STEPS = [['Type', .08, .25], ['Grid', .25, .42], ['Colour', .42, .58], ['The globe', .58, .76], ['Details', .76, .93]];

export function createRefine(canvas, globe) {
  const g = canvas.getContext('2d');
  let W = 1, H = 1, dpr = 1;
  const size = () => { dpr = Math.min(devicePixelRatio, 2); W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; };
  size(); addEventListener('resize', size);
  const SERIF = '"Times New Roman", Times, serif', SANS = '"Geist", system-ui, sans-serif', MONO = '"Geist Mono", monospace';

  function txt(s, x, y, size, font, weight, color, align = 'left', track = 0) {
    g.font = `${weight} ${size}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
    if ('letterSpacing' in g) g.letterSpacing = `${track * size}px`; g.fillText(s, x, y);
    return g.measureText(s).width;
  }
  function cursorAt(x, y, press) {
    g.save(); g.translate(x, y); const s = 1.25 * (1 - press * .12); g.scale(s, s);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 22); g.lineTo(6, 16.5); g.lineTo(10.5, 26); g.lineTo(14, 24.4); g.lineTo(9.6, 15.2); g.lineTo(17, 15.2); g.closePath();
    g.fillStyle = '#0e0f14'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    if (press > 0) { g.beginPath(); g.arc(x, y, 8 + press * 26, 0, 7); g.strokeStyle = `rgba(43,54,255,${(1 - press) * .7})`; g.lineWidth = 2; g.stroke(); }
  }

  // r: progress through the refine track, 0 (first draft) to 1 (the real homepage)
  function draw(r) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const port = W < H, pad = Math.max(16, Math.min(34, W * .024));
    const kType = ease(seg(r, .14, .22)), kGrid = ease3(seg(r, .31, .40)), kCol = ease(seg(r, .48, .56)), kGlobe = ease(seg(r, .64, .74)), kDet = ease(seg(r, .82, .9));
    // page
    g.fillStyle = mixC([255, 255, 255], [238, 240, 246], kCol); g.fillRect(0, 0, W, H);
    // grid lines flash while things snap into place
    const flash = Math.sin(Math.PI * seg(r, .27, .44));
    if (flash > .01) { g.strokeStyle = `rgba(43,54,255,${.22 * flash})`; g.lineWidth = 1; const cw = (W - 2 * pad) / 12; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(pad + i * cw, 0); g.lineTo(pad + i * cw, H); g.stroke(); } }

    // logo: a serif "Onyx Web Design" becomes the ONYX® wordmark, then settles into the nav corner
    const logoX = mix(port ? 14 : 30, pad, kGrid), logoY = mix(port ? 34 : 40, 46, kGrid);
    g.globalAlpha = 1 - kType; const lw = txt('Onyx Web Design', logoX, logoY, port ? 22 : 30, SERIF, 700, mixC([20, 20, 200], [14, 15, 20], kCol));
    g.fillRect(logoX, logoY + 13, lw * (1 - kType), 2); g.globalAlpha = kType;
    txt('ONYX®', logoX, logoY, 22, SANS, 700, '#0e0f14', 'left', -.04); g.globalAlpha = 1;

    // nav: underlined links, then pills (the details step)
    const links = port ? ['Home', 'Contact'] : ['Home', 'About Us', 'Our Work', 'Contact Us'];
    g.globalAlpha = 1 - kDet;
    let nx = W - pad - (port ? 120 : 380) + mix(-40, 0, kGrid);
    links.forEach(s => { const w = txt(s, nx, mix(42, 46, kGrid), mix(17, 13, kType), kType > .5 ? SANS : SERIF, 500, mixC([20, 20, 200], [14, 15, 20], kCol)); if (kCol < .9) g.fillRect(nx, mix(42, 46, kGrid) + 10, w, 1.5); nx += w + 18; });
    g.globalAlpha = kDet;
    const pill = (x, w, fill, label, color) => { g.beginPath(); g.roundRect(x, 26, w, 40, 20); g.fillStyle = fill; g.fill(); txt(label, x + w / 2, 46, 12, SANS, 600, color, 'center', .04); };
    pill(W - pad - 118, 118, '#fff', 'MENU  ••', '#0e0f14'); pill(W - pad - 118 - 10 - 140, 140, '#0e0f14', "LET'S TALK  •", '#fff');
    g.globalAlpha = 1;

    // the headline: shouting, centred, red, then quiet, and it becomes the hint at the foot of the globe
    const hY = mix(port ? H * .17 : H * .2, H - 40, kDet), hS = mix(port ? 30 : 46, 12, kDet);
    const hText = kDet > .5 ? 'DRAG THE GLOBE · SCROLL TO OPEN IT' : 'Welcome To Our Website!!!';
    g.globalAlpha = kDet > .5 ? (kDet - .5) * 2 * .7 : 1 - kDet * 2;
    txt(hText, mix(port ? W * .5 : W * .46, W / 2, kGrid), hY, kDet > .5 ? 12 : hS, kType > .5 ? SANS : SERIF, kType > .5 ? 600 : 700, kDet > .5 ? '#0e0f14' : mixC([210, 20, 20], [14, 15, 20], kCol), 'center', kDet > .5 ? .05 : 0);
    g.globalAlpha = 1;

    // the picture: a grey placeholder box, off to one side, that moves to the middle and becomes the globe
    const bw = mix(port ? W * .7 : W * .3, port ? W * .8 : H * .62, kGrid), bh = mix(port ? H * .3 : H * .38, port ? W * .8 : H * .62, kGrid);
    const bx = mix(port ? W * .1 : W * .1, (W - bw) / 2, kGrid), by = mix(port ? H * .3 : H * .36, (H - bh) / 2 + (port ? 0 : 8), kGrid);
    if (kGlobe < 1) {
      g.globalAlpha = 1 - kGlobe;
      g.fillStyle = mixC([205, 205, 205], [221, 224, 232], kCol); g.fillRect(bx, by, bw, bh);
      g.strokeStyle = 'rgba(120,120,120,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by + bh); g.moveTo(bx + bw, by); g.lineTo(bx, by + bh); g.stroke();
      txt('IMAGE HERE', bx + bw / 2, by + bh / 2, 18, kType > .5 ? SANS : SERIF, 700, '#666', 'center'); g.globalAlpha = 1;
    }
    if (kGlobe > 0 && globe.width) { g.globalAlpha = kGlobe; g.drawImage(globe, 0, 0, W, H); g.globalAlpha = 1; }

    // clutter that the details step clears away
    if (kDet < 1) {
      g.globalAlpha = 1 - kDet;
      const cx = port ? 14 : W * .62, cy = port ? H * .7 : H * .42;
      g.fillStyle = '#ffe14a'; g.fillRect(cx, cy, port ? W - 28 : W * .26, 46); txt('🚧 Site under construction 🚧', cx + 14, cy + 23, 16, SERIF, 700, '#222');
      txt('You are visitor no. 004213', cx + (port ? 0 : 6), cy + 82, 15, SERIF, 400, mixC([20, 20, 200], [80, 80, 90], kCol));
      txt('Best viewed in Internet Explorer', cx + (port ? 0 : 6), cy + 108, 13, SERIF, 400, '#777');
      g.globalAlpha = 1;
    }

    // the cursor travels to each thing it is about to change, and clicks
    const T = [ // [arrive, x, y]
      [.0, W * .6, H * .62], [.13, logoX + 60, logoY], [.29, bx + bw * .5, by + bh * .5], [.31, bx + bw * .5, by + bh * .5],
      [.40, W / 2, H / 2], [.47, W * .82, H * .18], [.62, W / 2, H / 2], [.80, port ? W * .5 : W * .72, port ? H * .72 : H * .44], [.93, W - pad - 60, 46], [1.1, W - pad - 60, 46],
    ];
    if (r < .97) {
      let i = 1; while (i < T.length - 1 && T[i][0] < r) i++;
      const [ta, xa, ya] = T[i - 1], [tb, xb, yb] = T[i], k = ease3(seg(r, ta + .02, tb));
      const press = [.14, .31, .48, .64, .82].reduce((m, c) => Math.max(m, 1 - Math.abs(r - c) / .015), 0);
      g.globalAlpha = 1 - seg(r, .93, .97); cursorAt(mix(xa, xb, k), mix(ya, yb, k), clamp(press)); g.globalAlpha = 1;
    }
  }
  return { draw, canvas };
}
