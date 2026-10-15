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

// Pigments: each zone draws its strokes from a small family, so a block is
// never one flat tone (BLUEPRINT §5: vary colour per layer).
const LADRILLOS = ['#b0603f', '#a44f32', '#c4703f', '#c98a52', '#b86a5a', '#8f4a33'];
const VERDES = ['#6f8a5b', '#5d7a4c', '#86a067', '#4f6b4a'];
const CERRO = ['#7f93a3', '#6a8296', '#8aa36b', '#6f8a5b', '#a3b4b8'];

// ── Deterministic randomness ────────────────────────────────────────────────
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}
function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}
const pick = (rand, list) => list[Math.floor(rand() * list.length)];

// ── Watercolour brushwork ───────────────────────────────────────────────────
// A stroke is a flat-brush mark: a long rectangle along the street grid,
// deformed by recursive midpoint displacement (Tyler Hobbs) and stacked in
// 10–16 translucent layers. On top: a darker rim where pigment pools as it
// dries, and a few dry-brush streaks that read as bristles.

function deform(points, depth, rand, cap) {
  let pts = points;
  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      next.push(a);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const sd = Math.min(len, cap) * 0.13 * ((a.spread + b.spread) / 2);
      next.push({
        x: (a.x + b.x) / 2 + gauss(rand) * sd,
        y: (a.y + b.y) / 2 + gauss(rand) * sd,
        spread: ((a.spread + b.spread) / 2) * (0.75 + rand() * 0.5),
      });
    }
    pts = next;
  }
  return pts;
}

function rotated(cx, cy, len, wid, ang, rand) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [[-len / 2, -wid / 2], [len / 2, -wid / 2], [len / 2, wid / 2], [-len / 2, wid / 2]].map(([x, y]) => ({
    x: cx + x * c - y * s,
    y: cy + x * s + y * c,
    spread: 0.35 + rand() * 1.1,
  }));
}

const path = (poly) => `M${poly.map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)}`).join('L')}Z`;

function stroke(cx, cy, len, wid, ang, color, rand) {
  const base = deform(rotated(cx, cy, len, wid, ang, rand), 3, rand, wid * 1.4);
  let out = '';
  const layers = 10 + Math.floor(rand() * 7);
  for (let i = 0; i < layers; i++) {
    const op = (0.045 + rand() * 0.05).toFixed(3);
    out += `<path d="${path(deform(base, 2, rand, wid))}" fill="${color}" fill-opacity="${op}"/>`;
  }
  // Pigment pooling at the edge of the dried stroke.
  out += `<path d="${path(base)}" fill="none" stroke="${color}" stroke-opacity="${(0.16 + rand() * 0.12).toFixed(2)}" stroke-width="${(5 + rand() * 7).toFixed(1)}" filter="url(#borde)"/>`;
  // Dry-brush streaks along the stroke.
  const streaks = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < streaks; i++) {
    const off = (rand() - 0.5) * wid * 0.7;
    const sl = len * (0.35 + rand() * 0.5);
    const sx = cx - Math.sin(ang) * off + Math.cos(ang) * (rand() - 0.5) * len * 0.3;
    const sy = cy + Math.cos(ang) * off + Math.sin(ang) * (rand() - 0.5) * len * 0.3;
    const streak = deform(rotated(sx, sy, sl, 6 + rand() * 12, ang + gauss(rand) * 0.02, rand), 2, rand, 30);
    out += `<path d="${path(streak)}" fill="${color}" fill-opacity="${(0.12 + rand() * 0.14).toFixed(2)}"/>`;
  }
  return out;
}

/** Cover a zone with loose rows of strokes, leaving paper between some. */
function brushZone([x0, y0, x1, y1], palette, seed, { len = 520, wid = 150, vertical = false, density = 0.82 } = {}) {
  const rand = rng(seed);
  let out = '';
  const [along0, along1, across0, across1] = vertical ? [y0, y1, x0, x1] : [x0, x1, y0, y1];
  const ang0 = vertical ? Math.PI / 2 : 0;
  for (let across = across0 + wid * 0.4; across < across1; across += wid * (0.62 + rand() * 0.18)) {
    let along = along0 - len * 0.25 * rand();
    while (along < along1) {
      const l = len * (0.6 + rand() * 0.8);
      if (rand() < density) {
        const cx = vertical ? across : along + l / 2;
        const cy = vertical ? along + l / 2 : across;
        out += stroke(cx, cy, l, wid * (0.8 + rand() * 0.5), ang0 + gauss(rand) * 0.035, pick(rand, palette), rand);
      }
      along += l * (0.75 + rand() * 0.25);
    }
  }
  return out;
}

// Zones in plan pixels (plate 19): the three rows of new blocks, the green
// ecological axis (horizontal street and the vertical spine) and the hill.
function planSvg() {
  const washes = [
    brushZone([1700, 790, 4470, 1450], LADRILLOS, 11),
    brushZone([2960, 1480, 4470, 2240], LADRILLOS, 23),
    brushZone([2720, 2280, 4470, 3010], LADRILLOS, 37),
    brushZone([1620, 1405, 4490, 1515], VERDES, 41, { len: 700, wid: 110, density: 0.95 }),
    brushZone([2640, 1460, 2960, 3030], VERDES, 53, { len: 520, wid: 140, vertical: true, density: 0.95 }),
    brushZone([1900, 40, 4350, 700], CERRO, 67, { len: 640, wid: 170, density: 0.7 }),
  ].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}" height="${PH}">
  <defs>
    <filter id="borde" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="grano" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="4" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.7 1.12" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in"/>
    </filter>
  </defs>
  <g filter="url(#grano)" style="mix-blend-mode:multiply">${washes}</g>
  <image href="${PLAN}" x="0" y="0" width="${PW}" height="${PH}" opacity="0.85"/>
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
