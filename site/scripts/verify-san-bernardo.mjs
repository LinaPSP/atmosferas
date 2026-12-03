// Verifica la pagina /obra/san-bernardo/ en el HTML compilado:
// titulo, subtitulo, seis secciones en orden, cinco cifras con fuente,
// 25 imagenes con alt y carga diferida bajo el primer pantallazo,
// paneles finales con enlaces, y ausencia de pendientes, placas y huecos.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const page = walk(dist).find((path) => path.endsWith(join('obra', 'san-bernardo', 'index.html')));
if (!page) {
  console.error('verify-san-bernardo: no se encontro obra/san-bernardo/index.html');
  process.exit(1);
}
const html = readFileSync(page, 'utf8');
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

check(/<h1[^>]*>Revitalización San Bernardo<\/h1>/.test(html), 'falta el titulo Revitalización San Bernardo');
check(
  html.includes('Propuesta de mejoramiento integral del hábitat, en territorios de profunda violencia'),
  'falta el subtitulo de la lamina de presentacion',
);

const secciones = ['lugar-problema', 'estrategia', 'plan-urbano', 'manzana', 'vivienda', 'ambiente-espacio'];
const posiciones = secciones.map((id) => html.indexOf(`id="${id}"`));
check(posiciones.every((pos) => pos >= 0), 'faltan secciones o ids de seccion');
check(
  posiciones.every((pos, i, arr) => i === 0 || pos > arr[i - 1]),
  'las seis secciones no estan en orden',
);

for (const cifra of ['>10<', '>34<', '2.354', '234,5', '60 / 40']) {
  check(html.includes(cifra), `falta la cifra ${cifra}`);
}
check(html.includes('Fuente: Monografía (pág. 63)'), 'las cifras no nombran su fuente');

// Solo el contenido (<main>): fuera quedan el pie y sus estilos.
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
const imgs = [...main.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
check(imgs.length === 25, `se esperaban 25 imagenes de contenido, hay ${imgs.length}`);
check(imgs.every((img) => /alt="[^"]+"/.test(img)), 'hay imagenes sin alt descriptivo');
const eager = imgs.filter((img) => !/loading="lazy"/.test(img)).length;
check(eager <= 1, `solo la primera imagen puede ser eager, hay ${eager}`);

const parciales = (main.match(/tamaño completo/g) ?? []).length;
check(parciales >= 12, `se esperaban al menos 12 enlaces a tamaño completo (8 parciales + 4 paneles), hay ${parciales}`);

// Sin estilos ni scripts: las clases CSS (.pendiente) no son contenido.
const texto = main.replace(/<style[^>]*>[\s\S]*?<\/style>/g, '').replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
for (const prohibido of ['pendiente', 'en revisión', 'Lamina 50', 'data-borrador', 'HuecoLina', 'Por escribir', 'LINA:']) {
  check(!texto.includes(prohibido), `la pagina contiene texto pendiente o hueco: ${prohibido}`);
}

if (errors.length) {
  console.error(`verify-san-bernardo: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`verify-san-bernardo: OK (${imgs.length} imagenes, ${parciales} enlaces a tamaño completo)`);
