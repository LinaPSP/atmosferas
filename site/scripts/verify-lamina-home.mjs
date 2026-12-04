// Verifica la lámina de la home en la compilación (spec: una sola lámina
// con cajetín en lugar del carrusel):
// - pliego a 12 columnas sobre --papel-2 con marco de 1px;
// - imagen del corte con srcset de 4 anchos, sin recorte (sin cover),
//   carga ansiosa y alt descriptivo;
// - cajetín de 4 celdas literales en orden, con borde superior sobre el
//   marco, pestaña de acento de 3px y dos líneas en móvil;
// - presupuesto de peso: el ancho 1600 w en dist pesa 150 KB o menos.
// Uso: node scripts/verify-lamina-home.mjs dist
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

const pagina = join(dist, 'index.html');
if (!existsSync(pagina)) {
  console.error('verify-lamina-home: no se encontro index.html');
  process.exit(1);
}
const html = readFileSync(pagina, 'utf8');
const sinEstilos = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');
const main = sinEstilos.slice(sinEstilos.indexOf('<main'), sinEstilos.indexOf('</main>'));

// 1. Sin restos del carrusel.
check(!/data-carrusel|HeroCarrusel|aria-roledescription="carrusel"/.test(sinEstilos), 'la home aún menciona el carrusel');

// 2. Pliego con la imagen del corte.
const figura = main.match(/<figure[^>]*class="pliego"[^>]*>([\s\S]*?)<\/figure>/)?.[1] ?? '';
check(figura.length > 0, 'falta el pliego de la lámina en la home');
const img = figura.match(/<img[^>]*>/)?.[0] ?? '';
check(img.length > 0, 'el pliego no trae imagen');
for (const ancho of ['480w', '960w', '1600w', '2400w']) {
  check(img.includes(ancho), `el srcset no trae el ancho ${ancho}`);
}
check(/sizes="\(max-width: 768px\) 100vw, 76rem"/.test(img), 'falta sizes="(max-width: 768px) 100vw, 76rem"');
check(/loading="eager"/.test(img), 'la imagen de la lámina debe cargar ansiosa');
check(/fetchpriority="high"/.test(img), 'la imagen de la lámina debe tener fetchpriority alta');
check(/alt="[^"]{10,}"/.test(img), 'la imagen de la lámina debe tener alt descriptivo');

// 3. Cajetín: 4 celdas literales en orden.
const celdas = ['Fig. 01', 'Corte transversal · Estación Terminal Salitre', 'Esc. 1:250', 'Taller VI · AutoCAD 2D'];
const posiciones = celdas.map((c) => figura.indexOf(c));
check(posiciones.every((pos) => pos >= 0), 'falta alguna celda del cajetín');
check(
  posiciones.every((pos, i, arr) => i === 0 || pos > arr[i - 1]),
  'las celdas del cajetín no están en orden',
);

// 4. CSS del pliego y el cajetín.
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const cssHrefs = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)]
  .map((m) => (m[1].startsWith('/') ? join(dist, m[1].slice(1)) : null))
  .filter((p) => p && existsSync(p))
  .map((p) => readFileSync(p, 'utf8'));
const cssInline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const estilos = [...cssHrefs, ...cssInline].join('\n').replace(/\[data-astro-cid-[a-z0-9]+\]/g, '');
const regla = (selector) => {
  const escapado = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [...estilos.matchAll(new RegExp(`${escapado}\\s*\\{([^}]*)\\}`, 'g'))].map((m) => m[1]);
};
const pliego = regla('.pliego').join('\n');
check(/grid-column:\s*1\s*\/\s*-1/.test(pliego), 'el pliego debe ocupar las 12 columnas');
check(/background:\s*var\(--papel-2\)/.test(pliego), 'el pliego debe ir sobre --papel-2');
check(/border:[^;]*var\(--tinta\)/.test(pliego), 'el pliego debe llevar marco de 1px');
const marcoImg = regla('.pliego img').join('\n');
check(/width:\s*100%/.test(marcoImg), 'la imagen debe ocupar todo el marco');
check(/height:\s*auto/.test(marcoImg), 'la imagen no debe recortarse (height auto)');
check(!/object-fit:\s*cover/.test(marcoImg), 'la imagen no debe llevar object-fit: cover');
const cajetin = regla('.cajetin').join('\n');
check(/border-top:[^;]*var\(--tinta\)/.test(cajetin), 'el cajetín debe llevar borde superior sobre el marco');
check(/border-left:\s*3px\s*solid\s*var\(--acento\)/.test(cajetin), 'el cajetín debe llevar pestaña de acento de 3px');
check(/grid-template-columns:\s*auto\s+1fr\s+auto\s+auto/.test(cajetin), 'el cajetín debe traer 4 columnas en desktop');
check(/grid-template-columns:\s*auto\s+1fr\s*;/.test(cajetin), 'el cajetín debe colapsar a 2 columnas en móvil');

// 5. Peso emitido: 4 anchos y 1600 w en cuota.
const emitidas = walk(dist).filter((p) => /salitre-corte-\d+.*\.webp$/.test(p));
check(emitidas.length === 4, `se esperaban 4 WebP del corte en dist, hay ${emitidas.length}`);
const de1600 = emitidas.find((p) => /salitre-corte-1600/.test(p));
if (de1600) {
  const peso = statSync(de1600).size;
  check(peso <= 150_000, `el corte a 1600 w pesa ${peso} bytes, supera los 150 KB`);
}

if (errors.length) {
  console.error(`verify-lamina-home: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-lamina-home: OK (pliego, srcset, cajetín y peso en cuota)');
