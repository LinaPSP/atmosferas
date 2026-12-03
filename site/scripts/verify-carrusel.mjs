// Verifica el carrusel del hero en la home compilada (spec: 7 láminas
// recortadas, avance 6 s, contador y controles de texto, pausa con
// hover/foco/botón, flechas, reduced-motion, región anunciada con
// diapositivas ocultas inertes, y presupuesto de peso: primera <= 150 KB,
// las siete juntas <= 700 KB).
// Uso: node scripts/verify-carrusel.mjs dist
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

const pagina = join(dist, 'index.html');
if (!existsSync(pagina)) {
  console.error('verify-carrusel: no se encontro index.html');
  process.exit(1);
}
const html = readFileSync(pagina, 'utf8');
const sinEstilos = html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '');
const seccion = sinEstilos.match(/<section[^>]*data-carrusel[\s\S]*?<\/section>/)?.[0] ?? '';
check(seccion.length > 0, 'falta la sección data-carrusel en la home');

// 1. Región anunciada como carrusel.
check(/aria-roledescription="carrusel"/.test(seccion), 'falta aria-roledescription="carrusel"');

// 2. Exactamente 7 láminas en orden.
const laminas = [...seccion.matchAll(/<li[^>]*aria-roledescription="lámina"[^>]*>/g)].map(
  (m) => m[0],
);
check(laminas.length === 7, `se esperaban 7 láminas, hay ${laminas.length}`);

