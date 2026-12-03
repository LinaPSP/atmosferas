import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(process.argv[2] ?? 'dist');
const siteDir = resolve(fileURLToPath(new URL('..', import.meta.url)));

const dir = join(siteDir, 'src', 'content', 'skills');
const slugs = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''))
  .sort();
const esperados = ['corregir-sobre-el-dibujo', 'registro-grafico', 'reparar-el-malentendido', 'sesion-declarada'];
if (slugs.join(',') !== esperados.join(',')) {
  throw new Error(`skills: se esperaban 4 skills (${esperados.join(', ')}); hay: ${slugs.join(', ')}`);
}

const requeridas = ['skills/index.html'].concat(
  slugs.map((s) => `skills/${s}/index.html`),
);
const faltantes = requeridas.filter((f) => !existsSync(join(dist, f)));
if (faltantes.length) {
  throw new Error(`skills: faltan ruta(s) construidas: ${faltantes.join(', ')}`);
}

const catalogo = readFileSync(join(dist, requeridas[0]), 'utf8');
const posiciones = ['sesion-declarada', 'registro-grafico', 'corregir-sobre-el-dibujo', 'reparar-el-malentendido']
  .map((s) => [s, catalogo.indexOf(s)]);
for (const [s, pos] of posiciones) {
  if (pos === -1) throw new Error(`skills: el catálogo no nombra ${s}`);
}
for (let i = 1; i < posiciones.length; i++) {
  if (posiciones[i][1] < posiciones[i - 1][1]) {
    throw new Error(`skills: orden del flujo roto: ${posiciones[i - 1][0]} debe ir antes de ${posiciones[i][0]}`);
  }
}
for (const esperado of ['Entrada', 'se carga al arrancar', 'Herramienta de seguimiento', 'Lienzo compartido', 'Enlace pendiente']) {
  if (!catalogo.includes(esperado)) throw new Error(`skills: el catálogo no trae ${esperado}`);
}

const evidencias = {
  'sesion-declarada': 'apartamento de 80 metros cuadrados',
  'registro-grafico': 'escala de grises, proyecciones con líneas segmentadas',
  'corregir-sobre-el-dibujo': 'la estás dejando fuera del eje B',
  'reparar-el-malentendido': 'no me estás entendiendo',
};
for (const [slug, fragmento] of Object.entries(evidencias)) {
  const pagina = readFileSync(join(dist, `skills/${slug}/index.html`), 'utf8');
  const evidencia = readFileSync(join(siteDir, 'src', 'data', 'declarar', 'skills', slug, 'evidencia.md'), 'utf8');
  const textoEvidencia = evidencia.replace(/^# .*\n+/, '').trim().slice(0, 100);
  if (!pagina.includes('De dónde sale, completo')) {
    throw new Error(`skills: ${slug} sin sección de evidencia`);
  }
  if (!pagina.includes(fragmento)) {
    throw new Error(`skills: ${slug} sin su evidencia distintiva (${fragmento})`);
  }
  if (!pagina.includes(textoEvidencia)) {
    throw new Error(`skills: ${slug} evidencia no coincide con la fuente completa`);
  }
  if (!pagina.includes('← Entregables') || !pagina.includes('href="/skills/"')) {
    throw new Error(`skills: ${slug} sin vuelta a Entregables`);
  }
  const conAssets = pagina.includes('Archivos del skill');
  if (slug === 'corregir-sobre-el-dibujo') {
    if (!conAssets) throw new Error('skills: corregir-sobre-el-dibujo debe listar sus archivos');
    for (const archivo of ['lienzo.py', 'LEEME.md']) {
      if (!pagina.includes(archivo)) throw new Error(`skills: falta el asset ${archivo}`);
    }
  } else if (conAssets) {
    throw new Error(`skills: solo corregir-sobre-el-dibujo lista assets; ${slug} también lo hace`);
  }
}

if (!catalogo.includes('https://github.com/LinaPSP/atmosferas/blob/main/site/public/skills/LICENSE')) {
  throw new Error('skills: el catálogo no enlaza la LICENSE MIT en GitHub');
}
if (!catalogo.includes('MIT')) {
  throw new Error('skills: el catálogo no declara la licencia MIT');
}

// Instalación con el CLI `skills` (spec: comando del paquete y repo en el catálogo).
const REPO_PAQUETE = 'https://github.com/LinaPSP/arquitectura-declarativa-skills';
const COMANDO_PAQUETE = 'npx skills add LinaPSP/arquitectura-declarativa-skills';
if (!catalogo.includes(COMANDO_PAQUETE)) {
  throw new Error('skills: el catálogo no trae el comando de instalación del paquete');
}
if (!catalogo.includes(REPO_PAQUETE)) {
  throw new Error('skills: el catálogo no enlaza al repositorio del paquete de skills');
}
for (const slug of slugs) {
  const pagina = readFileSync(join(dist, `skills/${slug}/index.html`), 'utf8');
  const comando = `${COMANDO_PAQUETE} --skill ${slug}`;
  if (!pagina.includes(comando)) {
    throw new Error(`skills: ${slug} sin su comando de instalación (${comando})`);
  }
  const carpeta = `${REPO_PAQUETE}/tree/main/skills/${slug}`;
  if (!pagina.includes(carpeta)) {
    throw new Error(`skills: ${slug} sin enlace a su carpeta en GitHub (${carpeta})`);
  }
}

// El copiado comparte el botón con morphicons: icono copia en SSR dentro de
// `.copy-icon`, etiqueta accesible y estado aria-live en el grupo.
for (const [nombre, html] of [['catálogo', catalogo], ...slugs.map((s) => [s, readFileSync(join(dist, `skills/${s}/index.html`), 'utf8')])]) {
  if (!/<button[^>]*class="boton-copiar"[^>]*aria-label="[^"]+"/.test(html)) {
    throw new Error(`skills: ${nombre} sin botón de copiar accesible`);
  }
  if (!/class="copy-icon"[^>]*aria-hidden="true"[^>]*><svg/.test(html)) {
    throw new Error(`skills: ${nombre} sin el icono copia estático (SSR) del botón`);
  }
  if (!/class="estado-copia"[^>]*aria-live="polite"/.test(html) && !/aria-live="polite"[^>]*class="estado-copia"/.test(html)) {
    throw new Error(`skills: ${nombre} sin la región aria-live del estado de copiado`);
  }
}

for (const vieja of ['lab/arquitectura-declarativa/skills', 'skills/recap-que-verifica']) {
  if (existsSync(join(dist, vieja))) throw new Error(`skills: la ruta vieja sigue construida (${vieja})`);
}

// El morph (req. 3) no se comprueba en el HTML: se exige que el paquete y el
// cliente compartido sigan ahí, para que quitarlo rompa las pruebas.
const pkg = JSON.parse(readFileSync(join(siteDir, 'package.json'), 'utf8'));
if (!pkg.dependencies?.morphicons) {
  throw new Error('skills: falta la dependencia morphicons del botón de copia');
}
const morph = readFileSync(join(siteDir, 'src', 'lib', 'copy-morph.ts'), 'utf8');
for (const pieza of ['defineMorphIcon', 'morphTo(', 'reduced-motion', 'COPY_DONE_MS']) {
  if (!morph.includes(pieza)) {
    throw new Error(`skills: copy-morph.ts perdió el morph compartido (${pieza})`);
  }
}

console.log(`skills: catálogo y ${slugs.length} skills verificados`);
