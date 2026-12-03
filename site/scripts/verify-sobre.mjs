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
// Presentación de Lina: texto íntegro, en orden.
const textos = [
  'Pensar el espacio. Interpretar el mundo. Expandir la creación.',
  'Territorio, pensamiento arquitectónico e inteligencia artificial.',
  'Mi formación converge en tres campos de conocimiento que, desde distintas escalas y perspectivas, construyen una mirada integral del espacio: la topografía, la arquitectura y el diseño y creación con inteligencia artificial.',
  'La topografía aborda el territorio desde su configuración física, geométrica y espacial. Sobre esta lectura territorial, la arquitectura profundiza en las relaciones entre espacio, tiempo, memoria y experiencia humana. En ella encuentro una profunda capacidad de expresión: la posibilidad de convertir la materia en significado y el espacio en una experiencia que conmueve, representa y permanece.',
  'En continuidad con esta mirada, el diseño y creación con inteligencia artificial abre un campo de exploración en torno a los vínculos entre pensamiento, tecnología y creación. Me interesa entender cómo esta tecnología interviene en el razonamiento proyectual, transforma los procesos de ideación y ofrece nuevos caminos para concebir la arquitectura, sin desplazar la sensibilidad, el criterio ni la intención humana que le dan sentido.',
  'Tres campos, una convergencia: conocer el territorio, profundizar en el significado del espacio y expandir las posibilidades del pensamiento creativo.',
];
let ultimo = -1;
for (const texto of textos) {
  const pos = html.indexOf(texto);
  check(pos !== -1, `falta el párrafo de la presentación: «${texto.slice(0, 48)}…»`);
  check(pos > ultimo, `la presentación no conserva el orden ante: «${texto.slice(0, 48)}…»`);
  if (pos !== -1) ultimo = pos;
}
// Retrato en la apertura, con alt que la nombra.
check(/<img[^>]*alt="[^"]*Lina[^"]*"/.test(html), 'falta el retrato con alt que nombre a Lina');
// Cita entre la apertura y la sección de obra y lab.
const cita = '«Somos lo que habitamos».';
const atribucion = '— Adaptado de la edición en español de La arquitectura de la felicidad (De Botton, 2008)';
check(html.includes(cita), 'falta la cita «Somos lo que habitamos».');
check(html.includes(atribucion), 'falta la atribución de la cita');
const posCita = html.indexOf(cita);
const posObraLab = html.indexOf('id="obra-lab"');
check(posCita !== -1 && posObraLab !== -1 && posCita < posObraLab, 'la cita no está antes de la sección de obra y lab');
check(posCita > ultimo, 'la cita no está después de la presentación');
// Las dos líneas de apertura retiradas no vuelven.
check(!html.includes('<p>Arquitecta.</p>'), 'sigue la línea suelta "Arquitecta."');
check(!html.includes('El lab reúne las preguntas abiertas'), 'sigue la línea del lab sobre la presentación');

if (errors.length) {
  console.error(`verify-sobre: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log('verify-sobre: OK (apertura, Obra y lab, Lecturas y contacto con WhatsApp, LinkedIn, GitHub y Copiado)');
