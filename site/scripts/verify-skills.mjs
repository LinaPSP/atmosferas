import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));

const entrada = (slug) => {
  const md = readFileSync(
    join(siteDir, 'src', 'content', 'skills', `${slug}.md`),
    'utf8',
  );
  const name = /^name: (.+)$/m.exec(md)?.[1].trim();
  if (!name) throw new Error(`skills: sin name en ${slug}.md`);
  return { slug, name };
};

const dir = join(siteDir, 'src', 'content', 'skills');
const slugs = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''));
if (slugs.length === 0) throw new Error('skills: content collection vacía');

const entradas = slugs.map(entrada);
const requeridas = ['lab/arquitectura-declarativa/skills/index.html'];
const faltantes = requeridas
  .concat(
    slugs.map((s) => `lab/arquitectura-declarativa/skills/${s}/index.html`),
  )
  .filter((f) => !existsSync(join(dist, f)));
if (faltantes.length) {
  throw new Error(`skills: faltan ruta(s) construidas: ${faltantes.join(', ')}`);
}

const catalogo = readFileSync(join(dist, requeridas[0]), 'utf8');
const chequeos = [
  [catalogo, 'Gusto', 'grupo Gusto'],
  [catalogo, 'Comportamiento', 'grupo Comportamiento'],
  [catalogo, 'Proceso', 'grupo Proceso'],
  [catalogo, 'momentos de sesión', 'conteo de momentos'],
  [catalogo, '/lab/arquitectura-declarativa/skills/', 'enlace a skill'],
  ...entradas.map(({ name }) => [catalogo, name, `skill ${name}`]),
];
for (const [html, esperado, etiqueta] of chequeos) {
  if (!html.includes(esperado)) {
    throw new Error(`skills: falta ${etiqueta} (${esperado})`);
  }
}

const dibujo = readFileSync(
  join(dist, 'lab/arquitectura-declarativa/skills/corregir-sobre-el-dibujo/index.html'),
  'utf8',
);
const chequeosDibujo = [
  [dibujo, 'Archivos del skill', 'sección de assets'],
  [dibujo, 'lienzo.py', 'asset lienzo.py'],
  [dibujo, 'S01@30:55', 'chip de evidencia'],
  [dibujo, '/lab/arquitectura-declarativa/skills/', 'vuelta al catálogo'],
];
for (const [html, esperado, etiqueta] of chequeosDibujo) {
  if (!html.includes(esperado)) {
    throw new Error(`skills: falta ${etiqueta} (${esperado})`);
  }
}

const sinAssets = entradas.filter(
  ({ slug }) =>
    !readFileSync(join(dist, `lab/arquitectura-declarativa/skills/${slug}/index.html`), 'utf8').includes(
      'Archivos del skill',
    ),
);
if (!sinAssets.length) {
  throw new Error('skills: todas las páginas listan assets; se esperaba solo una');
}

console.log(`skills: catálogo y ${entradas.length} skills verificados`);
