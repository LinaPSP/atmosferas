// Verifica el onboarding copiable en el HTML compilado: la página
// /onboarding/ trae el bloque del prompt con botón de copiar, /onboarding.txt
// publica el mismo texto en plano y llms.txt lista ambas rutas. Sin nuevas
// dependencias: solo node:fs/path.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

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
  html.includes('entenderá el método y te pedirá el paquete de arranque'),
  'onboarding: falta la explicación de una línea',
);
for (const esperado of ['/manual/', '/skills/', 'arquitectura-declarativa-skills', 'npx skills add LinaPSP']) {
  check(html.includes(esperado), `onboarding: la página no menciona ${esperado}`);
}
check(html.includes('/onboarding.txt'), 'onboarding: la página no enlaza a /onboarding.txt');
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
  for (const ancla of ['declarar primero, dibujar después', 'sesion-declarada', 'paquete de arranque', 'propuesta']) {
    check(txt.includes(ancla), `onboarding: /onboarding.txt no trae «${ancla}»`);
  }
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

if (errors.length > 0) {
  console.error(`verify-onboarding: ${errors.length} fallo(s)\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-onboarding: ok');
