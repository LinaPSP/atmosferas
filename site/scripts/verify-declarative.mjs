import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const entradas = JSON.parse(readFileSync(join(siteDir, 'src/data/declarar/manual.json'), 'utf8'));
const requiredFiles = [
  'lab/arquitectura-declarativa/index.html',
  'manual/index.html',
  'manual/laminas/index.html',
  'manual/arranque/index.html',
  'manual/practicar/index.html',
  'sesiones/index.html',
  'sesiones/s01/index.html',
  'sesiones/s02/index.html',
  'sesiones/s03/index.html',
  'sesiones/s04/index.html',
  'sesiones/s05/index.html',
  'skills/index.html',
  'skills/sesion-declarada/index.html',
  'skills/registro-grafico/index.html',
  'skills/corregir-sobre-el-dibujo/index.html',
  'skills/reparar-el-malentendido/index.html',
  'en/lab/declarative-architecture/index.html',
];
const missingFiles = requiredFiles.filter((file) => !existsSync(join(dist, file)));
if (missingFiles.length) {
  throw new Error(`declarative: missing built route(s): ${missingFiles.join(', ')}`);
}

const readHtml = (file) => readFileSync(join(dist, file), 'utf8');
const uno = readHtml('lab/arquitectura-declarativa/index.html');
// /lab es un 302 temporal al dossier: la fuente se preserva sin compilar.
for (const archivo of ['lab/index.html', 'lab.html']) {
  if (existsSync(join(dist, archivo))) {
    throw new Error(`declarative: dist/${archivo} existe y opacaría el _redirects 302`);
  }
}
if (!existsSync(join(siteDir, 'src/pages/lab/_index.astro'))) {
  throw new Error('declarative: falta la fuente preservada src/pages/lab/_index.astro');
}
const manual = readHtml('manual/index.html');
const sesiones = readHtml('sesiones/index.html');
const s01 = readHtml('sesiones/s01/index.html');
const s02 = readHtml('sesiones/s02/index.html');
const s03 = readHtml('sesiones/s03/index.html');
const s04 = readHtml('sesiones/s04/index.html');
const s05 = readHtml('sesiones/s05/index.html');
const cuatro = readHtml('skills/index.html');
const skill = readHtml('skills/sesion-declarada/index.html');
const english = readHtml('en/lab/declarative-architecture/index.html');

