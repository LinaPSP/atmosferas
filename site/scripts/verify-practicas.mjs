// 02 Practicar: el manual como herramienta de un minuto (R1–R5 del spec).
// Falla el build si una herramienta pierde su contenido, su copia sin JS,
// su etiquetado (Lina/propuesta) o si aparece texto fuera del JSON.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMPOS, FICHA_ORDEN, MAPA_ORDEN, bloqueTexto, huecos, rellenar } from '../src/lib/arranque.mjs';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const readHtml = (file) => readFileSync(join(dist, file), 'utf8');

const manual = JSON.parse(readFileSync(join(siteDir, 'src/data/declarar/manual.json'), 'utf8'));
const situaciones = JSON.parse(readFileSync(join(siteDir, 'src/data/declarar/situaciones.json'), 'utf8'));
const NOTA = 'Manual en construcción · S01–S05 · pendiente S06';
// Los scripts con imports (p. ej. el morph compartido de copia) se empaquetan
// en dist/_astro/*.js en vez de inline. `scriptsDe` reúne solo los scripts
// que esa página carga, para no dar por bueno el de otra página.
const scriptsDe = (html) => {
  const externos = [...html.matchAll(/<script[^>]*src="([^"]*\.js)"/g)]
    .map((m) => (m[1].startsWith('/') ? join(dist, m[1]) : null))
    .filter((p) => p && existsSync(p))
    .map((p) => readFileSync(p, 'utf8'));
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  return [...externos, ...inline].join('\n');
};

const landing = readHtml('manual/index.html');
const laminas = readHtml('manual/laminas/index.html');
const arranque = readHtml('manual/arranque/index.html');
const practicar = readHtml('manual/practicar/index.html');
const cuatro = [landing, laminas, arranque, practicar];

const mejorDe = (e) => e.secciones.find((s) => s.titulo === 'Así se entiende mejor');
const porqueDe = (e) => e.secciones.find((s) => s.titulo === 'Por qué');
const dichoDe = (e) => e.secciones.find((s) => s.titulo === 'Así se dijo');

// Fuente: cada "Por qué" es un solo párrafo; nada fuera del JSON se redacta.
for (const e of manual) {
  const porque = porqueDe(e);
  if (!porque || (porque.html.match(/<p[\s>]/g) ?? []).length !== 1) {
    throw new Error(`practicas: la entrada ${e.numero} no trae "Por qué" en un párrafo`);
  }
  if (!mejorDe(e) || !dichoDe(e)) {
    throw new Error(`practicas: la entrada ${e.numero} no trae "Así se entiende mejor" o "Así se dijo"`);
  }
}

// R1: la landing abre con la pregunta y recorre situación → pregunta → frase.
for (const esperado of ['¿Qué digo cuando…?', 'Copiar frase']) {
  if (!landing.includes(esperado)) throw new Error(`practicas: landing sin ${esperado}`);
}
for (const s of situaciones) {
  if (!landing.includes(`sit-${s.id}`)) throw new Error(`practicas: landing sin momento ${s.id}`);
  if (!landing.includes(s.titulo) || !landing.includes(s.cuando)) {
    throw new Error(`practicas: landing sin título/cuándo de ${s.id}`);
  }
}
for (const e of manual) {
  if (!landing.includes(e.pregunta)) throw new Error(`practicas: landing sin pregunta ${e.numero}`);
  if (!landing.includes(`id="${e.slug}"`)) throw new Error(`practicas: landing sin bloque ${e.slug}`);
  if (!landing.includes(`/manual/laminas/#${e.slug}`)) {
    throw new Error(`practicas: landing sin enlace a la lámina ${e.numero}`);
  }
}
const respuestas = (landing.match(/<details class="pregunta"/g) ?? []).length;
if (respuestas !== manual.length) throw new Error(`practicas: landing con ${respuestas} preguntas plegables, son ${manual.length}`);

