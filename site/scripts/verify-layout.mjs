// Verifica el contenedor único y la rejilla editorial en el HTML compilado:
// - cada página usa el <main> común;
// - el CSS compilado fija el contenedor en 76 rem y la rejilla de 12 columnas;
// - las páginas de investigación usan SeccionEditorial (o la rejilla del manual);
// - /sobre/ trae sus cuatro partes en orden.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const pages = walk(dist).filter((p) => p.endsWith('.html'));
const html = (rel) => readFileSync(join(dist, rel), 'utf8');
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

// 1. Contenedor común en cada página.
const sinMain = pages.filter((p) => !readFileSync(p, 'utf8').includes('<main'));
if (sinMain.length) {
  errors.push(`sin <main> común: ${sinMain.map((p) => p.replace(dist, 'dist')).join(', ')}`);
}

const css = cssText();

// 2. Ancho compartido de 76 rem y rejilla de 12 columnas.
if (!/--ancho-pagina\s*:\s*76rem/.test(css)) {
  errors.push('CSS: falta --ancho-pagina: 76rem');
}
if (!/main\s*\{[^}]*max-width\s*:\s*var\(--ancho-pagina\)/.test(css)) {
  errors.push('CSS: el <main> no usa max-width: var(--ancho-pagina)');
}
// La fila interior del header y la del footer comparten el ancho (selectores
// con alcance de Astro: `.nav.astro-x{...}`, por eso `[^{]*`).
if (!/\.nav[^{]*\{[^}]*max-width\s*:\s*var\(--ancho-pagina\)/.test(css)) {
  errors.push('CSS: la fila del header (.nav) no usa var(--ancho-pagina)');
}
if (!/\.contenido[^{]*\{[^}]*max-width\s*:\s*var\(--ancho-pagina\)/.test(css)) {
  errors.push('CSS: la fila del footer (.contenido) no usa var(--ancho-pagina)');
}
if (!/\.rotulo-seccion[^{]*\{[^}]*grid-column\s*:\s*1\s*\/\s*4/.test(css)) {
  errors.push('CSS: el rótulo no ocupa las columnas 1–4');
}
if (!/\.cuerpo-seccion[^{]*\{[^}]*grid-column\s*:\s*4\s*\/\s*13/.test(css)) {
  errors.push('CSS: el cuerpo no ocupa las columnas 4–13');
}
if (!/repeat\(12,\s*minmax\(0,\s*1fr\)\)/.test(css)) {
  errors.push('CSS: falta la rejilla de 12 columnas');
}
if (!/@media\s*\(\s*(?:min-width\s*:\s*1100px|width\s*>=\s*1100px)\s*\)/.test(css)) {
  errors.push('CSS: falta el breakpoint editorial de 1100 px');
}
if (!/\.rotulo-seccion[^{]*\{[^}]*position\s*:\s*sticky/.test(css)) {
  errors.push('CSS: el rótulo de sección no es sticky');
}

// 3. Rejilla editorial en las páginas de investigación.
const conSeccion = [
  'lab/arquitectura-declarativa/index.html',
  'en/lab/declarative-architecture/index.html',
  'sesiones/index.html',
  'sesiones/s01/index.html',
  'sesiones/s02/index.html',
  'sesiones/s03/index.html',
  'sesiones/s04/index.html',
  'sesiones/s05/index.html',
  'skills/index.html',
];
for (const rel of conSeccion) {
  if (!existsSync(join(dist, rel))) {
    errors.push(`${rel}: falta la página compilada`);
    continue;
  }
  const body = html(rel);
  if (!body.includes('seccion-editorial')) {
    errors.push(`${rel}: falta la clase seccion-editorial`);
  }
}
const fichasSkill = pages.filter((p) => p.includes(`${join('skills', '')}`) && !p.endsWith(join('skills', 'index.html')));
if (!fichasSkill.length) errors.push('skills: no hay fichas de skill compiladas');
for (const p of fichasSkill) {
  if (!readFileSync(p, 'utf8').includes('seccion-editorial')) {
    errors.push(`${p.replace(dist, 'dist')}: falta la clase seccion-editorial`);
  }
}
const manuales = [
  'manual/index.html',
  'manual/arranque/index.html',
  'manual/practicar/index.html',
  'manual/laminas/index.html',
];
for (const rel of manuales) {
  if (!existsSync(join(dist, rel))) {
    errors.push(`${rel}: falta la página compilada`);
    continue;
  }
  if (!html(rel).includes('class="manual')) {
    errors.push(`${rel}: falta la rejilla del manual`);
  }
}

// 4. /sobre/ en cuatro partes y en orden.
if (!existsSync(join(dist, 'sobre/index.html'))) {
  errors.push('sobre/index.html: falta la página compilada');
}
const sobre = existsSync(join(dist, 'sobre/index.html')) ? html('sobre/index.html') : '';
const partes = ['id="obra-lab"', 'id="lecturas"', 'id="contacto"'];
const posiciones = partes.map((m) => sobre.indexOf(m));
if (posiciones.some((i) => i === -1)) {
  errors.push('/sobre/: falta alguna de las partes obra-lab, lecturas o contacto');
} else if (!(posiciones[0] < posiciones[1] && posiciones[1] < posiciones[2])) {
  errors.push('/sobre/: las partes no van en orden (obra-lab, lecturas, contacto)');
}
if (!sobre.includes('class="apertura"') || !sobre.includes('class="presentacion"')) {
  errors.push('/sobre/: falta la apertura en dos columnas');
}

// 5. Header en una sola línea centrada y marca del colofón (selectores con
// alcance de Astro: `.nav.astro-x{...}`, por eso `[^{]*`). El SVG de la nav
// es caja en bloque con eje centrado real, sin translateY de compensación.
if (!/\.marca[^{]*\{[^}]*align-items\s*:\s*center/.test(css)) {
  errors.push('CSS: la marca de la nav no centra ópticamente (.marca sin align-items: center)');
}
if (!/\.nav[^{]*\{[^}]*align-items\s*:\s*center/.test(css)) {
  errors.push('CSS: el header no comparte una línea centrada (.nav sin align-items: center)');
}
if (!/\.nav[^{]*\{[^}]*flex-wrap\s*:\s*nowrap/.test(css)) {
  errors.push('CSS: el header puede romperse en dos líneas (.nav sin flex-wrap: nowrap)');
}
if (/\.marca-simbolo[^{]*\{[^}]*translateY\(/.test(css)) {
  errors.push('CSS: el símbolo de la nav desplaza el eje centrado (.marca-simbolo con translateY)');
}
if (!/\.marca-logo[^{]*\{[^}]*translateY\(/.test(css)) {
  errors.push('CSS: el logo del pie sin compensación óptica (.marca-logo sin translateY)');
}

if (errors.length) {
  console.error(`verify-layout: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(
  `verify-layout: OK (${pages.length} páginas con <main>, contenedor 76rem, rejilla 12 columnas y cuatro partes en /sobre/)`,
);
