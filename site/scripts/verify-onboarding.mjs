// Verifica el onboarding copiable en el HTML compilado: la página
// /onboarding/ trae el bloque del prompt con botón de copiar, /onboarding.txt
// publica el mismo texto en plano y llms.txt lista ambas rutas. Sin nuevas
// dependencias: solo node:fs/path.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const decodificar = (valor) =>
  valor
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const pagina = join(dist, 'onboarding', 'index.html');
check(existsSync(pagina), 'onboarding: falta dist/onboarding/index.html');
const html = existsSync(pagina) ? readFileSync(pagina, 'utf8') : '';

check(html.includes('id="prompt-onboarding"'), 'onboarding: falta el bloque con id="prompt-onboarding"');
check(
  /class="copiar"[^>]*aria-label="Copiar"|aria-label="Copiar"[^>]*class="copiar"/.test(html),
  'onboarding: falta el botón copiar accesible (.copiar con aria-label)',
);
check(html.includes('class="copy-icon"'), 'onboarding: falta el icono SSR (.copy-icon > svg)');
check(html.includes('aria-live="polite"'), 'onboarding: falta la región aria-live del estado de copia');
check(
  html.includes('entenderá el método, preparará el taller portable si tiene terminal y te pedirá los datos iniciales del proyecto'),
  'onboarding: falta la explicación de una línea',
);
for (const esperado of ['/manual/', '/skills/', '/lab/arquitectura-declarativa/', 'arquitectura-declarativa-skills', 'npx skills add LinaPSP', 'https://github.com/LinaPSP/arquitectura-declarativa-ambiente', './preparar.sh']) {
  check(html.includes(esperado), `onboarding: la página no menciona ${esperado}`);
}
check(html.includes('/onboarding.txt'), 'onboarding: la página no enlaza a /onboarding.txt');
check(!html.includes('paquete de arranque'), 'onboarding: la página trae «paquete de arranque»');
check(!/facet/i.test(html), 'onboarding: la página menciona facet');
check(html.includes('propuesta'), 'onboarding: la página no marca el estado «propuesta»');
check(!/<meta name="robots" content="[^"]*noindex/.test(html), 'onboarding: la página lleva noindex');
check(!html.includes('Por escribir'), 'onboarding: la página trae un marcador «Por escribir»');

// /lab es un 302 al dossier y no compila a HTML.
for (const archivo of ['lab/index.html', 'lab.html']) {
  check(!existsSync(join(dist, archivo)), `onboarding: dist/${archivo} existe y opacaría el 302`);
}

// Entradas a /onboarding/: home y skills desde <main>, dossier desde
// #practicar y pie común desde «Para agentes» (alcance estrecho para no
// enmascarar un enlace faltante en el cuerpo).
const principal = (html) => /<main[\s>][\s\S]*?<\/main>/.exec(html)?.[0] ?? '';
const home = existsSync(join(dist, 'index.html')) ? readFileSync(join(dist, 'index.html'), 'utf8') : '';
check(home.includes('<main'), 'onboarding: falta dist para home');
if (home) {
  check(principal(home).includes('/onboarding/'), 'onboarding: home no enlaza a /onboarding/ en <main>');
}
const dossier = join(dist, 'lab', 'arquitectura-declarativa', 'index.html');
check(existsSync(dossier), 'onboarding: falta dist para el dossier');
if (existsSync(dossier)) {
  const uno = readFileSync(dossier, 'utf8');
  const practicar = /<section[^>]*aria-labelledby="practicar"[\s\S]*?<\/section>/.exec(uno)?.[0] ?? '';
  check(practicar.includes('/onboarding/'), 'onboarding: #practicar no enlaza a /onboarding/');
}
const catalogo = join(dist, 'skills', 'index.html');
check(existsSync(catalogo), 'onboarding: falta dist para skills');
if (existsSync(catalogo)) {
  check(principal(readFileSync(catalogo, 'utf8')).includes('/onboarding/'), 'onboarding: skills no enlaza a /onboarding/ en <main>');
}
if (home) {
  const agentes = /<nav class="columna" aria-label="Para agentes"[\s\S]*?<\/nav>/.exec(home)?.[0] ?? '';
  check(agentes.includes('/onboarding/'), 'onboarding: Para agentes no enlaza a /onboarding/');
}

