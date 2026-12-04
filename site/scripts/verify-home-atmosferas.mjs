// Verifica el bloque «Habitar las atmósferas» en la home compilada:
// texto literal completo y en orden, h1 único con el título en oración
// (sin versales), crédito bajo el h1 con el libro en cursiva, meta
// description con la primera oración, lema reubicado como nota de San
// Bernardo (no como encabezado), rejilla 1–4 / 5–12 y reglas
// tipográficas del bloque.
// Uso: node scripts/verify-home-atmosferas.mjs dist
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

const pagina = join(dist, 'index.html');
if (!existsSync(pagina)) {
  console.error('verify-home-atmosferas: no se encontro index.html');
  process.exit(1);
}
const html = readFileSync(pagina, 'utf8');
// Sin estilos ni scripts: las clases CSS no son contenido.
const texto = html
  .replace(/<style[^>]*>[\s\S]*?<\/style>/g, '')
  .replace(/<script[^>]*>[\s\S]*?<\/script>/g, '');
const main = texto.slice(texto.indexOf('<main'), texto.indexOf('</main>'));

// 1. Un solo h1 y es el título.
const h1s = [...main.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].trim());
check(h1s.length === 1, `la home debe tener un solo h1, hay ${h1s.length}`);
check(h1s[0] === 'Habitar las atmósferas', `el h1 debe ser «Habitar las atmósferas», es «${h1s[0] ?? ''}»`);

// 2. Cuerpo literal, completo y en orden.
const cuerpo = [
  'Un espacio es más que materia y geometría: es una relación entre el entorno, la luz, el tiempo y quien lo habita. Cada elemento construye una experiencia; la materialidad comunica, la proporción establece relaciones y la luz revela lo intangible.',
  'Todo comienza con una lectura del mundo: comprender el territorio, interpretar las relaciones y descubrir nuevas maneras de imaginar el espacio.',
  'Porque crear es, en cierta medida, dar forma a lo intangible.',
];
const posiciones = cuerpo.map((p) => main.indexOf(p));
check(posiciones.every((pos) => pos >= 0), 'falta algún párrafo literal del bloque');
check(
  posiciones.every((pos, i, arr) => i === 0 || pos > arr[i - 1]),
  'los párrafos no están en orden',
);

// 3. Crédito literal bajo el h1 y antes del cuerpo, libro en cursiva.
const posCierre = main.indexOf(cuerpo[2]);
const creditoPlano = 'Inspirado en el pensamiento de Peter Zumthor,';
const libro = 'Atmósferas. Entornos arquitectónicos. Las cosas a mi alrededor';
check(main.includes(creditoPlano), 'falta la línea de crédito');
check(main.indexOf(creditoPlano) < main.indexOf(cuerpo[0]), 'el crédito debe ir antes del cuerpo, bajo el h1');
check(new RegExp(`${libro.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</em> \\(2006\\)\\.`).test(main), 'falta el cierre del crédito con el año');
check(new RegExp(`<em[^>]*>${libro.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</em>`).test(main), 'el título del libro debe ir en <em>');
check(!new RegExp(`<em>[^<]*${creditoPlano.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(main), 'la fórmula de atribución no debe ir en cursiva');

// 4. Meta description con la primera oración.
const primera = 'Un espacio es más que materia y geometría: es una relación entre el entorno, la luz, el tiempo y quien lo habita.';
for (const nombre of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
  check(html.includes(`<meta ${nombre} content="${primera}"`), `falta meta ${nombre} con la primera oración`);
}

// 5. El lema sale del encabezado y vive en la nota de San Bernardo.
check(!/<h1[^>]*>Misma norma/.test(main), 'el lema ya no debe ser el encabezado de la home');
const sanBernardo = main.match(/<a[^>]*class="entrada"[^>]*href="\/obra\/san-bernardo"[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? main.match(/<a[^>]*href="\/obra\/san-bernardo"[^>]*class="entrada"[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '';
check(sanBernardo.length > 0, 'falta la entrada a San Bernardo en la home');
const notaSB = sanBernardo.match(/<span[^>]*class="nota"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '';
check(notaSB.includes('Misma norma. Mismo costo. Mejor espacio.'), 'la nota de San Bernardo debe llevar el lema');
check(notaSB.includes('La mejor versión del espacio que tu presupuesto puede pagar.'), 'la nota de San Bernardo debe llevar la bajada');

// 6. Reglas tipográficas del bloque en su CSS con alcance de componente.
// Se busca la regla del propio ámbito de la portada para que otra página
// no pueda satisfacer la comprobación por accidente.
const bloque = main.slice(main.indexOf('<section class="manifiesto-titulo"'));
const scope = bloque.match(/data-astro-cid-[a-z0-9]+/)?.[0] ?? 'data-astro-cid-inexistente';
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const css = walk(dist)
  .filter((p) => p.endsWith('.css'))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n') + html;
const regla = (selector) => {
  const escapado = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [...css.matchAll(new RegExp(`(?:^|[},{])\\s*${escapado}\\[${scope}\\]\\{([^}]*)\\}`, 'g'))].map((m) => m[1]).join('\n');
};
const titulo = regla('.manifiesto-titulo');
const cuerpoCss = regla('.manifiesto-cuerpo');
const cuerpoParrafo = regla('.manifiesto-cuerpo p');
const h1 = regla('h1');
const cierre = regla('.cierre');
const credito = regla('.credito');
check(/grid-column:\s*1\s*\/\s*5/.test(titulo), 'el título debe ocupar las columnas 1–4');
check(/grid-column:\s*5\s*\/\s*13/.test(cuerpoCss), 'el cuerpo debe ocupar las columnas 5–12');
check(/max-width:\s*64ch/.test(cuerpoCss), 'el cuerpo debe medirse a 64ch');
check(!/font-size\s*:/.test(cuerpoParrafo), '.manifiesto-cuerpo p no debe pisar el tamaño de .cierre por especificidad');
check(!/text-transform/.test(h1), 'el h1 va en oración, sin versales');
check(/font-size:\s*clamp\(1\.875rem,\s*3vw,\s*2\.75rem\)/.test(h1), 'el h1 debe usar clamp(1.875rem, 3vw, 2.75rem)');
check(/font-size:\s*21px/.test(cierre), 'el cierre debe ir un paso sobre el cuerpo (21px)');
check(/border-left:[^;]*var\(--acento\)/.test(cierre), 'el cierre debe llevar barra de acento a la izquierda');
check(/font-family:\s*var\(--mono\)/.test(credito), 'el crédito debe ir en mono');
check(/font-size:\s*var\(--tipo-1\)/.test(credito), 'el crédito debe ir en pequeño (--tipo-1)');
check(/color:\s*var\(--tinta-2\)/.test(credito), 'el crédito debe pasar contraste AA (--tinta-2)');

if (errors.length) {
  console.error(`verify-home-atmosferas: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-home-atmosferas: OK (literal, orden, h1, crédito, description, nota y tipos)');