const sinCajetin = (page) => page.replace(/<nav class="titulo-dossier"[\s\S]*?<\/nav>/, '');
const sinSubnav = (page) => page.replace(/<ol class="herramientas"[\s\S]*?<\/ol>/, '');
// El header (Nav) marca la sección actual con su propio aria-current;
// no es celda del cajetín y se excluye del conteo.
const sinNav = (page) => page.replace(/<nav[^>]*aria-label="Principal"[\s\S]*?<\/nav>/, '');
const laminas = readHtml('manual/laminas/index.html');
const arranque = readHtml('manual/arranque/index.html');
const practicar = readHtml('manual/practicar/index.html');
for (const [page, name] of [
  [uno, '01'], [manual, '02'], [laminas, '02/laminas'], [arranque, '02/arranque'], [practicar, '02/practicar'],
  [sesiones, '03'], [s01, 's01'], [s02, 's02'], [s03, 's03'], [s04, 's04'], [s05, 's05'],
  [cuatro, '04'], [skill, 'sesion-declarada'],
  [readHtml('skills/registro-grafico/index.html'), 'registro-grafico'],
  [readHtml('skills/corregir-sobre-el-dibujo/index.html'), 'corregir-sobre-el-dibujo'],
  [readHtml('skills/reparar-el-malentendido/index.html'), 'reparar-el-malentendido'], [english, 'en'],
]) {
  // 1 celda actual del cajetín principal; las páginas 02 suman la subcelda de herramienta.
  const corrientes = (sinNav(sinSubnav(page)).match(/aria-current="page"/g) ?? []).length;
  if (corrientes !== 1) throw new Error(`declarative: ${name} debe marcar una sola celda actual (${corrientes})`);
  if (!page.includes('aria-label="Partes del dossier"')) throw new Error(`declarative: ${name} sin cajetín`);
  for (const href of ['/lab/arquitectura-declarativa/', '/manual/', '/sesiones/', '/skills/']) {
    if (!page.includes(`href="${href}"`)) throw new Error(`declarative: ${name} sin enlace a ${href}`);
  }
}
for (const [page, name] of [[manual, '02'], [laminas, '02/laminas'], [arranque, '02/arranque'], [practicar, '02/practicar']]) {
  const herramientas = (page.match(/<ol class="herramientas"[\s\S]*?<\/ol>/) ?? [''])[0].match(/aria-current="page"/g) ?? [];
  if (herramientas.length !== 1) throw new Error(`declarative: ${name} debe marcar una sola herramienta actual (${herramientas.length})`);
  if (!page.includes('aria-label="Herramientas de 02 Practicar"')) throw new Error(`declarative: ${name} sin subnav de herramientas`);
}
const assertions = [
  [uno, '¿Qué cambia en la práctica de diseño de una arquitecta cuando deja de comenzar por el dibujo y comienza por declarar intenciones que un agente de IA traduce a código y geometría?', 'research question'],
  [uno, 'Formular una metodología de diseño arquitectónico declarativo asistido por agentes de IA', 'general objective'],
  [uno, 'Caracterizar la necesidad, el contexto y el usuario del diseño declarativo asistido.', 'specific objective 1'],
  [uno, 'Analizar los referentes de modelos, arneses,', 'specific objective 2'],
  [uno, 'Experimentar el paso de la intención al código y a la geometría 3D, registrando cada intento.', 'specific objective 3'],
  [uno, 'Contrastar las combinaciones de modelo, herramienta y', 'specific objective 4'],
  [uno, 'Sistematizar los hallazgos en un manual de lenguaje, un paquete de', 'specific objective 5'],
  [uno, 'Quedan fuera el cálculo estructural, la radicación ante curaduría y la comparación entre marcas.', 'scope line'],
  [uno, 'aria-labelledby="practicar"', '02 tools section'],
  [uno, 'href="/manual/arranque/"', '02 arranque tool link'],
  [uno, 'href="/manual/practicar/"', '02 practicar tool link'],
  [uno, 'href="/manual/laminas/"', '02 laminas link'],
  [uno, 'Línea de las seis sesiones frente a los cinco momentos', 'timeline caption'],
  [uno, 'S05 · Claude Code · Opus 5.5', 'timeline S05 row'],
  [uno, 'Nivel 2 · skills, subagentes, canopy', 'timeline S05 strategy'],
  [uno, 'S06 · grafo canopy · sintética', 'timeline S06 row'],
  [uno, 'Nivel 3 · intención → resultado', 'timeline S06 strategy'],
  [uno, 'S06 · grafo de agentes canopy', 'session list S06'],
  [uno, '5 de 6 sesiones', 'dossier session count'],
  [uno, 'Tubo del registro de cada sesión', 'pipeline caption'],
  [uno, 'Cómo funciona el servicio', 'blueprint section'],
  [uno, 'Cómo leer la lámina', 'blueprint reading heading'],
  [uno, 'EVIDENCIA FÍSICA', 'blueprint layer 1'],
  [uno, 'ARQUITECTA', 'blueprint layer 2'],
  [uno, 'AGENTE VISIBLE', 'blueprint layer 3'],
  [uno, 'HERRAMIENTAS', 'blueprint layer 4'],
  [uno, 'INTEGRACIÓN', 'blueprint layer 5'],
  [uno, 'SOPORTE', 'blueprint layer 6'],
  [uno, 'F1 Vibe', 'blueprint F1'],
  [uno, 'F2 Traducción', 'blueprint F2'],
  [uno, 'Materialización 3D', 'blueprint F3'],
  [uno, 'F4 Curaduría', 'blueprint F4'],
  [uno, 'Consolidación', 'blueprint F5'],
  [uno, 'Decisión: fijar la intención o pedir otra lectura', 'blueprint decision legend'],
  [uno, 'retorno entre momentos', 'blueprint line legend'],
  [uno, 'oculto para la arquitecta', 'blueprint visibility legend'],
  [uno, 'LÍNEA DE VISIBILIDAD', 'blueprint visibility line'],
  [uno, 'reitera', 'blueprint return 1'],
  [uno, 'otra pasada', 'blueprint return 2'],
  [uno, 'autoentrevista', 'blueprint return 3'],
  [uno, 'Declarar antes de ejecutar.', 'rule 1'],
  [uno, 'Contraste con retorno visual.', 'rule 2'],
  [uno, 'Todo intento se registra sin fricción.', 'rule 3'],
  [uno, 'La arquitecta decide.', 'rule 4'],
  [uno, 'Agente cronista', 'actor cronista'],
  [uno, 'Arnés y conectores', 'actor arnes'],
  [uno, 'Arquitectos y estudiantes', 'actor destinatarios'],
  [uno, 'Puntos de fallo y mejoras', 'failures section'],
  [uno, 'propuesta', 'failure state'],
  [uno, 'viewBox="0 0 1180 748"', 'blueprint viewBox'],
  [uno, '<svg', 'blueprint inline drawing'],
  [laminas, 'Índice de láminas', 'sheet index'],
  [laminas, 'aria-pressed', 'accessible overlay control'],
  [laminas, 'Calcar la propuesta', 'overlay action'],
  [laminas, 'Copiar ficha', 'template copy action'],
  [laminas, 'propuesta · por curar', 'proposal stamp'],
  [english, 'in Spanish', 'English language note'],
  [english, '/lab/arquitectura-declarativa/', 'English research link'],
  [english, '/manual/', 'English manual link'],
  [sesiones, '/sesiones/s01/', 'sessions S01 link'],
  [sesiones, '/sesiones/s02/', 'sessions S02 link'],
  [sesiones, '/sesiones/s03/', 'sessions S03 link'],
  [sesiones, '/sesiones/s04/', 'sessions S04 link'],
  [sesiones, 'S01, S02, S03, S04 y S05', 'sessions registered range'],
  [sesiones, 'S06 es la siguiente', 'sessions next line'],
  [sesiones, 'Nivel 3 · sintética: de una intención a un resultado', 'sessions next synthetic'],
  [sesiones, 'Las citas de Lina se publican textuales', 'sessions timestamp policy'],
  [sesiones, 'la marca de tiempo que trae el recap', 'sessions timestamp source'],
  [s01, 'Gemini', 'S01 model'],
  [s01, 'chat web', 'S01 surface'],
  [s01, '2026-11-30', 'S01 date'],
  [s01, 'prompt A', 'S01 strategy'],
  [s01, 'Eres mi codibujante arquitectónico', 'S01 opening prompt'],
  [s01, 'Recapitula esta conversación para verificarla', 'S01 recap prompt'],
  [s01, 'Según el recap del modelo', 'S01 neutral account'],
  [s01, 'S01-1', 'S01 produced sheet'],
  [s01, 'Copiar', 'S01 copy control'],
  [s01, 'aria-live', 'S01 copy status'],
  [s02, 'Claude Opus 5.5', 'S02 model'],
  [s02, '2026-12-01', 'S02 date'],
  [s02, 'Eres mi codibujante arquitectónico', 'S02 opening prompt'],
  [s02, 'Recapitula esta conversación para verificarla', 'S02 recap prompt'],
  [s02, 'Según el recap del modelo', 'S02 neutral account'],
  [s02, 'loading="lazy"', 'S02 lazy image'],
  [s02, 'Fig. S02-1', 'S02 sheet caption'],
  [s02, 'Abrir a tamaño completo', 'S02 full-size sheet link'],
  [s03, 'Gemini', 'S03 model'],
  [s03, 'prompt B', 'S03 strategy'],
  [s03, '2026-12-02', 'S03 date'],
  [s03, 'diseño progresivo y trazable', 'S03 opening prompt'],
  [s03, 'Recapitula esta conversación para verificarla', 'S03 recap prompt'],
  [s03, 'Según el recap del modelo', 'S03 neutral account'],
  [s03, 'La grabación en vivo de esta sesión se perdió', 'S03 lost recording note'],
  [s03, 'revisión narrada', 'S03 narrated review note'],
  [s03, 'loading="lazy"', 'S03 lazy image'],
  [s03, 'Fig. S03-1', 'S03 sheet caption'],
  [s03, 'Abrir a tamaño completo', 'S03 full-size sheet link'],
  [s03, 'render conceptual', 'S03 alt text names the render'],
  [s04, 'Claude Opus 5.5', 'S04 model'],
  [s04, 'prompt B', 'S04 strategy'],
  [s04, '2026-12-02', 'S04 date'],
  [s05, 'Claude Code', 'S05 model'],
  [s05, 'Opus 5.5', 'S05 model version'],
  [s05, 'terminal con visor y lienzo', 'S05 surface'],
  [s05, 'Nivel 2', 'S05 strategy'],
  [s05, '2026-12-02', 'S05 date'],
  [s05, 'Cómo empieza la sesión', 'S05 start section'],
  [s05, 'no tiene prompt de apertura', 'S05 no opening prompt'],
  [s05, 'guía de la sesión', 'S05 guide attribution'],
  [s05, 'Según el recap del agente', 'S05 neutral account'],
  [s05, 'S05@05:49', 'S05 quote mark 1'],
  [s05, 'p2@31:29', 'S05 quote mark 2'],
  [s05, 'Puedo delegarte esa tarea a tu recomendación.', 'S05 verbatim quote'],
  [s05, 'Fig. S05-1', 'S05 first sheet caption'],
  [s05, 'Fig. S05-16', 'S05 last sheet caption'],
  [s05, 'Corte A-A', 'S05 sheet title from cartouche'],
  [s05, 'loading="lazy"', 'S05 lazy images'],
  [s05, 'Abrir a tamaño completo', 'S05 full-size link'],
  [s05, 'href="/sesiones/s04/"', 'S05 previous sheet link'],
  [s04, 'diseño progresivo y trazable', 'S04 opening prompt'],
  [s04, 'Recapitula esta conversación para verificarla', 'S04 recap prompt'],
  [s04, 'Según el recap del modelo', 'S04 neutral account'],
  [s04, 'Sin registro en vivo publicado', 'S04 no live record note'],
  [s04, 'loading="lazy"', 'S04 lazy image'],
  [s04, 'Fig. S04-1', 'S04 sheet caption'],
  [s04, 'Abrir a tamaño completo', 'S04 full-size sheet link'],
  [s04, 'materialidad propuesta', 'S04 alt text names the proposed materiality'],
];
for (const [html, expected, label] of assertions) {
  if (!html.includes(expected)) throw new Error(`declarative: missing ${label} (${expected})`);
}

