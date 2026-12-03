// Verifica la pagina /sobre/ en el HTML compilado:
// apertura compuesta, tarjetas de Obra y lab, Lecturas destacadas y tira
// de contacto con WhatsApp prellenado y copiado del correo.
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
check(html.includes('wa.me/573223751502?text='), 'el WhatsApp no lleva el mensaje prellenado (?text=)');
check(html.includes('lipaso.lpsp@gmail.com'), 'falta el email lipaso.lpsp@gmail.com');
const tira = html.split('class="tira-contacto"')[1]?.split('</div>')[0] ?? '';
check(tira.includes('linkedin.com/in/lina-paola-sol'), 'falta el enlace de LinkedIn en la tira de contacto');
check(tira.includes('href="https://github.com/LinaPSP"'), 'falta el enlace de GitHub en la tira de contacto');
check(html.includes('id="copiar-correo"'), 'falta el botón Copiar del correo');
check(html.includes('aria-live="polite"'), 'falta la región aria-live del estado de copiado');
check(html.includes('Copiado'), 'falta el estado "Copiado"');
check(/<h2[^>]*>Lecturas<\/h2>/.test(html), 'falta el encabezado <h2>Lecturas</h2>');
check(html.includes('La arquitectura de la felicidad'), 'falta la entrada de La arquitectura de la felicidad');
check(html.includes('En su investigaci'), 'falta el subtitulo "En su investigación"');
// Apertura compuesta: nombre, rol y las tres celdas.
check(html.includes('Lina Paola Solórzano Prieto'), 'falta el nombre en la apertura');
check(/<p class="rol"[^>]*>Arquitecta y topógrafa<\/p>/.test(html), 'el rol no dice «Arquitecta y topógrafa»');
check(!/<p class="rol"[^>]*>Arquitecta<\/p>/.test(html), 'el rol sigue diciendo solo «Arquitecta»');
check(html.includes('Formación') && html.includes('Universidad La Gran Colombia'), 'falta la celda de Formación');
check(html.includes('Especialización en diseño y creación con IA'), 'falta la celda de Hoy');
check(html.includes('atmosferas.xyz'), 'falta la celda de Portafolio');
// Obra y lab: las dos tarjetas enlazan a su página.
check(html.includes('href="/obra/san-bernardo/"'), 'falta la tarjeta de Obra');
check(html.includes('href="/lab/arquitectura-declarativa/"'), 'falta la tarjeta del Lab');
// Las dos líneas de apertura retiradas no vuelven.
check(!html.includes('<p>Arquitecta.</p>'), 'sigue la línea suelta "Arquitecta."');
check(!html.includes('El lab reúne las preguntas abiertas'), 'sigue la línea del lab sobre la presentación');

if (errors.length) {
  console.error(`verify-sobre: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-sobre: OK (apertura, Obra y lab, Lecturas y contacto con WhatsApp, LinkedIn, GitHub y Copiado)');
