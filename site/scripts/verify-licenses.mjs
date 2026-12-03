// Verificador de archivos de licencia (spec: Apache 2.0, MIT, CC BY-NC 4.0).
// Uso: node scripts/verify-licenses.mjs dist
// Sin dependencias: solo node:fs y node:path.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));
const raiz = resolve(siteDir, '..');
const errors = [];
const fail = (msg) => errors.push(msg);

const exigir = (ruta, etiqueta) => {
  if (!existsSync(ruta)) {
    fail(`licencias: falta ${etiqueta} (${ruta})`);
    return;
  }
  if (!statSync(ruta).isFile() || statSync(ruta).size === 0) {
    fail(`licencias: ${etiqueta} está vacío (${ruta})`);
  }
};

// Raíz: Apache 2.0 y CC BY-NC 4.0.
exigir(join(raiz, 'LICENSE'), 'LICENSE (Apache 2.0)');
exigir(join(raiz, 'LICENSE-CONTENIDO'), 'LICENSE-CONTENIDO (CC BY-NC 4.0)');

// MIT en las tres carpetas del paquete de skills.
exigir(join(siteDir, 'public', 'skills', 'LICENSE'), 'site/public/skills/LICENSE (MIT)');
exigir(join(siteDir, 'src', 'content', 'skills', 'LICENSE'), 'site/src/content/skills/LICENSE (MIT)');
exigir(
  join(siteDir, 'src', 'data', 'declarar', 'skills', 'LICENSE'),
  'site/src/data/declarar/skills/LICENSE (MIT)',
);

// La LICENSE MIT se publica con el sitio.
exigir(join(dist, 'skills', 'LICENSE'), 'dist/skills/LICENSE publicado');

// El metadato del paquete declara Apache 2.0.
try {
  const pkg = JSON.parse(readFileSync(join(siteDir, 'package.json'), 'utf8'));
  if (pkg.license !== 'Apache-2.0') {
    fail(`licencias: package.json declara license=${JSON.stringify(pkg.license)}; se esperaba "Apache-2.0"`);
  }
} catch (err) {
  fail(`licencias: no se pudo leer site/package.json (${err.message})`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('licencias: LICENSE, LICENSE-CONTENIDO y las 3 LICENSE MIT verificados, con dist/skills/LICENSE y package.json');
