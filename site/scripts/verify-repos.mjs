// Verifica los enlaces a los repositorios públicos de Lina en el HTML compilado:
// el pie enlaza al repositorio del sitio y a su GitHub, las páginas del manual,
// del catálogo de skills y del lab declaran su fuente abierta, y ningún enlace
// apunta a github.com/LinaPSP/declarar ni a github.com/LinaPSP/ambiente-S05.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const files = walk(dist).filter((path) => path.endsWith('.html'));
if (files.length === 0) {
  console.error('verify-repos: no hay páginas HTML en dist');
  process.exit(1);
}
const pages = new Map(files.map((path) => [path.slice(dist.length + 1).replace(/\\/g, '/'), readFileSync(path, 'utf8')]));
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

const GITHUB = 'https://github.com/LinaPSP';
const REPO = 'https://github.com/LinaPSP/atmosferas';
const prohibidas = ['github.com/LinaPSP/declarar', 'github.com/LinaPSP/ambiente-S05'];
const pieDe = (html) => /<footer class="colofon"[^>]*>[\s\S]*?<\/footer>/.exec(html)?.[0] ?? '';
const fuenteDe = (html) => /Fuente abierta:\s*<a href="([^"]+)"/.exec(html)?.[1] ?? null;

for (const [nombre, html] of pages) {
  // El pie (Colofon) se renderiza en todas las páginas vía Base.
  const pie = pieDe(html);
  check(pie !== '', `${nombre}: no encuentra el pie (.colofon)`);
  check(pie.includes(`href="${REPO}"`), `${nombre}: el pie no enlaza al repositorio del sitio (${REPO})`);
  check(pie.includes(`href="${GITHUB}"`), `${nombre}: el pie no enlaza al GitHub (${GITHUB})`);
  for (const prohibida of prohibidas) {
    check(!html.includes(prohibida), `${nombre}: enlace prohibido a ${prohibida}`);
  }
}

// Fuente abierta: manual, catálogo de skills y dossier del lab.
const fuentes = {
  'manual/index.html': `${REPO}/tree/main/site/src/data/declarar`,
  'skills/index.html': 'https://github.com/LinaPSP/arquitectura-declarativa-skills',
  'lab/arquitectura-declarativa/index.html': REPO,
};
for (const [nombre, esperada] of Object.entries(fuentes)) {
  const html = pages.get(nombre);
  if (!html) {
    check(false, `${nombre}: falta la página compilada`);
    continue;
  }
  const enlace = fuenteDe(html);
  check(enlace !== null, `${nombre}: falta la línea «Fuente abierta»`);
  check(enlace === esperada, `${nombre}: «Fuente abierta» enlaza a ${enlace ?? 'nada'}, se esperaba ${esperada}`);
}

if (errors.length) {
  console.error(`verify-repos: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`verify-repos: OK (${pages.size} página(s) con pie a ${REPO} y ${GITHUB}; fuente abierta en manual, skills y lab; sin URLs prohibidas)`);
