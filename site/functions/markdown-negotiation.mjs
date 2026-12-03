// Negociación de contenido markdown (spec: cada página en markdown por
// negociación de contenido). Lógica pura en JS para que el test node la
// importe sin tooling; `functions/_middleware.ts` la reexporta al edge.
// Modelo: UniverLab (`wantsMarkdown`, `markdownTwinPath`); sin lo propio
// de UniverLab (MCP, auditorías, roadmap, sign).

// Prefijos que solo sirven build compilado, nunca una página. Astro emite
// assets con hash bajo /_astro/, y un nombre con hash no lleva una extensión
// enumerable: el prefijo es la guarda, no el sufijo.
const ASSET_PREFIXES = ['/_astro/'];

// Sufijos que nunca se reescriben: gemelos ya markdown, datos, texto plano,
// imágenes, fuentes, hojas, scripts y el propio llms.txt. Cubre lo real de
// `site/public` (ico, webp, avif, css, js, woff2) además del modelo.
const MARKDOWN_EXTS = new Set([
  'md', 'json', 'png', 'jpg', 'jpeg', 'svg', 'xml', 'txt', 'mp4',
  'ico', 'webp', 'avif', 'css', 'js', 'woff2',
]);

// true si Accept pide text/markdown (insensible a mayúsculas, con q-value).
// `text/markdown;q=0` significa "no lo quiero" y no cuenta. No se desempata
// por peso contra text/html: con ambos presentes se sirve markdown.
export function wantsMarkdown(accept) {
  if (!accept) return false;
  for (const part of String(accept).split(',')) {
    const segments = part.trim().split(';');
    const media = segments[0].trim().toLowerCase();
    if (media !== 'text/markdown') continue;
    let q = 1;
    for (const param of segments.slice(1)) {
      const [k, v] = param.trim().split('=');
      if (k.trim().toLowerCase() === 'q') q = parseFloat(v);
    }
    if (q === 0 || Number.isNaN(q)) continue;
    return true;
  }
  return false;
}

export function markdownTwinPath(pathname) {
  if (ASSET_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;

  const lastSegment = pathname.split('/').pop() || '';
  if (lastSegment.includes('.')) {
    const ext = lastSegment.split('.').pop().toLowerCase();
    if (MARKDOWN_EXTS.has(ext)) return null;
  }
  let normalized = pathname;
  if (!normalized.endsWith('/')) normalized += '/';
  return `${normalized}index.md`;
}