// Texto plano: existe, es el mismo prompt y cabe para pegarlo (< 4.000).
const txtRuta = join(dist, 'onboarding.txt');
check(existsSync(txtRuta), 'onboarding: falta dist/onboarding.txt');
if (existsSync(txtRuta)) {
  const txt = readFileSync(txtRuta, 'utf8');
  check(txt.length > 500, 'onboarding: /onboarding.txt parece vacío');
  check(txt.length < 4000, `onboarding: /onboarding.txt supera 4.000 caracteres (${txt.length})`);
  for (const ancla of ['arquitectura-declarativa-ambiente', './preparar.sh', 'declarar primero, dibujar después', 'sesion-declarada', 'propuesta', 'datos iniciales del proyecto', '¿qué pudimos hacer mejor cada uno?', 'Arquitectura declarativa asistida por IA: de dibujar a declarar']) {
    check(txt.includes(ancla), `onboarding: /onboarding.txt no trae «${ancla}»`);
  }
  check(!txt.includes('paquete de arranque'), 'onboarding: /onboarding.txt trae «paquete de arranque»');
  check(!/facet/i.test(txt), 'onboarding: /onboarding.txt menciona facet');
  const pre = /<pre class="prompt"[^>]*>([\s\S]*?)<\/pre>/.exec(html)?.[1] ?? '';
  const decodificado = pre
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"');
  check(
    decodificado.trim() === txt.trim(),
    'onboarding: el bloque de la página y /onboarding.txt no coinciden',
  );
}

// llms.txt lista la página y el texto plano.
const llmsRuta = join(dist, 'llms.txt');
check(existsSync(llmsRuta), 'onboarding: falta dist/llms.txt');
if (existsSync(llmsRuta)) {
  const llms = readFileSync(llmsRuta, 'utf8');
  check(llms.includes('/onboarding/'), 'onboarding: llms.txt no lista /onboarding/');
  check(llms.includes('/onboarding.txt'), 'onboarding: llms.txt no lista /onboarding.txt');
}

// Botón Prompt en el header de cada página (spec header, req. 1-3): icono
// sparkles con etiqueta «Prompt», nombre accesible, fallback a /onboarding/
// y el mismo texto de /onboarding.txt en data-copy-text.
const paginas = walk(dist).filter((p) => p.endsWith('.html'));
const txtPlano = existsSync(join(dist, 'onboarding.txt')) ? readFileSync(join(dist, 'onboarding.txt'), 'utf8') : null;
let paginasConBoton = 0;
for (const page of paginas) {
  const body = readFileSync(page, 'utf8');
  const rel = page.replace(`${dist}/`, '').replace(/\\/g, '/');
  const nav = (body.match(/<nav[^>]*aria-label="Principal"[\s\S]*?<\/nav>/) ?? [null])[0];
  if (!nav) {
    errors.push(`${rel}: falta el header (<nav aria-label="Principal">)`);
    continue;
  }
  check(nav.includes('class="copy-icon"'), `${rel}: el header no trae el icono SSR (.copy-icon)`);
  check(/class="copy-icon"[^>]*>[\s\S]*?<svg/.test(nav), `${rel}: el header no trae el SVG inline del icono`);
  check(nav.includes('>Prompt<'), `${rel}: el header no trae la etiqueta «Prompt»`);
  check(
    nav.includes('aria-label="Copiar el prompt de arranque"'),
    `${rel}: el header no trae el nombre accesible «Copiar el prompt de arranque»`,
  );
  check(
    nav.includes('data-copy-fallback-href="/onboarding/"'),
    `${rel}: el header no trae el fallback a /onboarding/`,
  );
  check(nav.includes('aria-live="polite"'), `${rel}: el header no trae la región aria-live del estado de copia`);
  check(nav.includes('data-copy-icon="sparkles"'), `${rel}: el header no declara el icono sparkles`);
  check(nav.includes('data-copy-done="Copiado"'), `${rel}: el header no anuncia «Copiado» al terminar`);
  const copiado = /data-copy-text="([^"]*)"/.exec(nav)?.[1];
  check(copiado !== undefined, `${rel}: el header no trae el prompt en data-copy-text`);
  if (copiado !== undefined && txtPlano !== null) {
    check(
      decodificar(copiado).trim() === txtPlano.trim(),
      `${rel}: el data-copy-text del header no coincide con /onboarding.txt`,
    );
  }
  paginasConBoton += 1;
}
check(paginasConBoton > 0, 'onboarding: ninguna página trae el botón Prompt en el header');

if (errors.length > 0) {
  console.error(`verify-onboarding: ${errors.length} fallo(s)\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`verify-onboarding: ok (${paginasConBoton} páginas con botón Prompt en el header)`);