// El lema vive en la cabeza del dossier; la bitácora queda oculta hasta que
// haya una entrada pública con título, y #registro lo dice en una línea.
const cabeza = (uno.match(/<header\b[^>]*class="[^"]*\bcabeza-dossier\b[^"]*"[^>]*>[\s\S]*?<\/header>/) ?? [''])[0];
if (!cabeza.includes('La restricción también es materia de diseño.')) {
  throw new Error('declarative: 01 sin el lema en .cabeza-dossier');
}
if (uno.includes('id="bitacora"')) throw new Error('declarative: 01 muestra #bitacora sin entradas públicas');
if (uno.includes('(sin título)')) throw new Error('declarative: 01 muestra una entrada sin título');
if (uno.includes('plantilla vacía')) throw new Error('declarative: 01 muestra la plantilla vacía');
const registro = (uno.match(/<section\b[^>]*aria-labelledby="registro"[^>]*>[\s\S]*?<\/section>/) ?? [''])[0];
if (!/La bitácora de campo es privada; la evidencia pública está en <a href="\/sesiones\/"[^>]*>\/sesiones\/<\/a>\./.test(registro)) {
  throw new Error('declarative: 01 sin la línea de bitácora privada en #registro');
}

const sinPie = (page) => page.replace(/<footer class="colofon"[\s\S]*?<\/footer>/, '');
// El pie común (Colofon) enlaza todas las secciones en cada página por spec
// del colofón; no es cuerpo editorial de 01 y se excluye del chequeo.
// La línea de bitácora privada en #registro también enlaza /sesiones/ por
// spec y se excluye antes de buscar movimientos fuera del cajetín.
const sinAvisoBitacora = (page) => page.replace(/<p class="nota-dato"[^>]*>La bitácora de campo es privada[\s\S]*?<\/p>/, '');
const sinMovimientos = sinAvisoBitacora(sinPie(sinCajetin(uno))).replace(/<section[^>]*aria-labelledby="practicar"[\s\S]*?<\/section>/, '');
for (const href of ['href="/manual/"', 'href="/sesiones/"', 'href="/skills/"']) {
  if (sinMovimientos.includes(href)) throw new Error(`declarative: 01 mueve fuera del cajetín (${href})`);
}
for (const cta of ['Abrir el índice de sesiones', 'Leer el manual de lenguaje', 'Ver el catálogo de skills']) {
  if (uno.includes(cta)) throw new Error(`declarative: 01 mantiene CTA viejo (${cta})`);
}