// R2: el compositor nace de las plantillas 09 y 10.
const ficha = manual.find((e) => e.numero === '09');
const mapa = manual.find((e) => e.numero === '10');
const bloqueFicha = bloqueTexto(mejorDe(ficha).html);
const bloqueMapa = bloqueTexto(mejorDe(mapa).html);
for (const c of CAMPOS) {
  if (!arranque.includes(`for="campo-${c.id}"`) && !arranque.includes(`for="campo-${c.id}" `.trim())) {
    throw new Error(`practicas: arranque sin campo ${c.id}`);
  }
}
for (const id of [...FICHA_ORDEN, ...MAPA_ORDEN]) {
  if (!CAMPOS.some((c) => c.id === id)) throw new Error(`practicas: orden con campo desconocido (${id})`);
}
const expanded = (orden) => orden.flatMap((id) => Array(CAMPOS.find((c) => c.id === id).repite).fill(id));
if (expanded(FICHA_ORDEN).length !== huecos(bloqueFicha).length) {
  throw new Error('practicas: huecos de la ficha 09 sin campo asignado');
}
if (expanded(MAPA_ORDEN).length !== huecos(bloqueMapa).length) {
  throw new Error('practicas: huecos del mapa 10 sin campo asignado');
}
const vacio = rellenar(bloqueFicha, FICHA_ORDEN, {});
if (!vacio.includes('[por completar]')) throw new Error('practicas: el hueco vacío no se marca [por completar]');
const lleno = rellenar(bloqueMapa, MAPA_ORDEN, { proyecto: 'Casa Patio', ejes_letras: 'A, B, C, D, E' });
if (!lleno.includes('Casa Patio') || !lleno.includes('A, B, C, D, E')) {
  throw new Error('practicas: rellenar no sustituye los valores dados');
}
if (!lleno.includes('[por completar]')) throw new Error('practicas: rellenar no marca los huecos sin valor');
for (const esperado of ['Copiar mensaje', 'atm-arranque-v1', bloqueFicha.split('\n')[0], bloqueMapa.split('\n')[0]]) {
  if (!`${arranque}\n${scriptsDe(arranque)}`.includes(esperado)) throw new Error(`practicas: arranque sin (${esperado.slice(0, 40)})`);
}
for (const num of ['11', '12', '13']) {
  const slug = manual.find((e) => e.numero === num).slug;
  if (!arranque.includes(`/manual/laminas/#${slug}`)) throw new Error(`practicas: arranque sin enlace a la lámina ${num}`);
}
if (/fetch\(|<form action/.test(arranque)) throw new Error('practicas: arranque envía datos (fetch o form action)');

// R2/R4: los controles que el CSS esconde sin JavaScript (`html:not(.js)`)
// necesitan que la página marque el documento como `.js`; si no, quedan
// ocultos también con JavaScript y el copiado desaparece. Se miran solo los
// scripts que esa página carga, no todos los del build.
const marcaJs = /classList\.add\(\s*["'`]js["'`]\s*\)/;
for (const [html, name, file] of [
  [landing, 'landing', 'manual/index.html'],
  [laminas, 'láminas', 'manual/laminas/index.html'],
  [arranque, 'arranque', 'manual/arranque/index.html'],
  [practicar, 'practicar', 'manual/practicar/index.html'],
]) {
  const conControles = /class="(copiar-btn|calco-btn|controles-practica)"/.test(html);
  if (conControles && !marcaJs.test(scriptsDe(html))) {
    throw new Error(`practicas: ${name} esconde sus controles sin marcar html.js (${file} los deja invisibles con JavaScript)`);
  }
}

// R3: el entrenador muestra una tarjeta por cita, con intento, revelado y vecinas.
const tarjetas = manual.filter((e) => dichoDe(e));
for (const e of tarjetas) {
  if (!practicar.includes(`id="${e.slug}"`)) throw new Error(`practicas: practicar sin tarjeta ${e.slug}`);
  if (!practicar.includes(`id="intento-${e.slug}"`)) throw new Error(`practicas: practicar sin intento en ${e.slug}`);
}
const detalles = (practicar.match(/<details class="revelado">/g) ?? []).length;
if (detalles !== tarjetas.length) throw new Error(`practicas: practicar con ${detalles} revelados, son ${tarjetas.length}`);
for (const esperado of ['Revelar la propuesta y el porqué', 'Tu versión', 'Anterior:', 'Siguiente:']) {
  if (!practicar.includes(esperado)) throw new Error(`practicas: practicar sin ${esperado}`);
}

// R4: las 20 láminas conservan su diseño, agrupadas por situación.
const laminasCount = (laminas.match(/<article class="lamina"/g) ?? []).length;
if (laminasCount !== manual.length) throw new Error(`practicas: láminas con ${laminasCount} artículos, son ${manual.length}`);
for (const s of situaciones) {
  if (!laminas.includes(`grupo-${s.id}`)) throw new Error(`practicas: láminas sin grupo ${s.id}`);
}
for (const esperado of ['propuesta · por curar', 'cartela', 'Índice de láminas', 'Calcar la propuesta', 'Copiar ficha']) {
  if (!laminas.includes(esperado)) throw new Error(`practicas: láminas sin ${esperado}`);
}

// R5: la nota de construcción en las cuatro páginas.
for (const [html, name] of [[landing, 'landing'], [laminas, 'láminas'], [arranque, 'arranque'], [practicar, 'practicar']]) {
  if (!html.includes(NOTA)) throw new Error(`practicas: ${name} sin nota de construcción`);
  if (/<meta name="robots" content="[^"]*noindex/i.test(html)) throw new Error(`practicas: ${name} con noindex`);
}

// Etiquetado: "palabras de Lina" solo junto a su cita; "propuesta" junto a cada reformulación.
for (const [html, name, citas] of [
  [landing, 'landing', manual.length], [laminas, 'láminas', manual.length], [practicar, 'practicar', tarjetas.length],
]) {
  const dichas = (html.match(/Así se dijo/g) ?? []).length;
  if (dichas < citas) throw new Error(`practicas: ${name} pierde citas de Lina`);
  for (const m of html.matchAll(/palabras de Lina/g)) {
    if (!html.slice(Math.max(0, m.index - 60), m.index).includes('Así se dijo')) {
      throw new Error(`practicas: ${name} nombra a Lina fuera de su cita`);
    }
  }
  for (const m of html.matchAll(/Así se entiende mejor/g)) {
    if (!/propuesta/.test(html.slice(m.index, m.index + 120))) {
      throw new Error(`practicas: ${name} muestra una reformulación sin marcarla como propuesta`);
    }
  }
}

// Nada generado: ningún modelo ni promesa de compatibilidad universal.
for (const [html, name] of [[landing, 'landing'], [laminas, 'láminas'], [arranque, 'arranque'], [practicar, 'practicar']]) {
  if (/GPT|Claude|Muse|Gemini|funciona con todo|cualquier IA/i.test(html)) {
    throw new Error(`practicas: ${name} nombra modelos o promete compatibilidad`);
  }
}

console.log(`practicas: landing, arranque, practicar y ${laminasCount} láminas verificados`);
