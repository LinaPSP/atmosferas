import { readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const entradas = JSON.parse(readFileSync(join(siteDir, 'src/data/declarar/manual.json'), 'utf8'));
const requiredFiles = [
  'lab/arquitectura-declarativa/index.html',
  'lab/arquitectura-declarativa/manual/index.html',
  'en/lab/declarative-architecture/index.html',
];
const missingFiles = requiredFiles.filter((file) => !existsSync(join(dist, file)));
if (missingFiles.length) {
  throw new Error(`declarative: missing built route(s): ${missingFiles.join(', ')}`);
}

const spanish = readFileSync(join(dist, requiredFiles[0]), 'utf8');
const manual = readFileSync(join(dist, requiredFiles[1]), 'utf8');
const english = readFileSync(join(dist, requiredFiles[2]), 'utf8');
const assertions = [
  [spanish, 'Arquitectura declarativa asistida por IA', 'Spanish research title'],
  [spanish, 'S05', 'S05 session fact'],
  [spanish, 'Por escribir', 'Lina placeholder'],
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
for (const [html, expected, label] of assertions) {
  if (!html.includes(expected)) throw new Error(`declarative: missing ${label} (${expected})`);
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
