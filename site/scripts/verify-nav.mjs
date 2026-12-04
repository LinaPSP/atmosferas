// Verifica el header en el HTML compilado (spec marca/nombre/menú, req. 1-4):
// - .nav con eje centrado y sin salto de línea;
// - enlaces del menú con trailing slash y touch target >= 44 px;
// - como máximo un aria-current="page" en el header, con el href de la sección
//   de la página (dossier -> Lab; la home no marca ninguno).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const pages = walk(dist).filter((p) => p.endsWith('.html'));
const cssText = () => {
  const hojas = walk(dist)
    .filter((p) => p.endsWith('.css'))
    .map((p) => readFileSync(p, 'utf8'));
  const inline = walk(dist)
    .filter((p) => p.endsWith('.html'))
    .flatMap((p) => [
      ...readFileSync(p, 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g),
    ])
    .map((m) => m[1]);
  return [...hojas, ...inline].join('\n');
};

const css = cssText();

// 1. Eje centrado y una sola línea (selectores con alcance de Astro:
// `.nav.astro-x{...}`, por eso `[^{]*`).
if (!/\.nav[^{]*\{[^}]*align-items\s*:\s*center/.test(css)) {
  errors.push('CSS: el header (.nav) no centra en el eje (.nav sin align-items: center)');
}
if (!/\.nav[^{]*\{[^}]*flex-wrap\s*:\s*nowrap/.test(css)) {
  errors.push('CSS: el header (.nav) puede romperse en dos líneas (.nav sin flex-wrap: nowrap)');
}
if (!/\.enlaces[^{]*a[^{]*\{[^}]*min-height\s*:\s*44px/.test(css)) {
  errors.push('CSS: los enlaces del menú no alcanzan 44 px (.enlaces a sin min-height: 44px)');
}
// 1b. La sección actual se muestra en el acento (texto o subrayado en
// var(--acento); el texto en tinta + subrayado en acento es el patrón
// accesible porque --acento no pasa AA a 14 px como color de texto).
if (!/aria-current[^\]]*\][^{]*\{[^}]*text-decoration-color\s*:\s*var\(--acento\)/.test(css)) {
  errors.push('CSS: la sección actual no se muestra en el acento (a[aria-current] sin var(--acento))');
}

// 2. Secciones esperadas por ruta compilada.
const seccionDe = (rel) => {
  const ruta = `/${rel.replace(/\\/g, '/').replace(/index\.html$/, '')}`;
  if (ruta.startsWith('/obra/')) return { seccion: 'obra', href: '/obra/san-bernardo/' };
  if (
    ruta.startsWith('/lab/') ||
    ruta.startsWith('/manual/') ||
    ruta.startsWith('/sesiones/') ||
    ruta.startsWith('/skills/')
  ) {
    return { seccion: 'lab', href: '/lab/arquitectura-declarativa/' };
  }
  if (ruta.startsWith('/sobre/')) return { seccion: 'sobre', href: '/sobre/' };
  return { seccion: undefined, href: undefined };
};

for (const page of pages) {
  const body = readFileSync(page, 'utf8');
  const rel = page.replace(`${dist}/`, '').replace(/\\/g, '/');
  const nav = (body.match(/<nav[^>]*aria-label="Principal"[\s\S]*?<\/nav>/) ?? [null])[0];
  if (!nav) {
    errors.push(`${rel}: falta el header (<nav aria-label="Principal">)`);
    continue;
  }
  const vigentes = [...nav.matchAll(/<a[^>]*href="([^"]+)"[^>]*aria-current="page"[^>]*>|<a[^>]*aria-current="page"[^>]*href="([^"]+)"[^>]*>/g)];
  if (vigentes.length > 1) {
    errors.push(`${rel}: el header marca más de una sección actual (${vigentes.length})`);
    continue;
  }
  const { href } = seccionDe(rel);
  if (href === undefined) {
    if (vigentes.length !== 0) {
      errors.push(`${rel}: el header no debe marcar sección actual`);
    }
    continue;
  }
  if (vigentes.length !== 1) {
    errors.push(`${rel}: el header no marca la sección actual (${href})`);
    continue;
  }
  const marcado = vigentes[0][1] ?? vigentes[0][2];
  if (marcado !== href) {
    errors.push(`${rel}: el header marca ${marcado}, esperaba ${href}`);
  }
}

// 3. Botón Prompt del header (spec header, FR1/FR4): una línea con 44 px y
// colapso a solo-ícono en angosto sin ocultar el botón.
if (!/\.boton-copiar--header[^{]*\{[^}]*min-height\s*:\s*44px/.test(css)) {
  errors.push('CSS: el botón Prompt del header no alcanza 44 px (.boton-copiar--header sin min-height: 44px)');
}
if (!/\.boton-copiar--header[^{]*\{[^}]*min-width\s*:\s*44px/.test(css)) {
  errors.push('CSS: el botón Prompt del header no alcanza 44 px de ancho (.boton-copiar--header sin min-width: 44px)');
}
if (!/\.boton-copiar--header[^{]*\.boton-copiar-texto[^{]*\{[^}]*clip-path\s*:\s*inset\(50%\)/.test(css)) {
  errors.push(
    'CSS: el header no colapsa el botón Prompt a solo-ícono en angosto (falta recorte con clip en .boton-copiar-texto)',
  );
}
const reglasHeader = [...css.matchAll(/\.boton-copiar--header[^{]*\{([^}]*)\}/g)].map((m) => m[1]);
if (reglasHeader.length === 0) {
  errors.push('CSS: falta la variante de header del botón Prompt (.boton-copiar--header)');
} else if (reglasHeader.some((cuerpo) => /display\s*:\s*none/.test(cuerpo))) {
  errors.push('CSS: el botón Prompt del header se oculta en algún ancho (display: none)');
}

// 4. Trailing slash en los tres enlaces del menú, en cada página.
for (const page of pages) {
  const body = readFileSync(page, 'utf8');
  const rel = page.replace(`${dist}/`, '').replace(/\\/g, '/');
  const nav = (body.match(/<nav[^>]*aria-label="Principal"[\s\S]*?<\/nav>/) ?? [null])[0];
  if (!nav) continue;
  for (const href of ['/obra/san-bernardo/', '/lab/arquitectura-declarativa/', '/sobre/']) {
    if (!nav.includes(`href="${href}"`)) {
      errors.push(`${rel}: el menú no enlaza a ${href} (trailing slash)`);
    }
  }
  const posEnlaces = nav.indexOf('class="enlaces"');
  const posPrompt = nav.indexOf('nav-prompt');
  if (posEnlaces !== -1 && posPrompt !== -1 && posPrompt < posEnlaces) {
    errors.push(`${rel}: el botón Prompt debe ir después del menú (.enlaces)`);
  }
}

if (errors.length) {
  console.error(`verify-nav: FALLA\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`verify-nav: OK (${pages.length} páginas con header en una línea, 44 px y sección actual)`);