const labAbsences = [
  [uno, '¿Cuál es la pregunta de esta investigación?', 'old research gap'],
  [uno, 'id="preguntas"', 'old open questions'],
  [uno, 'Python → CAD', 'old layer wording'],
  [uno, 'Por escribir', 'Lina placeholder'],
  [uno, 'Cinco sesiones de dibujo declarativo', 'old five-session paragraph'],
  [sesiones, 'S05 pendiente.', 'old pending line'],
  [sesiones, 'S01 a S04', 'old registered range'],
  [sesiones, 'S05 y S06 pendientes', 'old pending sentence'],
  [sesiones, 'las marcas de tiempo', 'old no-timestamps policy'],
  [s04, 'sin fecha publicada', 'old S04 undated note'],
  [s05, 'id="apertura"', 'old opening prompt section in S05'],
  [s05, 'El prompt de cierre usado en esta sesión', 'old recap prompt in S05'],
];
for (const [html, unexpected, label] of labAbsences) {
  if (html.includes(unexpected)) throw new Error(`declarative: still present ${label} (${unexpected})`);
}

const cajetinFuente = readFileSync(join(siteDir, 'src/components/TituloDossier.astro'), 'utf8');
if (cajetinFuente.includes('<script')) throw new Error('declarative: el cajetín no lleva JavaScript');