// 3. La primera está visible y su imagen carga ansiosa.
check(/aria-hidden="false"/.test(laminas[0] ?? ''), 'la primera lámina no tiene aria-hidden="false"');
const delCarrusel = [...seccion.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
check(delCarrusel.length === 7, `se esperaban 7 imágenes del carrusel, hay ${delCarrusel.length}`);
check(/loading="eager"/.test(delCarrusel[0] ?? ''), 'la primera imagen no es loading="eager"');

// 4. Las 6 restantes están ocultas e inertes, con carga diferida.
const ocultas = laminas.slice(1);
check(
  ocultas.length === 6 &&
    ocultas.every((li) => /aria-hidden="true"/.test(li) && /\binert\b/.test(li)),
  'las láminas 2-7 deben llevar aria-hidden="true" e inert',
);
check(
  delCarrusel.slice(1).every((img) => /loading="lazy"/.test(img)),
  'las imágenes 2-7 deben ser loading="lazy"',
);

// 5. Contador visible.
check(seccion.includes('01 / 07'), 'falta el contador 01 / 07');

// 6. Controles de texto.
for (const texto of ['Anterior', 'Pausa', 'Siguiente']) {
  check(seccion.includes(`>${texto}<`), `falta el control de texto ${texto}`);
}

// 7 y 8. Presupuesto de peso sobre los archivos emitidos.
const rutas = [...new Set(delCarrusel.flatMap((img) => [...img.matchAll(/src="([^"]+)"/g)].map((m) => m[1])))]
  .filter((src) => src.startsWith('/_astro/'))
  .map((src) => join(dist, src.slice(1)));
check(rutas.length === 7, `se esperaban 7 archivos de imagen emitidos, hay ${rutas.length}`);
const pesos = rutas.map((ruta) => (existsSync(ruta) ? statSync(ruta).size : -1));
check(pesos.every((peso) => peso > 0), 'falta algún archivo de imagen emitido en dist');
if (pesos.every((peso) => peso > 0)) {
  check(
    pesos[0] <= 150_000,
    `la primera imagen pesa ${pesos[0]} bytes, supera los 150 KB`,
  );
  const total = pesos.reduce((a, b) => a + b, 0);
  check(total <= 700_000, `las siete imágenes pesan ${total} bytes, superan los 700 KB`);
}

// 9. Las 7 captions de la spec, en orden.
const captions = [
  'San Bernardo · Axonometría del conjunto',
  'Lab S05 · Localización y topografía',
  'San Bernardo · Planta urbana general',
  'Lab S03 · Bóveda sexpartita',
  'Lab S05 · Planta arquitectónica',
  "Lab S05 · Corte A-A'",
  'San Bernardo · Manzaneo 3D',
];
const posiciones = captions.map((caption) => {
  const sinEntidad = caption.replace(/'/g, '&#39;');
  const directa = seccion.indexOf(caption);
  return directa >= 0 ? directa : seccion.indexOf(sinEntidad);
});
check(posiciones.every((pos) => pos >= 0), 'falta alguna caption de la spec');
check(
  posiciones.every((pos, i, arr) => i === 0 || pos > arr[i - 1]),
  'las captions no están en el orden de la spec',
);

// 10. Cada caption enlaza a su página.
const obra = (seccion.match(/href="\/obra\/san-bernardo\/?"/g) ?? []).length;
const s05 = (seccion.match(/href="\/sesiones\/s05\/?"/g) ?? []).length;
const s03 = (seccion.match(/href="\/sesiones\/s03\/?"/g) ?? []).length;
check(obra === 3, `la obra debe enlazarse 3 veces, hay ${obra}`);
check(s05 === 3, `s05 debe enlazarse 3 veces, hay ${s05}`);
check(s03 === 1, `s03 debe enlazarse 1 vez, hay ${s03}`);

// 11. Alt descriptivo en cada imagen y sin restos de 19-acuarela.
check(
  delCarrusel.every((img) => /\balt="[^"]{10,}"/.test(img)),
  'todas las imágenes del carrusel deben tener alt descriptivo',
);
check(!html.includes('19-acuarela'), 'la home sigue referenciando 19-acuarela');

// 12. CSS (proporción 4:3 / 16:9, reduced-motion, contraste AA sin --tinta-3 en texto pequeño)
//     y JS compilado (intervalo 6000 ms, pausa en hover/focus, flechas, reduced-motion).
const cssHrefs = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)]
  .map((m) => (m[1].startsWith('/') ? join(dist, m[1].slice(1)) : null))
  .filter((p) => p && existsSync(p))
  .map((p) => readFileSync(p, 'utf8'));
const cssInline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
const estilos = [...cssHrefs, ...cssInline].join('\n');
check(/aspect-ratio:\s*4\s*\/\s*3/.test(estilos), 'falta aspect-ratio 4/3 en el carrusel');
check(/aspect-ratio:\s*16\s*\/\s*9/.test(estilos), 'falta aspect-ratio 16/9 en el carrusel');
check(/prefers-reduced-motion:\s*reduce/.test(estilos), 'falta prefers-reduced-motion en el CSS');
check(
  !/\.(?:num|cuenta)\b[^{]*\{[^}]*--tinta-3/.test(estilos),
  'num/cuenta usan --tinta-3 en texto pequeño (falla contraste AA)',
);

const scriptSrcs = [...html.matchAll(/<script[^>]*src="([^"]*\.js)"/g)]
  .map((m) => (m[1].startsWith('/') ? join(dist, m[1].slice(1)) : null))
  .filter((p) => p && existsSync(p))
  .map((p) => readFileSync(p, 'utf8'));
const scriptInline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const js = [...scriptSrcs, ...scriptInline].join('\n');
check(/\b(?:6000|6e3)\b/.test(js), 'falta el intervalo de 6000 ms en el script');
check(js.includes('prefers-reduced-motion: reduce'), 'falta prefers-reduced-motion en el script');
check(js.includes('ArrowLeft') && js.includes('ArrowRight'), 'faltan las teclas ArrowLeft/ArrowRight');
check(js.includes('mouseenter') && js.includes('focusin'), 'falta pausa en hover/foco en el script');

if (errors.length) {
  console.error(`verify-carrusel: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-carrusel: OK (7 láminas, contador, controles, peso en cuota)');
