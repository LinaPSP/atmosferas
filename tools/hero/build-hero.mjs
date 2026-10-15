// Hero of the home page: Lina's urban plan (portfolio plate 19) with the
// procedural watercolour under the new blocks (BLUEPRINT §5): the plan is
// the norm, the wash is the atmosphere. Rendered offline and deterministic,
// so the browser pays nothing. Same technique as the LinkedIn banner.
//
//   node tools/hero/build-hero.mjs
//     reads  source/laminas/19/img01.png         (gitignored extraction)
//     writes source/_hero/planta-acuarela.png    (2400 px wide, gitignored)
//   then:  cd tools && uv run python -m hero_webp  (or the one-liner in README)
//
// Needs google-chrome on PATH.

import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PLAN = pathToFileURL(join(ROOT, 'source', 'laminas', '19', 'img01.png')).href;
const OUT = join(ROOT, 'source', '_hero');

const PW = 6008;
const PH = 4601;
const PAPEL = '#fbf9f4';
const LADRILLO = '#b0603f';
const EJE_VERDE = '#6f8a5b';
const CIELO = '#7f93a3';

// ── Deterministic randomness ────────────────────────────────────────────────
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

// ── Watercolour: deformed polygons stacked at low opacity (Tyler Hobbs) ─────
/** Recursive midpoint displacement; `spread` is each vertex's own bleed. */
function deform(points, depth, rand) {
  let pts = points;
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      next.push(a);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const sd = Math.min(len, 420) * 0.12 * ((a.spread + b.spread) / 2);
      next.push({
        x: (a.x + b.x) / 2 + gauss(rand) * sd,
        y: (a.y + b.y) / 2 + gauss(rand) * sd,
        spread: (a.spread + b.spread) / 2 * (0.8 + rand() * 0.4),
      });
    }
    pts = next;
  }
  return pts;
}

function rectPolygon([x0, y0, x1, y1], rand) {
  const corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  return corners.map(([x, y]) => ({ x, y, spread: 0.4 + rand() * 1.2 }));
}

/** One wash: a base shape, then `layers` re-deformations at 2–5 % opacity. */
function wash(rect, color, seed, layers = 44) {
  const rand = rng(seed);
  const base = deform(rectPolygon(rect, rand), 3, rand);
  let out = '';
  for (let i = 0; i < layers; i++) {
    const poly = deform(base, 3, rand);
    const d = `M${poly.map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)}`).join('L')}Z`;
    const op = (0.016 + rand() * 0.022).toFixed(3);
    out += `<path d="${d}" fill="${color}" fill-opacity="${op}"/>`;
  }
  return out;
}

// Washes in plan pixels, placed on the new blocks of the revitalisation plan.
const WASHES = [
  { rect: [1700, 800, 4460, 1450], color: LADRILLO, seed: 11 },
  { rect: [2960, 1470, 4460, 2230], color: LADRILLO, seed: 23 },
  { rect: [2720, 2270, 4460, 3010], color: LADRILLO, seed: 37 },
  { rect: [1620, 1430, 4480, 1500], color: EJE_VERDE, seed: 41 },
  { rect: [2650, 1460, 2950, 3020], color: EJE_VERDE, seed: 53 },
  { rect: [1900, 20, 4350, 720], color: CIELO, seed: 67 },
];

/** The plan with its washes, as one SVG in plan coordinates. */
function planSvg() {
  const washes = WASHES.map((w) => wash(w.rect, w.color, w.seed)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}">
  <defs>
    <filter id="grano" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves="4" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.9 1.15" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in"/>
    </filter>
  </defs>
  <g filter="url(#grano)">${washes}</g>
  <image href="${PLAN}" x="0" y="0" width="${PW}" height="${PH}" opacity="0.82"/>
</svg>`;
}


// CSS width of the render; device scale 1.5 gives a 2400 px wide image.
const W = 1600;
const H = Math.round((W * PH) / PW);

mkdirSync(OUT, { recursive: true });
const html = join(OUT, 'hero.html');
writeFileSync(html, `<!doctype html><html><head><meta charset="utf-8"><style>
* { margin: 0; } html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: ${PAPEL}; }
.plano { transform-origin: 0 0; transform: scale(${W / PW}); }
</style></head><body><div class="plano">${planSvg()}</div></body></html>`);
execFileSync('google-chrome', [
  '--headless=new', '--hide-scrollbars', '--disable-gpu', '--allow-file-access-from-files',
  `--window-size=${W},${H}`, '--force-device-scale-factor=1.5',
  '--virtual-time-budget=4000', `--screenshot=${join(OUT, 'planta-acuarela.png')}`, pathToFileURL(html).href,
], { stdio: 'ignore' });
console.log(`hero: ${W * 1.5}×${Math.round(H * 1.5)} → source/_hero/planta-acuarela.png`);
