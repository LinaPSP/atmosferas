// Regresiones del dossier legible y plegable (spec, req. 1-4 y 6-7):
// - /manual/ usa <details> anidados (situación > pregunta) con los dos
//   controles y apertura por ancla, sin lista de saltos.
// - El blueprint escala al contenedor desde 1024 px, sin ancho fijo mayor
//   que el contenedor de página en ese breakpoint.
// - Ninguna página de investigación fija un min-width mayor de 390 px fuera
//   de un elemento con su propio scroll horizontal.
// - El cajetín colapsa bajo 720 px; "Las dos capas" se apila bajo 600 px;
//   el contenedor único mide 76 rem en cada página.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const html = (rel) => readFileSync(join(dist, rel), 'utf8');
const cssText = () => {
  const hojas = walk(dist)
    .filter((p) => p.endsWith('.css'))
    .map((p) => readFileSync(p, 'utf8'));
  // Los <style> de cada página viajan inline en su HTML.
  const inline = walk(dist)
    .filter((p) => p.endsWith('.html'))
    .flatMap((p) => [
      ...readFileSync(p, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g),
    ])
    .map((m) => m[1]);
  return [...hojas, ...inline].join('\n');
};
const manualJson = JSON.parse(
  readFileSync('src/data/declarar/manual.json', 'utf8'),
);

// 1. Manual: secciones y preguntas como <details> anidados.
const manual = html('manual/index.html');
const situaciones = [...manual.matchAll(/<details[^>]*class="situacion"[^>]*>/g)];
const preguntas = [...manual.matchAll(/<details[^>]*class="pregunta"[^>]*id="([^"]+)"[^>]*>/g)];
if (situaciones.length === 0) errors.push('manual: ninguna <details class="situacion">');
if (preguntas.length !== manualJson.length) {
  errors.push(`manual: ${preguntas.length} <details class="pregunta">, el JSON trae ${manualJson.length}`);
}
for (const e of manualJson) {
  if (!manual.includes(`id="${e.slug}"`)) errors.push(`manual: falta la pregunta id="${e.slug}"`);
}
if (!/Desplegar todo/.test(manual)) errors.push('manual: falta el control "Desplegar todo"');
if (!/Recoger todo/.test(manual)) errors.push('manual: falta el control "Recoger todo"');
if (/<section[^>]*class="controles"/.test(manual)) {
  errors.push('manual: los filtros viejos siguen presentes');
}
if (/<a href="#(?!sit-)[^"]*">/.test(manual.replace(/<a href="\/manual\/laminas\/#[^"]*">/g, ''))) {
  errors.push('manual: quedan enlaces que saltan a anclas de pregunta');
}
// Los scripts con imports se empaquetan en dist/_astro/*.js en vez de inline:
// se leen solo los que trae esta página, no todos los del build.
const manualJs = [...manual.matchAll(/<script[^>]*src="([^"]*\.js)"/g)]
  .map((m) => (m[1].startsWith('/') ? join(dist, m[1]) : null))
  .filter((p) => p && existsSync(p))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n');