const forbidden = [
  'lecciones-organicidad', 'pantalla-con-voz', 'audio-final', 'chat.md',
  'manifiesto', '-recap.txt', '.webm', '.mp3', '.wav',
];
for (const [html, name] of [[uno, '01'], [sesiones, 'index'], [s01, 's01'], [s02, 's02'], [s03, 's03'], [s04, 's04'], [s05, 's05']]) {
  for (const token of forbidden) {
    if (html.includes(token)) throw new Error(`declarative: ${name} references forbidden material (${token})`);
  }
}
for (const stem of ['s02-p', 's03-p']) {
  if (s01.includes(stem)) throw new Error(`declarative: S01 must not reference session sheets (${stem})`);
}
const sesionesDir = join(siteDir, 'src/assets/sesiones');
const s02Files = readdirSync(join(sesionesDir, 's02'));
const s03Files = readdirSync(join(sesionesDir, 's03'));
const s04Files = readdirSync(join(sesionesDir, 's04'));
for (const [files, tag] of [[s02Files, 's02'], [s03Files, 's03'], [s04Files, 's04']]) {
  if (files.length !== 1 || !files[0].endsWith('.webp')) {
    throw new Error(`declarative: expected one WebP in sesiones/${tag}, found: ${files.join(', ')}`);
  }
}
const s05Files = readdirSync(join(sesionesDir, 's05')).filter((f) => f.endsWith('.webp')).sort();
const s05Esperados = Array.from({ length: 16 }, (_, i) => `s05-l${String(i + 1).padStart(2, '0')}.webp`);
if (s05Files.length !== 16 || s05Files.some((f, i) => f !== s05Esperados[i])) {
  throw new Error(`declarative: expected s05-l01.webp … s05-l16.webp in sesiones/s05, found: ${s05Files.join(', ')}`);
}
const walkSrc = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walkSrc(join(dir, e.name)) : [join(dir, e.name)],
  );
const pdfs = walkSrc(join(siteDir, 'src')).filter((f) => f.endsWith('.pdf'));
if (pdfs.length) throw new Error(`declarative: PDFs must not be copied into the site (${pdfs.join(', ')}`);
const planPdfs = walkSrc(join(siteDir, 'src')).filter((f) => /blueprint.*\.pdf$/i.test(f) || /service-blueprint.*\.pdf$/i.test(f));
if (planPdfs.length) throw new Error(`declarative: blueprint PDF must not be copied into the site (${planPdfs.join(', ')})`);
if (walkSrc(dist).some((f) => /blueprint.*\.pdf$/i.test(f))) {
  throw new Error('declarative: blueprint PDF must not be copied into dist');
}
for (const entrada of entradas) {
  if (!laminas.includes(entrada.titulo)) {
    throw new Error(`declarative: missing manual entry ${entrada.numero} (${entrada.titulo})`);
  }
  if (!laminas.includes(`id="${entrada.slug}"`)) {
    throw new Error(`declarative: missing sheet anchor #${entrada.slug}`);
  }
  if (!manual.includes(`id="${entrada.slug}"`)) {
    throw new Error(`declarative: missing answer anchor #${entrada.slug} on landing`);
  }
}
console.log(`declarative: ${requiredFiles.length} routes and ${entradas.length} manual entries verified`);
