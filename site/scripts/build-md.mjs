// Genera el gemelo markdown de cada página (`<ruta>/index.md`) a partir del
// HTML ya construido (spec req 1: cada página HTML tiene su gemelo, generado
// a build time desde el mismo contenido). Uso: node scripts/build-md.mjs [dist]
// Modelo: UniverLab `scripts/build-md.ts`, sin sellos ni fechas de misión
// (este sitio no los tiene). Diferencia deliberada con el modelo: aquí NO se
// eliminan `<header>`, `<footer>` ni `<nav>` dentro de `<main>` porque llevan
// contenido publicado (títulos de Sobre, índices de portada, notas de fuente);
// quitarlos borraría texto de Lina del gemelo.
import TurndownService from 'turndown';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const VOID_ELEMENTS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img',
  'input', 'link', 'meta', 'source', 'track', 'wbr',
]);

// Quita cada elemento con `aria-hidden="true"` con sus hijos: es decoración
// ya oculta a lectores de pantalla (el lector del gemelo está igual).
function stripAriaHidden(html) {
  const opener = /<([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*\baria-hidden=["']true["'][^>]*>/;
  let out = html;
  for (;;) {
    const match = opener.exec(out);
    if (!match) return out;
    const tag = match[1].toLowerCase();
    const openStart = match.index;
    const openEnd = openStart + match[0].length;
    if (match[0].endsWith('/>') || VOID_ELEMENTS.has(tag)) {
      out = out.slice(0, openStart) + out.slice(openEnd);
      continue;
    }
    const scanner = new RegExp(`<${tag}\\b[^>]*>|</${tag}\\s*>`, 'gi');
    scanner.lastIndex = openEnd;
    let depth = 1;
    let end = -1;
    for (let m = scanner.exec(out); m !== null; m = scanner.exec(out)) {
      if (m[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) { end = m.index + m[0].length; break; }
      } else if (!m[0].endsWith('/>')) {
        depth += 1;
      }
    }
    out = end === -1 ? out.slice(0, openStart) + out.slice(openEnd) : out.slice(0, openStart) + out.slice(end);
  }
}

// Quita los huecos visibles "Por escribir": el gemelo solo convierte lo ya
// publicado, nunca redacta lo pendiente (el comentario <!-- LINA: ... -->
// sale con la limpieza de comentarios).
function stripHuecos(html) {
  const opener = /<([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*\baria-label=["']Por escribir["'][^>]*>/;
  let out = html;
  for (;;) {
    const match = opener.exec(out);
    if (!match) return out;
    const tag = match[1].toLowerCase();
    const openStart = match.index;
    const openEnd = openStart + match[0].length;
    const scanner = new RegExp(`<${tag}\\b[^>]*>|</${tag}\\s*>`, 'gi');
    scanner.lastIndex = openEnd;
    let depth = 1;
    let end = -1;
    for (let m = scanner.exec(out); m !== null; m = scanner.exec(out)) {
      if (m[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) { end = m.index + m[0].length; break; }
      } else if (!m[0].endsWith('/>')) {
        depth += 1;
      }
    }
    out = end === -1 ? out.slice(0, openStart) + out.slice(openEnd) : out.slice(0, openStart) + out.slice(end);
  }
}

export function htmlToMarkdown(html) {
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const content = mainMatch ? mainMatch[1] : bodyMatch ? bodyMatch[1] : '';

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+>/i);
  let canonical = '';
  if (canonicalMatch) {
    const hrefMatch = canonicalMatch[0].match(/href=["']([^"']+)["']/i);
    if (hrefMatch) canonical = hrefMatch[1];
  }

  let cleaned = content;
  // Los comentarios primero: uno que mencione una etiqueta abriría una de
  // las limpiezas de abajo y se comería el resto de la página.
  for (let prev = ''; prev !== cleaned;) {
    prev = cleaned;
    cleaned = cleaned.replace(/<!--[\s\S]*?-->/g, '');
  }
  for (let prev = ''; prev !== cleaned;) {
    prev = cleaned;
    cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script\b[^>]*>/gi, '');
  }
  for (let prev = ''; prev !== cleaned;) {
    prev = cleaned;
    cleaned = cleaned.replace(/<style\b[^>]*>[\s\S]*?<\/style\b[^>]*>/gi, '');
  }
  cleaned = stripAriaHidden(cleaned);
  cleaned = stripHuecos(cleaned);

  const td = new TurndownService({ headingStyle: 'atx' });
  // Tablas: el defecto de Turndown aplana cada celda en su línea y se pierde
  // la fila. Se emite tabla GFM con la primera fila como cabecera.
  td.addRule('table', {
    filter: 'table',
    replacement: (_content, node) => {
      const rows = Array.from(node.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.children).map((cell) =>
          (cell.textContent ?? '').replace(/\s+/g, ' ').trim().replace(/[\\|]/g, (c) => '\\' + c),
        ),
      );
      if (rows.length === 0) return '';
      const width = Math.max(...rows.map((r) => r.length));
      const line = (cells) => `| ${Array.from({ length: width }, (_, i) => cells[i] ?? '').join(' | ')} |`;
      const divider = `| ${Array(width).fill('---').join(' | ')} |`;
      const [header, ...body] = rows;
      return `\n\n${[line(header), divider, ...body.map(line)].join('\n')}\n\n`;
    },
  });
  const markdown = td.turndown(cleaned);

  let frontMatter = '---\n';
  if (title) frontMatter += `title: "${title.replace(/[\\"]/g, (c) => '\\' + c)}"\n`;
  if (canonical) frontMatter += `source: "${canonical}"\n`;
  frontMatter += '---\n\n';

  return frontMatter + markdown;
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

export function main(distDir = resolve(process.cwd(), 'dist')) {
  if (!existsSync(distDir)) {
    console.log('build-md: dist/ no existe, sin gemelos.');
    return { generated: 0, skipped: 0 };
  }
  const pages = walk(distDir).filter((p) => p.endsWith('.html'));
  let generated = 0;
  let skipped = 0;
  for (const page of pages) {
    const rel = page.slice(distDir.length + 1).replace(/\\/g, '/');
    // 404 y _estilo no son páginas del sitio: sin gemelo ni alternate.
    if (rel === '404.html' || rel === '404/index.html' || rel.startsWith('_estilo/')) {
      skipped++;
      continue;
    }
    const md = htmlToMarkdown(readFileSync(page, 'utf8'));
    writeFileSync(page.replace(/\.html$/, '.md'), md, 'utf8');
    generated++;
  }
  console.log(`build-md: ${generated} gemelo(s) markdown (${skipped} omitidos: 404/_estilo).`);
  return { generated, skipped };
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('build-md.mjs');
if (isDirectRun) main(resolve(process.argv[2] ?? 'dist'));
