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

// Limpieza: desaparecen del catálogo las skills que ya no existen.
for (const f of readdirSync(skillsDestino)) {
  if (!f.endsWith('.md')) continue;
  if (!slugs.includes(f.replace(/\.md$/, ''))) {
    rmSync(resolve(skillsDestino, f));
  }
}
console.log(`sync:declarar: ${slugs.length} skills → ${skillsDestino}`);
