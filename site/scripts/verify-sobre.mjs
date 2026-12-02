// Verifica la pagina /sobre/ en el HTML compilado:
// enlace de WhatsApp restaurado, email visible y seccion "Lecturas".
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const page = walk(dist).find((path) => path.endsWith(join('sobre', 'index.html')));
if (!page) {
  console.error('verify-sobre: no se encontro sobre/index.html');
  process.exit(1);
}
const html = readFileSync(page, 'utf8');
const errors = [];
const check = (ok, mensaje) => {
  if (!ok) errors.push(mensaje);
};

check(html.includes('href="https://wa.me/573223751502'), 'falta el enlace de WhatsApp (wa.me/573223751502)');
check(html.includes('lipaso.lpsp@gmail.com'), 'falta el email lipaso.lpsp@gmail.com');
check(/<h2[^>]*>Lecturas<\/h2>/.test(html), 'falta el encabezado <h2>Lecturas</h2>');
check(html.includes('La arquitectura de la felicidad'), 'falta la entrada de La arquitectura de la felicidad');
check(html.includes('En su investigaci'), 'falta el subtitulo "En su investigación"');

if (errors.length) {
  console.error(`verify-sobre: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-sobre: OK (WhatsApp, email y Lecturas presentes)');
