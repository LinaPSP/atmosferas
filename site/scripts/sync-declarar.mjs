// Copia el manual desde el repo hermano `declarar` (solo lectura).
// El build consume únicamente la copia versionada en src/data/declarar/.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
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
