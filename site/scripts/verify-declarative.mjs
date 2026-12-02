import { readFileSync, existsSync } from 'node:fs';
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
];
const missingFiles = requiredFiles.filter((file) => !existsSync(join(dist, file)));
if (missingFiles.length) {
  throw new Error(`declarative: missing built route(s): ${missingFiles.join(', ')}`);
}

const lab = readFileSync(join(dist, requiredFiles[0]), 'utf8');
const spanish = readFileSync(join(dist, requiredFiles[1]), 'utf8');
const manual = readFileSync(join(dist, requiredFiles[2]), 'utf8');
const english = readFileSync(join(dist, requiredFiles[3]), 'utf8');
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
  [spanish, 'El trabajo de campo está por hacerse', 'field work pending'],
  [spanish, '/lab/arquitectura-declarativa/manual/', 'Spanish manual link'],
  [manual, 'Índice de láminas', 'sheet index'],
  [manual, 'aria-pressed', 'accessible overlay control'],
  [manual, 'Calcar la propuesta', 'overlay action'],
  [manual, 'Copiar ficha', 'template copy action'],
  [manual, 'propuesta · por curar', 'proposal stamp'],
  [english, 'in Spanish', 'English language note'],
  [english, '/lab/arquitectura-declarativa/', 'English research link'],
  [english, '/lab/arquitectura-declarativa/manual/', 'English manual link'],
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
for (const entrada of entradas) {
  if (!manual.includes(entrada.titulo)) {
    throw new Error(`declarative: missing manual entry ${entrada.numero} (${entrada.titulo})`);
  }
  if (!manual.includes(`id="${entrada.slug}"`)) {
    throw new Error(`declarative: missing sheet anchor #${entrada.slug}`);
  }
}
console.log(`declarative: ${requiredFiles.length} routes and ${entradas.length} manual entries verified`);
