import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const entradas = JSON.parse(readFileSync(join(siteDir, 'src/data/declarar/manual.json'), 'utf8'));
const requiredFiles = [
  'lab/index.html',
  'lab/arquitectura-declarativa/index.html',
  'lab/arquitectura-declarativa/manual/index.html',
  'en/lab/declarative-architecture/index.html',
  'lab/arquitectura-declarativa/sesiones/index.html',
  'lab/arquitectura-declarativa/sesiones/s01/index.html',
  'lab/arquitectura-declarativa/sesiones/s02/index.html',
  'lab/arquitectura-declarativa/sesiones/s03/index.html',
];
const missingFiles = requiredFiles.filter((file) => !existsSync(join(dist, file)));
if (missingFiles.length) {
  throw new Error(`declarative: missing built route(s): ${missingFiles.join(', ')}`);
}

const lab = readFileSync(join(dist, requiredFiles[0]), 'utf8');
const spanish = readFileSync(join(dist, requiredFiles[1]), 'utf8');
const manual = readFileSync(join(dist, requiredFiles[2]), 'utf8');
const english = readFileSync(join(dist, requiredFiles[3]), 'utf8');
const sesiones = readFileSync(join(dist, requiredFiles[4]), 'utf8');
const s01 = readFileSync(join(dist, requiredFiles[5]), 'utf8');
const s02 = readFileSync(join(dist, requiredFiles[6]), 'utf8');
const s03 = readFileSync(join(dist, requiredFiles[7]), 'utf8');
const assertions = [
  [lab, 'La pregunta', 'lab question heading'],
  [lab, '¿Qué cambia en la práctica de diseño de una arquitecta cuando deja de comenzar por el dibujo y comienza por declarar intenciones que un agente de IA traduce a código y geometría?', 'research question'],
  [lab, 'Formular una metodología de diseño arquitectónico declarativo asistido por agentes de IA', 'general objective'],
  [lab, 'Caracterizar la necesidad, el contexto y el usuario del diseño declarativo asistido.', 'specific objective 1'],
  [lab, 'Analizar los referentes de modelos, arneses,', 'specific objective 2'],
  [lab, 'Experimentar el paso de la intención al código y a la geometría 3D, registrando cada intento.', 'specific objective 3'],
  [lab, 'Contrastar las combinaciones de modelo, herramienta y', 'specific objective 4'],
  [lab, 'Sistematizar los hallazgos en un manual de lenguaje, un paquete de', 'specific objective 5'],
  [lab, 'Quedan fuera el cálculo estructural, la radicación ante curaduría y la comparación entre marcas.', 'scope line'],
  [spanish, 'Arquitectura declarativa asistida por IA', 'Spanish research title'],
  [spanish, '¿Qué cambia en la práctica de diseño de una arquitecta cuando deja de comenzar por el dibujo y comienza por declarar intenciones que un agente de IA traduce a código y geometría?', 'Spanish research question'],
  [spanish, 'El trabajo de campo está en curso', 'field work in progress'],
  [spanish, '/lab/arquitectura-declarativa/manual/', 'Spanish manual link'],
  [manual, 'Índice de láminas', 'sheet index'],
  [manual, 'aria-pressed', 'accessible overlay control'],
  [manual, 'Calcar la propuesta', 'overlay action'],
  [manual, 'Copiar ficha', 'template copy action'],
  [manual, 'propuesta · por curar', 'proposal stamp'],
  [english, 'in Spanish', 'English language note'],
  [english, '/lab/arquitectura-declarativa/', 'English research link'],
  [english, '/lab/arquitectura-declarativa/manual/', 'English manual link'],
  [lab, 'Cómo corre la investigación', 'lab timeline section'],
  [lab, 'Línea de las cinco sesiones frente a los cinco momentos', 'lab timeline caption'],
  [lab, 'Cómo se registra', 'lab pipeline section'],
  [lab, 'Tubo del registro de cada sesión', 'lab pipeline caption'],
  [lab, 'La herramienta de seguimiento', 'lab tracking tool section'],
  [lab, 'Enlace pendiente', 'lab pending repo link'],
  [lab, '/lab/arquitectura-declarativa/sesiones/', 'lab sessions link'],
  [lab, '/lab/arquitectura-declarativa/manual/', 'lab manual link'],
  [lab, '/lab/arquitectura-declarativa/skills/', 'lab skills link'],
  [lab, '<svg', 'lab inline drawing'],
  [lab, 'F1', 'lab F1 moment'],
  [spanish, 'Las sesiones', 'research sessions section'],
  [spanish, '/lab/arquitectura-declarativa/sesiones/', 'research sessions link'],
  [spanish, '<svg', 'research inline drawing'],
  [sesiones, '/lab/arquitectura-declarativa/sesiones/s01/', 'sessions S01 link'],
  [sesiones, '/lab/arquitectura-declarativa/sesiones/s02/', 'sessions S02 link'],
  [sesiones, '/lab/arquitectura-declarativa/sesiones/s03/', 'sessions S03 link'],
  [s01, 'Gemini', 'S01 model'],
  [s01, 'chat web', 'S01 surface'],
  [s01, '2026-11-30', 'S01 date'],
  [s01, 'prompt A', 'S01 strategy'],
  [s01, 'Eres mi codibujante arquitectónico', 'S01 opening prompt'],
  [s01, 'Recapitula esta conversación para verificarla', 'S01 recap prompt'],
  [s01, 'Según el recap del modelo', 'S01 neutral account'],
  [s01, 'Láminas retenidas', 'S01 held-back notice'],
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
];
// Nothing on public pages may address Lina or show a gap: the lab speaks
// from the report, so the old open questions and gap markers must be gone.
const absences = [
  [lab, 'Preguntas abiertas', 'old open questions'],
  [lab, 'Python → CAD', 'old layer wording'],
  [lab, 'Por escribir', 'Lina placeholder'],
  [lab, '¿Qué quieres averiguar en la especialización?', 'old lab gap'],
  [spanish, 'Por escribir', 'Lina placeholder'],
  [spanish, '¿Cuál es la pregunta de esta investigación?', 'old research gap'],
];
for (const [html, expected, label] of assertions) {
  if (!html.includes(expected)) throw new Error(`declarative: missing ${label} (${expected})`);
}
for (const [html, unexpected, label] of absences) {
  if (html.includes(unexpected)) throw new Error(`declarative: still present ${label} (${unexpected})`);
}
// Nothing compares models or scores a session, and no raw session material
// (audio, video, chat export, manifest, live marks, organicity lessons)
// may leak into the built evidence pages.
const forbidden = [
  'lecciones-organicidad', 'pantalla-con-voz', 'audio-final', 'chat.md',
  'manifiesto', '-recap.txt', '.webm', '.mp3', '.wav',
];
for (const [html, name] of [[lab, 'lab'], [spanish, 'research'], [sesiones, 'index'], [s01, 's01'], [s02, 's02'], [s03, 's03']]) {
  for (const token of forbidden) {
    if (html.includes(token)) throw new Error(`declarative: ${name} references forbidden material (${token})`);
  }
}
// S01 publishes no sheet image and no session asset reference (the footer
// colophon image appears on every page and is not a sheet).
for (const stem of ['s01-p', 's02-p', 's03-p', '_astro/s0']) {
  if (s01.includes(stem)) throw new Error(`declarative: S01 must not reference session sheets (${stem})`);
}
// Session assets: one WebP per sheet page for S02/S03, no PDFs in the site,
// and no S01 asset folder.
const sesionesDir = join(siteDir, 'src/assets/sesiones');
const s02Files = readdirSync(join(sesionesDir, 's02'));
const s03Files = readdirSync(join(sesionesDir, 's03'));
for (const [files, tag] of [[s02Files, 's02'], [s03Files, 's03']]) {
  if (files.length !== 1 || !files[0].endsWith('.webp')) {
    throw new Error(`declarative: expected one WebP in sesiones/${tag}, found: ${files.join(', ')}`);
  }
}
if (existsSync(join(sesionesDir, 's01'))) throw new Error('declarative: sesiones/s01 assets must not exist');
const walkSrc = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walkSrc(join(dir, e.name)) : [join(dir, e.name)],
  );
const pdfs = walkSrc(join(siteDir, 'src')).filter((f) => f.endsWith('.pdf'));
if (pdfs.length) throw new Error(`declarative: PDFs must not be copied into the site (${pdfs.join(', ')})`);
for (const entrada of entradas) {
  if (!manual.includes(entrada.titulo)) {
    throw new Error(`declarative: missing manual entry ${entrada.numero} (${entrada.titulo})`);
  }
  if (!manual.includes(`id="${entrada.slug}"`)) {
    throw new Error(`declarative: missing sheet anchor #${entrada.slug}`);
  }
}
console.log(`declarative: ${requiredFiles.length} routes and ${entradas.length} manual entries verified`);