const manualInline = [...manual.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const manualTodo = [manual, manualJs, ...manualInline].join('\n');
if (!/hashchange/.test(manualTodo) || !/location\.hash/.test(manualTodo)) {
  errors.push('manual: falta la apertura de la pregunta por ancla (hash)');
}

// El build minifica (@media (width>=1024px), ámbitos [data-astro-cid]);
// los patrones aceptan la forma fuente y la minificada.
const css = cssText();
const tras = (re) => {
  const global = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
  const ventanas = [...css.matchAll(global)].map((m) =>
    css.slice(m.index, m.index + 2000),
  );
  return ventanas.join('\n');
};
const mqMin = (px) =>
  new RegExp(`@media\\s*\\(\\s*(?:min-width\\s*:\\s*${px}px|width\\s*>=\\s*${px}px)\\s*\\)`);
const mqMax = (px) =>
  new RegExp(`@media\\s*\\(\\s*(?:max-width\\s*:\\s*${px}px|width\\s*<=\\s*${px}px)\\s*\\)`);

// 2. Blueprint: sin ancho fijo en escritorio.
const lamina = html('lab/arquitectura-declarativa/index.html');
const svg = /<svg[^>]*viewBox="0 0 1180 748"[^>]*>/.exec(lamina)?.[0] ?? '';
if (!svg) errors.push('blueprint: no se encontró el SVG del service blueprint');
if (/width=/.test(svg)) errors.push('blueprint: el SVG fija width en el HTML');
{
  const bloque = tras(mqMin(1024));
  if (!/\.lamina-ancha[^{]*\{[^}]*overflow-x:\s*visible/.test(bloque)) {
    errors.push('blueprint: el marco sigue con scroll propio desde 1024 px');
  }
  if (!/\.lamina-ancha svg[^{]*\{[^}]*min-width:\s*0/.test(bloque)) {
    errors.push('blueprint: el CSS no libera el min-width del dibujo desde 1024 px');
  }
}
if (!/Desliza para ver el servicio completo/.test(lamina)) {
  errors.push('blueprint: falta el aviso de deslizar');
}

// 3. Contenedor único: 76 rem compartidos por header, cuerpo y footer.
if (!/--ancho-pagina\s*:\s*76rem/.test(css)) {
  errors.push('layout: falta --ancho-pagina: 76rem');
}
if (!/main\s*\{[^}]*max-width\s*:\s*var\(--ancho-pagina\)/.test(css)) {
  errors.push('layout: el <main> no es el contenedor de 76 rem');
}

// 4. Cajetín: compacto bajo 720 px, cuatro celdas desde 720 px.
if (!/<details[^>]*class="compacto"/.test(lamina)) {
  errors.push('cajetín: falta la variante compacta (<details class="compacto">)');
}
if (!/\.celdas[^{]*\{[^}]*grid-template-columns:\s*repeat\(4,\s*1fr\)/.test(tras(mqMin(720)))) {
  errors.push('cajetín: las cuatro celdas no se alinean en una fila desde 720 px');
}

// 5. Las dos capas: apilada bajo 600 px con etiquetas.
if (!/data-label="Quién declara"/.test(lamina)) {
  errors.push('capas: faltan las etiquetas data-label de la tabla');
}
if (!/\.capas/.test(tras(mqMax(599)))) {
  errors.push('capas: falta el apilado bajo 600 px');
}
if (!/\.capas[^{]*caption[^{]*\{[^}]*display\s*:\s*block/.test(tras(mqMax(599)))) {
  errors.push('capas: la leyenda (caption) no es un bloque bajo 600 px');
}

// 6. Ningún min-width mayor de 390 px fuera de un scroller propio.
const A_PX = { px: 1, rem: 16, em: 16, ch: 8 };
const PERMITIDO = /tabla-desborde|lamina-ancha|\btable\b|\bthead\b|\btbody\b|\btr\b|\btd\b|\bth\b|\bsvg\b|\bpre\b|\bcode\b|\bprompt\b/;
for (const match of css.matchAll(/([^{}]+)\{\s*[^}]*?min-width\s*:\s*([\d.]+)\s*(px|rem|em|ch)/g)) {
  const [, selector, valor, unidad] = match;
  if (Number(valor) * A_PX[unidad] > 390 && !PERMITIDO.test(selector)) {
    errors.push(`layout: min-width ${valor}${unidad} fuera de scroller en «${selector.trim().slice(0, 80)}»`);
  }
}
for (const page of walk(dist).filter((p) => p.endsWith('.html'))) {
  const body = readFileSync(page, 'utf8');
  for (const m of body.matchAll(/style="[^"]*min-width\s*:\s*([\d.]+)\s*(px|rem|em|ch)/g)) {
    if (Number(m[1]) * A_PX[m[2]] > 390) errors.push(`layout: ${page} fija min-width ${m[1]}${m[2]} en línea`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `responsive: ${situaciones.length} situaciones y ${preguntas.length} preguntas plegables, ` +
    'blueprint fluido desde 1024 px, cajetín y capas con breakpoints, sin min-width fugado',
);
