// Verificador de gemelos markdown (spec: cada página en markdown por
// negociación de contenido). Uso: node scripts/verify-twins.mjs dist
// Revisa: un index.md junto a cada HTML indexable, gemelos con front-matter,
// sin fugas (script/LINA/Por escribir/noindex), alternate en cada HTML,
// Vary en _headers y gemelos listados en llms.txt.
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
const rel = (p) => p.slice(dist.length + 1).replace(/\\/g, '/');

const TWINLESS = new Set(['404.html', '_estilo/index.html']);
const isTwinless = (r) => r === '404.html' || r.startsWith('_estilo/');
const pages = walk(dist).filter((p) => p.endsWith('.html') && !isTwinless(rel(p)));

// 1. Cada HTML indexable tiene su index.md con front-matter title + source.
for (const page of pages) {
  const id = rel(page);
  const twin = page.replace(/\.html$/, '.md');
  if (!existsSync(twin)) {
    fail(`falta el gemelo ${rel(twin)} junto a ${id}`);
    continue;
  }
  const md = readFileSync(twin, 'utf8');
  if (md.trim().length < 50) fail(`${rel(twin)}: gemelo vacío o demasiado corto`);
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(md);
  if (!fm) fail(`${rel(twin)}: sin front-matter`);
  else {
    if (!/^title: ".+"$/m.test(fm[1])) fail(`${rel(twin)}: front-matter sin title`);
    if (!/^source: "https:\/\/atmosferas\.xyz\//m.test(fm[1])) fail(`${rel(twin)}: front-matter sin source`);
  }
  // 2. Sin fugas: el gemelo solo convierte lo ya publicado.
  if (/<script/i.test(md)) fail(`${rel(twin)}: trae <script`);
  if (/noindex/i.test(md)) fail(`${rel(twin)}: trae noindex`);
  if (/LINA:/.test(md)) fail(`${rel(twin)}: trae hueco <!-- LINA`);
  if (/Por escribir/.test(md)) fail(`${rel(twin)}: trae hueco visible sin redactar`);
}

// 3. Sin huérfanos ni gemelos de assets: todo .md generado es index.md
// junto a un index.html. SKILL.md es fuente publicada, no gemelo (req 3).
for (const file of walk(dist).filter((p) => p.endsWith('.md'))) {
  const id = rel(file);
  if (id.endsWith('/SKILL.md')) continue;
  if (id.includes('/_astro/')) fail(`${id}: gemelo bajo /_astro/`);
  if (!id.endsWith('/index.md') && id !== 'index.md') fail(`${id}: gemelo fuera de <ruta>/index.md`);
  const html = file.replace(/\.md$/, '.html');
  if (!existsSync(html)) fail(`${id}: gemelo sin HTML hermana`);
  if (isTwinless(rel(html))) fail(`${id}: gemelo de página excluida (404/_estilo)`);
}

// 4. Cada HTML indexable anuncia su gemelo; 404 y _estilo no anuncian ninguno.
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const id = rel(page);
  const can = /<link rel="canonical" href="([^"]+)"/.exec(html);
  if (!can) { fail(`${id}: sin canonical para derivar el alternate`); continue; }
  const base = can[1].endsWith('/') ? can[1] : `${can[1]}/`;
  const espera = `<link rel="alternate" type="text/markdown" href="${base}index.md"`;
  if (!html.includes(espera)) fail(`${id}: sin alternate exacto a ${base}index.md`);
}
for (const r of [...TWINLESS]) {
  const twinless = join(dist, r);
  if (existsSync(twinless) && readFileSync(twinless, 'utf8').includes('rel="alternate" type="text/markdown"')) {
    fail(`${r}: página excluida con alternate markdown`);
  }
}

// 5. _headers: Vary en /* y respaldo text/markdown para *.md.
const headers = existsSync(join(dist, '_headers')) ? readFileSync(join(dist, '_headers'), 'utf8') : '';
if (!headers) fail('falta dist/_headers');
else {
  if (!/^\/\*\s*\n(?:[ \t]+.*\n)*?[ \t]+Vary: Accept/m.test(headers)) fail('_headers sin Vary: Accept en el bloque /*');
  if (!/text\/markdown/.test(headers)) fail('_headers sin respaldo text/markdown para gemelos');
}

// 6. llms.txt: cada página listada tiene su línea markdown vecina y el gemelo existe.
const llms = join(dist, 'llms.txt');
if (!existsSync(llms)) {
  fail('falta dist/llms.txt');
} else {
  const lines = readFileSync(llms, 'utf8').split('\n');
  const pageLink = /^- \[([^\]]+)\]\((https:\/\/atmosferas\.xyz(\/[^)]*?\/))\)/;
  lines.forEach((line, i) => {
    const m = pageLink.exec(line);
    if (!m) return;
    const next = (lines[i + 1] ?? '').trim();
    const espera = `- [${m[1]} (markdown)](${m[2]}index.md)`;
    if (next !== espera) {
      fail(`llms.txt: tras "${line.trim()}" falta "${espera}"`);
      return;
    }
    if (!existsSync(join(dist, `${m[3].replace(/^\//, '')}index.md`))) {
      fail(`llms.txt: el gemelo ${m[2]}index.md no existe en dist`);
    }
  });
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`twins: ${pages.length} página(s) con gemelo, alternate, Vary y llms.txt verificados`);
