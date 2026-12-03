// Verifica el contraste AA del texto secundario en el CSS compilado:
// - existen --papel, --papel-2, --tinta, --tinta-2 y --tinta-3;
// - --tinta-3 y --tinta-2 alcanzan 4,5:1 sobre ambas superficies de papel;
// - jerarquía de luminancia: L(tinta) < L(tinta-2) < L(tinta-3);
// - el valor anterior #8a857e ya no aparece.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const cssText = () => {
  const hojas = walk(dist)
    .filter((p) => p.endsWith('.css'))
    .map((p) => readFileSync(p, 'utf8'));
  const inline = walk(dist)
    .filter((p) => p.endsWith('.html'))
    .flatMap((p) => [
      ...readFileSync(p, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g),
    ])
    .map((m) => m[1]);
  return [...hojas, ...inline].join('\n');
};

const css = cssText();

const token = (nombre) => {
  const m = css.match(new RegExp(`${nombre}\\s*:\\s*(#[0-9a-f]{3,8})`, 'i'));
  return m ? m[1].toLowerCase() : null;
};

const valores = {
  '--papel': token('--papel'),
  '--papel-2': token('--papel-2'),
  '--tinta': token('--tinta'),
  '--tinta-2': token('--tinta-2'),
  '--tinta-3': token('--tinta-3'),
};

for (const [nombre, valor] of Object.entries(valores)) {
  if (!valor) errors.push(`CSS: falta ${nombre}`);
}

const canal = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const luminancia = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => canal(parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contraste = (a, b) => {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
};

const fmt = (n) => n.toFixed(2);

let cPapel = null;
let cPapel2 = null;
if (valores['--tinta-3'] && valores['--papel'] && valores['--papel-2']) {
  cPapel = contraste(valores['--tinta-3'], valores['--papel']);
  cPapel2 = contraste(valores['--tinta-3'], valores['--papel-2']);
  if (cPapel < 4.5) errors.push(`--tinta-3 sobre --papel: ${fmt(cPapel)}:1 (< 4,5:1)`);
  if (cPapel2 < 4.5) errors.push(`--tinta-3 sobre --papel-2: ${fmt(cPapel2)}:1 (< 4,5:1)`);
}
if (valores['--tinta-2'] && valores['--papel'] && valores['--papel-2']) {
  const r1 = contraste(valores['--tinta-2'], valores['--papel']);
  const r2 = contraste(valores['--tinta-2'], valores['--papel-2']);
  if (r1 < 4.5) errors.push(`--tinta-2 sobre --papel: ${fmt(r1)}:1 (< 4,5:1)`);
  if (r2 < 4.5) errors.push(`--tinta-2 sobre --papel-2: ${fmt(r2)}:1 (< 4,5:1)`);
}
if (valores['--tinta'] && valores['--tinta-2'] && valores['--tinta-3']) {
  const [l1, l2, l3] = [valores['--tinta'], valores['--tinta-2'], valores['--tinta-3']].map(luminancia);
  if (!(l1 < l2 && l2 < l3)) errors.push('jerarquía: L(--tinta) < L(--tinta-2) < L(--tinta-3) no se cumple');
}
if (/#8a857e/i.test(css)) errors.push('CSS: el valor anterior #8a857e sigue presente');

if (errors.length) {
  console.error(`verify-contraste: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(
  `verify-contraste: OK (--tinta-3 ${fmt(cPapel)}:1 en papel, ${fmt(cPapel2)}:1 en papel-2)`,
);
