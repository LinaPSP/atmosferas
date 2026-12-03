// Verificador del colofón completo (spec: marca, secciones, agentes, fila legal).
// Uso: node scripts/verify-footer.mjs dist
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const errors = [];
const fail = (msg) => errors.push(msg);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const pages = walk(dist).filter((p) => p.endsWith('.html'));
if (pages.length === 0) fail('no HTML pages in dist');
const rel = (p) => p.slice(dist.length + 1).replace(/\\/g, '/');

const pkg = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
const anio = '2026';

const descripcion =
  'Portafolio-laboratorio de arquitectura de Lina Paola Solórzano Prieto, arquitecta y topógrafa en Colombia: su obra, el lab de arquitectura declarativa asistida por IA, un manual de lenguaje y un paquete de skills para agentes.';

const secciones = [
  ['Obra', '/obra/san-bernardo/'],
  ['Lab', '/lab/arquitectura-declarativa/'],
  ['Sesiones', '/sesiones/'],
  ['Manual', '/manual/'],
  ['Skills', '/skills/'],
  ['Sobre', '/sobre/'],
];

for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const id = rel(page);
  if (!/<footer class="colofon"/.test(html)) {
    fail(`${id}: sin footer colofón`);
    continue;
  }
  // Marca: logo 48 px junto a «Atmósferas» y descripción factual.
  if (!html.includes('src="/logo/atmosferas-marca-oscuro.svg"')) {
    fail(`${id}: sin la marca oscura en el pie`);
  }
  if (!/atmosferas-marca-oscuro\.svg"[^>]*width="48"[^>]*height="48"/.test(html)) {
    fail(`${id}: el logo del pie no mide 48 px`);
  }
  if (!html.includes('Atmósferas')) fail(`${id}: el pie no nombra Atmósferas`);
  if (!html.includes(descripcion)) fail(`${id}: el pie no trae la descripción factual`);
  // Secciones: los seis enlaces con texto y ruta exactos (Astro puede añadir
  // atributos de ámbito como data-astro-cid, así que se toleran).
  const enlace = (ruta, texto) => new RegExp(`<a href="${ruta}"[^>]*>${texto}</a>`).test(html);
  for (const [texto, ruta] of secciones) {
    if (!enlace(ruta, texto)) {
      fail(`${id}: el pie no enlaza ${texto} (${ruta})`);
    }
  }
  // Para agentes: llms.txt, sitemap y prompt de arranque.
  if (!enlace('/llms.txt', 'llms.txt')) {
    fail(`${id}: el pie no enlaza llms.txt`);
  }
  if (!enlace('/sitemap-index.xml', 'Sitemap')) {
    fail(`${id}: el pie no enlaza el sitemap`);
  }
  const agentes = /<nav class="columna" aria-label="Para agentes"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
  if (!/<a href="\/onboarding\/"[^>]*>Prompt de arranque<\/a>/.test(agentes)) {
    fail(`${id}: Para agentes no enlaza el Prompt de arranque (/onboarding/)`);
  }
  // Fila legal: copyright con el año del build, reserva, cookies, versión.
  if (!html.includes(`© ${anio} Lina Paola Solórzano Prieto`)) {
    fail(`${id}: sin copyright © ${anio} Lina Paola Solórzano Prieto`);
  }
  // Fila legal de licencias: Código Apache 2.0, Skills MIT, Contenido CC BY-NC 4.0.
  const licencias = [
    ['Apache 2.0', 'https://github.com/LinaPSP/atmosferas/blob/main/LICENSE'],
    ['MIT', 'https://github.com/LinaPSP/atmosferas/blob/main/site/public/skills/LICENSE'],
    ['CC BY-NC 4.0', 'https://github.com/LinaPSP/atmosferas/blob/main/LICENSE-CONTENIDO'],
  ];
  for (const [nombre, href] of licencias) {
    if (!html.includes(`href="${href}"`) || !html.includes(`>${nombre}<`)) {
      fail(`${id}: el pie no enlaza ${nombre} (${href})`);
    }
  }
  if (html.includes('todos los derechos reservados')) {
    fail(`${id}: el pie aún usa la reserva antigua «todos los derechos reservados»`);
  }
  if (!html.includes('Sin cookies ni analítica.')) {
    fail(`${id}: sin la nota de cookies`);
  }
  if (!html.includes(`Versión ${pkg.version}`)) {
    fail(`${id}: sin la versión ${pkg.version} de package.json`);
  }
  if (!/Hecho en <a href="https:\/\/univerlab\.org"[^>]*>UniverLab<\/a>/.test(html)) {
    fail(`${id}: sin el crédito Hecho en UniverLab`);
  }
  if (!html.includes('planta urbana 1/1500')) {
    fail(`${id}: sin el crédito del fondo (planta urbana 1/1500)`);
  }
}

// Sin scroll horizontal: ninguna página del pie fija min-width mayor de 390 px
// fuera de un elemento con su propio scroll.
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const id = rel(page);
  const m = /<footer class="colofon"[\s\S]*?<\/footer>/.exec(html);
  if (m && /min-width:\s*(?!0)([4-9]\d{2}|[1-9]\d{3,})px/.test(m[1])) {
    fail(`${id}: el pie fija un min-width mayor de 390 px`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`footer: ${pages.length} página(s), marca, 6 secciones, agentes y fila legal con versión ${pkg.version} verificados`);
