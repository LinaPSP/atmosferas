// Copia el manual desde el repo hermano `declarar` (solo lectura).
// El build consume únicamente la copia versionada en src/data/declarar/.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const declararDir = process.env.DECLARAR_DIR
  ? resolve(siteDir, process.env.DECLARAR_DIR)
  : resolve(siteDir, '..', '..', 'declarar');
const origen = resolve(declararDir, 'manual', 'entradas.json');
const destino = resolve(siteDir, 'src', 'data', 'declarar', 'manual.json');

if (!existsSync(origen)) {
  console.error(
    `sync:declarar: no se encontró el origen ${origen}.\n` +
      `Ajusta DECLARAR_DIR (ruta al repo declarar, resuelta desde site/).`,
  );
  process.exit(1);
}
mkdirSync(dirname(destino), { recursive: true });
cpSync(origen, destino);
console.log(`sync:declarar: ${origen} → ${destino}`);

// Situaciones: copia verbatim de SITUACIONES desde declarar/manual/build.py
// (lista literal JSON dentro del script Python) a situaciones.json.
// El build solo consume la copia versionada.
const buildPy = resolve(declararDir, 'manual', 'build.py');
if (!existsSync(buildPy)) {
  throw new Error(`sync:declarar: no se encontró ${buildPy}`);
}
const fuentePy = readFileSync(buildPy, 'utf8');
const bloque = fuentePy.match(/SITUACIONES\s*=\s*(\[[\s\S]*?\n\])/);
if (!bloque) {
  throw new Error('sync:declarar: SITUACIONES no encontrado en declarar/manual/build.py');
}
// La lista Python trae coma final; el JSON no la admite.
const situaciones = JSON.parse(bloque[1].replace(/,(\s*[}\]])/g, '$1'));
const destinoSit = resolve(siteDir, 'src', 'data', 'declarar', 'situaciones.json');
writeFileSync(destinoSit, `${JSON.stringify(situaciones, null, 2)}\n`, 'utf8');
console.log(`sync:declarar: SITUACIONES (build.py) → ${destinoSit}`);

// Validaciones: nada se inventa; si falta un dato, el sync falla.
const SIT_IDS = situaciones.map((s) => s.id);
const manual = JSON.parse(readFileSync(destino, 'utf8'));
for (const e of manual) {
  if (!SIT_IDS.includes(e.situacion)) {
    throw new Error(`sync:declarar: entrada ${e.numero} con situacion desconocida (${e.situacion})`);
  }
  if (!e.pregunta || !e.pregunta.trim()) {
    throw new Error(`sync:declarar: entrada ${e.numero} sin pregunta`);
  }
}
for (const num of ['09', '10']) {
  const plantilla = manual.find((e) => e.numero === num);
  const mejor = plantilla.secciones.find((s) => s.titulo === 'Así se entiende mejor');
  if (!mejor || !/<pre>/.test(mejor.html)) {
    throw new Error(`sync:declarar: la plantilla ${num} no trae bloque copiable (<pre>) en "Así se entiende mejor"`);
  }
}

// Skills: copia cada skills/<slug>/SKILL.md a src/content/skills/<slug>.md
// con su frontmatter intacto más los campos calculados hasAssets y assetFiles.
const skillsOrigen = resolve(declararDir, 'skills');
const skillsDestino = resolve(siteDir, 'src', 'content', 'skills');
mkdirSync(skillsDestino, { recursive: true });

const slugs = readdirSync(skillsOrigen).filter((d) => {
  const md = resolve(skillsOrigen, d, 'SKILL.md');
  try {
    return statSync(md).isFile();
  } catch {
    return false;
  }
});

for (const slug of slugs) {
  const src = resolve(skillsOrigen, slug, 'SKILL.md');
  const assetsDir = resolve(skillsOrigen, slug, 'assets');
  let hasAssets = false;
  let assetFiles = [];
  if (existsSync(assetsDir) && statSync(assetsDir).isDirectory()) {
    assetFiles = readdirSync(assetsDir)
      .filter((f) => {
        try {
          return statSync(resolve(assetsDir, f)).isFile();
        } catch {
          return false;
        }
      })
      .sort();
    hasAssets = assetFiles.length > 0;
  }
  const raw = readFileSync(src, 'utf8');
  const apertura = raw.indexOf('---\n');
  const cierre = raw.indexOf('\n---\n', apertura + 4);
  if (apertura !== 0 || cierre === -1) {
    throw new Error(`sync:declarar: frontmatter no reconocido en ${src}`);
  }
  const inyectado =
    `hasAssets: ${hasAssets}\n` +
    `assetFiles: [${assetFiles.map((f) => JSON.stringify(f)).join(', ')}]\n`;
  const conCampos =
    raw.slice(0, cierre + 1) + inyectado + raw.slice(cierre + 1);
  writeFileSync(resolve(skillsDestino, `${slug}.md`), conCampos, 'utf8');
}

// Evidencia: cada skill con references/evidencia.md la copia a
// src/data/declarar/skills/<slug>/evidencia.md (sin el título H1 inicial,
// porque la página aporta su propio h2). Sin evidencia se falla: la página
// promete la sección completa y no puede mentir.
const evidenciaDestino = resolve(siteDir, 'src', 'data', 'declarar', 'skills');
mkdirSync(evidenciaDestino, { recursive: true });
let conEvidencia = 0;
for (const slug of slugs) {
  const origen = resolve(skillsOrigen, slug, 'references', 'evidencia.md');
  if (!existsSync(origen) || !statSync(origen).isFile()) {
    throw new Error(`sync:declarar: sin references/evidencia.md en ${resolve(skillsOrigen, slug)}`);
  }
  const texto = readFileSync(origen, 'utf8');
  const lineas = texto.split('\n');
  let cuerpo = lineas[0].startsWith('# ') ? lineas.slice(1).join('\n').trimStart() : texto;
  // El sitio no publica bitácora.yaml ni sus entradas; conserva las citas a SNN/recap y SNN@mm:ss.
  cuerpo = cuerpo.replace(/,?\s*entradas? [0-9–\- y,]+ de la bitácora S\d\d/g, '');
  mkdirSync(resolve(evidenciaDestino, slug), { recursive: true });
  writeFileSync(resolve(evidenciaDestino, slug, 'evidencia.md'), cuerpo.endsWith('\n') ? cuerpo : `${cuerpo}\n`, 'utf8');
  conEvidencia += 1;
}

// Limpieza: desaparecen del catálogo las skills que ya no existen.
for (const f of readdirSync(skillsDestino)) {
  if (!f.endsWith('.md')) continue;
  if (!slugs.includes(f.replace(/\.md$/, ''))) {
    rmSync(resolve(skillsDestino, f));
  }
}
// La licencia MIT de las skills viaja con ellas (declarar/skills/LICENSE).
const licenciaSkills = resolve(skillsOrigen, 'LICENSE');
if (existsSync(licenciaSkills)) cpSync(licenciaSkills, resolve(evidenciaDestino, 'LICENSE'));

// Limpieza: desaparecen las carpetas de evidencia de skills eliminadas.
for (const f of readdirSync(evidenciaDestino)) {
  if (!statSync(resolve(evidenciaDestino, f)).isDirectory()) continue;
  if (!slugs.includes(f)) {
    rmSync(resolve(evidenciaDestino, f), { recursive: true, force: true });
  }
}
console.log(`sync:declarar: ${slugs.length} skills (${conEvidencia} con evidencia) → ${skillsDestino}`);
