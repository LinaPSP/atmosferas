// Verifica las reglas por bot y el catálogo ARD en el build compilado:
// robots.txt con Content-Signal dentro del grupo User-agent:* y grupos
// explícitos por bot de IA, ai-catalog.json, security.txt y su anuncio en
// _headers. Sin dependencias: solo node:fs/path.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

// 1. robots.txt: grupos por bot, señal dentro del grupo * y Sitemap/Agentmap.
const robotsRuta = join(dist, 'robots.txt');
check(existsSync(robotsRuta), 'agentes: falta dist/robots.txt');
const robots = existsSync(robotsRuta) ? readFileSync(robotsRuta, 'utf8') : '';
const grupos = [];
let actual = null;
for (const linea of robots.split('\n')) {
  const agente = /^User-agent:\s*(.+?)\s*$/.exec(linea)?.[1];
  if (agente) {
    actual = { agente, lineas: [] };
    grupos.push(actual);
  } else if (actual) {
    actual.lineas.push(linea.trim());
  }
}
const SENAL = 'Content-Signal: search=yes, ai-input=yes, ai-train=no';
const estrella = grupos.find((grupo) => grupo.agente === '*');
check(!!estrella, 'agentes: robots.txt sin grupo User-agent: *');
check(!!estrella && estrella.lineas.includes(SENAL), 'agentes: Content-Signal fuera del grupo User-agent: *');
check(!!estrella && estrella.lineas.includes('Allow: /'), 'agentes: el grupo * no abre el sitio con Allow: /');
const permitidos = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot'];
const entrenamiento = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'];
for (const bot of [...permitidos, ...entrenamiento]) {
  check(grupos.some((grupo) => grupo.agente === bot), `agentes: robots.txt sin grupo User-agent: ${bot}`);
}
for (const bot of permitidos) {
  const grupo = grupos.find((g) => g.agente === bot);
  if (grupo) check(grupo.lineas.includes('Allow: /'), `agentes: ${bot} sin Allow: /`);
}
for (const bot of entrenamiento) {
  const grupo = grupos.find((g) => g.agente === bot);
  if (grupo) {
    check(grupo.lineas.includes(SENAL), `agentes: ${bot} sin Content-Signal ai-train=no`);
    check(!grupo.lineas.some((linea) => /^Disallow:/.test(linea)), `agentes: ${bot} cierra el sitio con Disallow`);
  }
}
check(/^Sitemap: https:\/\/atmosferas\.xyz\/sitemap-index\.xml\s*$/m.test(robots), 'agentes: robots.txt sin la línea Sitemap exacta');
check(/^Agentmap: https:\/\/atmosferas\.xyz\/\.well-known\/ai-catalog\.json\s*$/m.test(robots), 'agentes: robots.txt sin la línea Agentmap exacta');

// 2. ai-catalog.json: manifiesto ARD válido con las 4 entradas en español.
const catalogoRuta = join(dist, '.well-known', 'ai-catalog.json');
check(existsSync(catalogoRuta), 'agentes: falta dist/.well-known/ai-catalog.json');
let entradas = null;
if (existsSync(catalogoRuta)) {
  try {
    const doc = JSON.parse(readFileSync(catalogoRuta, 'utf8'));
    check(doc.specVersion === '1.0', 'agentes: ai-catalog.json sin specVersion "1.0"');
    check(doc.host?.identifier === 'did:web:atmosferas.xyz', 'agentes: ai-catalog.json sin host did:web:atmosferas.xyz');
    entradas = doc.entries;
  } catch {
    check(false, 'agentes: ai-catalog.json no es JSON válido');
  }
}
if (Array.isArray(entradas)) {
  check(entradas.length === 4, `agentes: ai-catalog.json trae ${entradas.length} entradas, se esperaban 4`);
  const urls = [
    'https://atmosferas.xyz/.well-known/agent-skills/index.json',
    'https://atmosferas.xyz/llms.txt',
    'https://atmosferas.xyz/onboarding.txt',
    'https://github.com/LinaPSP/arquitectura-declarativa-skills',
  ];
  for (const url of urls) {
    check(entradas.some((entrada) => entrada.url === url), `agentes: ai-catalog.json no cubre ${url}`);
  }
  for (const entrada of entradas) {
    for (const campo of ['identifier', 'displayName', 'description']) {
      check(!!entrada[campo], `agentes: entrada sin ${campo}: ${JSON.stringify(entrada)}`);
    }
    const preguntas = entrada.representativeQueries;
    check(Array.isArray(preguntas) && preguntas.length > 0, `agentes: entrada sin representativeQueries: ${entrada.identifier}`);
    check(
      Array.isArray(preguntas) && preguntas.some((pregunta) => /[áéíóúñ¿¡]/.test(pregunta)),
      `agentes: representativeQueries sin español: ${entrada.identifier}`,
    );
  }
}

// 3. security.txt: contacto publicado, caducidad futura y canonical.
const securityRuta = join(dist, '.well-known', 'security.txt');
check(existsSync(securityRuta), 'agentes: falta dist/.well-known/security.txt');
if (existsSync(securityRuta)) {
  const security = readFileSync(securityRuta, 'utf8');
  check(/^Contact: mailto:lipaso\.lpsp@gmail\.com\s*$/m.test(security), 'agentes: security.txt sin el contacto publicado');
  const expira = /^Expires:\s*(.+?)\s*$/m.exec(security)?.[1];
  check(!!expira && !Number.isNaN(Date.parse(expira)) && new Date(expira) > new Date(), 'agentes: security.txt sin Expires futuro');
  check(/^Canonical: https:\/\/atmosferas\.xyz\/\.well-known\/security\.txt\s*$/m.test(security), 'agentes: security.txt sin Canonical exacto');
}

// 4. _headers: la home anuncia el ARD y cada archivo nuevo lleva Content-Type.
const headersRuta = join(dist, '_headers');
check(existsSync(headersRuta), 'agentes: falta dist/_headers');
if (existsSync(headersRuta)) {
  const headers = readFileSync(headersRuta, 'utf8');
  check(headers.includes('</.well-known/ai-catalog.json>'), 'agentes: _headers no anuncia ai-catalog.json en Link');
  for (const ruta of ['/.well-known/ai-catalog.json', '/.well-known/security.txt']) {
    const bloque = new RegExp(`^${ruta.replace(/\./g, '\\.')}\\s*\\n((?:\\s+.*\\n?)+)`, 'm').exec(headers)?.[1] ?? '';
    check(/^\s*Content-Type:/m.test(bloque), `agentes: _headers sin Content-Type para ${ruta}`);
  }
}

if (errors.length > 0) {
  console.error(`verify-agentes: ${errors.length} fallo(s)\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-agentes: ok');
