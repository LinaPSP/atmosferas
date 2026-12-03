// Verificador de SEO y descubrimiento de agentes (spec: 404, sitemap,
// robots, llms.txt, agent-skills, metadatos, imágenes, headers).
// Uso: node scripts/verify-seo.mjs dist
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const errors = [];
const fail = (msg) => errors.push(msg);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const pages = walk(dist).filter((p) => p.endsWith('.html'));
if (pages.length === 0) fail('no HTML pages in dist');
const rel = (p) => p.slice(dist.length + 1).replace(/\\/g, '/');
// index.html -> /, obra/san-bernardo/index.html -> /obra/san-bernardo/
const urlOf = (r) => (r === 'index.html' ? '/' : `/${r.replace(/\/index\.html$/, '/').replace(/\.html$/, '.html')}`);

// 1. 404 real: existe y no es la home.
const notFound = join(dist, '404.html');
if (!existsSync(notFound)) {
  fail('falta dist/404.html');
} else {
  const cuerpo = readFileSync(notFound, 'utf8');
  const home = readFileSync(join(dist, 'index.html'), 'utf8');
  if (cuerpo === home) fail('404.html es idéntico a la home (soft 404)');
  if (!/no existe/i.test(cuerpo)) fail('404.html no dice que la página no existe');
}

// 2. Sitemap: índice + sitemap-0 con cada página salvo /_estilo y /404.
const indexXml = join(dist, 'sitemap-index.xml');
if (!existsSync(indexXml)) fail('falta dist/sitemap-index.xml');
const sitemapRefs = existsSync(indexXml)
  ? [...readFileSync(indexXml, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  : [];
if (!sitemapRefs.some((u) => u.endsWith('/sitemap-0.xml'))) {
  fail('sitemap-index.xml no referencia sitemap-0.xml');
}
let sitemapUrls = [];
for (const ref of sitemapRefs) {
  const file = join(dist, ref.split('/').pop());
  if (!existsSync(file)) {
    fail(`sitemap referencia ${ref} pero falta ${file}`);
    continue;
  }
  sitemapUrls.push(...[...readFileSync(file, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
}
const esperadas = pages
  .map((p) => urlOf(rel(p)))
  .filter((u) => u !== '/_estilo/' && u !== '/404.html')
  .sort();
const listadas = [...new Set(sitemapUrls.map((u) => new URL(u).pathname))].sort();
for (const u of esperadas) {
  if (!listadas.includes(u)) fail(`sitemap no lista la página construida ${u}`);
}
for (const u of listadas) {
  if (!esperadas.includes(u)) fail(`sitemap lista una URL que no es página construida: ${u}`);
}
// /sitemap.xml resuelve al índice (redirect estático de Cloudflare Pages).
const redirects = existsSync(join(dist, '_redirects')) ? readFileSync(join(dist, '_redirects'), 'utf8') : '';
if (!/^\/sitemap\.xml\s+\/sitemap-index\.xml\s+301\s*$/m.test(redirects)) {
  fail('_redirects no redirige /sitemap.xml a /sitemap-index.xml con 301');
}
// /lab es un 302 temporal al dossier: sin HTML que opaque el redirect y
// fuera del sitemap.
for (const archivo of ['lab/index.html', 'lab.html']) {
  if (existsSync(join(dist, archivo))) {
    fail(`dist/${archivo} existe y opacaría el 302 de /lab`);
  }
}
for (const u of listadas) {
  if (u === '/lab/' || u === '/lab') fail('sitemap lista /lab, que es un 302');
}
if (!/^\/lab\s+\/lab\/arquitectura-declarativa\/\s+302\s*$/m.test(redirects)) {
  fail('_redirects no redirige /lab a /lab/arquitectura-declarativa/ con 302');
}
if (!/^\/lab\/\s+\/lab\/arquitectura-declarativa\/\s+302\s*$/m.test(redirects)) {
  fail('_redirects no redirige /lab/ a /lab/arquitectura-declarativa/ con 302');
}

// 3. robots.txt: línea Sitemap exacta + Content-Signal exacto, sin cerrar el sitio.
const robots = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!robots) fail('falta dist/robots.txt');
if (!/^Sitemap: https:\/\/atmosferas\.xyz\/sitemap-index\.xml\s*$/m.test(robots)) {
  fail('robots.txt sin la línea Sitemap exacta');
}
if (!/^Content-Signal: search=yes, ai-input=yes, ai-train=no\s*$/m.test(robots)) {
  fail('robots.txt sin la línea Content-Signal exacta');
}

// 4. llms.txt: existe, no vacío, enumera secciones con sus URLs.
const llms = join(dist, 'llms.txt');
if (!existsSync(llms)) {
  fail('falta dist/llms.txt');
} else {
  const texto = readFileSync(llms, 'utf8');
  if (texto.trim().length < 200) fail('llms.txt vacío o demasiado corto');
  for (const ruta of ['https://atmosferas.xyz/', 'https://atmosferas.xyz/obra/san-bernardo/', 'https://atmosferas.xyz/lab/arquitectura-declarativa/']) {
    if (!texto.includes(ruta)) fail(`llms.txt no enlaza ${ruta}`);
  }
  if (/https:\/\/atmosferas\.xyz\/lab\/\)/.test(texto)) {
    fail('llms.txt aún enlaza /lab/, que es un 302');
  }
  for (const esperado of ['arquitectura-declarativa-skills', 'npx skills add LinaPSP/arquitectura-declarativa-skills']) {
    if (!texto.includes(esperado)) fail(`llms.txt no menciona el paquete de skills (${esperado})`);
  }
}

// 5. Agent Skills: índice JSON válido + 4 SKILL.md con frontmatter mínimo.
const indice = join(dist, '.well-known/agent-skills/index.json');
let entradas = [];
if (!existsSync(indice)) {
  fail('falta dist/.well-known/agent-skills/index.json');
} else {
  try {
    const doc = JSON.parse(readFileSync(indice, 'utf8'));
    entradas = doc.skills ?? [];
    if (!Array.isArray(entradas) || entradas.length !== 4) {
      fail(`el índice de skills trae ${entradas.length} entradas, se esperaban 4`);
    }
  } catch {
    fail('el índice de skills no es JSON válido');
  }
}
const slugs = ['sesion-declarada', 'registro-grafico', 'corregir-sobre-el-dibujo', 'reparar-el-malentendido'];
for (const entrada of entradas) {
  for (const campo of ['name', 'type', 'description', 'url', 'digest']) {
    if (!entrada[campo]) fail(`skill sin campo ${campo}: ${JSON.stringify(entrada)}`);
  }
}
for (const slug of slugs) {
  const md = join(dist, 'skills', slug, 'SKILL.md');
  if (!existsSync(md)) {
    fail(`falta dist/skills/${slug}/SKILL.md`);
    continue;
  }
  const texto = readFileSync(md, 'utf8');
  const fm = /^---\n([\s\S]*?)\n---/.exec(texto);
  if (!fm || !/^name: \S+/m.test(fm[1]) || !/^description: \S+/m.test(fm[1])) {
    fail(`SKILL.md de ${slug} sin frontmatter name/description`);
  }
  if (/De dónde sale|transcrip|bitácora/i.test(texto)) {
    fail(`SKILL.md de ${slug} trae material privado (evidencia/transcripción/bitácora)`);
  }
  const entrada = entradas.find((e) => e.name === slug);
  if (entrada) {
    const digest = `sha256:${createHash('sha256').update(readFileSync(md)).digest('hex')}`;
    if (entrada.digest !== digest) fail(`digest del índice no coincide con skills/${slug}/SKILL.md`);
    if (entrada.url !== `https://atmosferas.xyz/skills/${slug}/SKILL.md`) {
      fail(`URL del índice para ${slug} no es la estable: ${entrada.url}`);
    }
  }
}

// 6. Metadatos en cada HTML: title, description, canonical, OG, Twitter, JSON-LD.
const wymaganeLd = { '/': ['Person', 'WebSite'] };
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const id = rel(page);
  const exige = (re, msg) => {
    if (!re.test(html)) fail(`${id}: ${msg}`);
  };
  exige(/<title>[^<]+<\/title>/, 'sin <title>');
  exige(/<meta name="description" content="[^"]{10,}"/, 'sin meta description');
  exige(/<link rel="canonical" href="https:\/\/atmosferas\.xyz\/[^"]*"/, 'sin canonical absoluto en atmosferas.xyz');
  exige(/<meta property="og:title" content="[^"]+"/, 'sin og:title');
  exige(/<meta property="og:description" content="[^"]+"/, 'sin og:description');
  exige(/<meta property="og:url" content="https:\/\/atmosferas\.xyz\/[^"]*"/, 'sin og:url');
  exige(/<meta property="og:image" content="https:\/\/atmosferas\.xyz\/og\/[a-z]+\.jpg"/, 'sin og:image');
  exige(/<meta property="og:locale" content="es_CO"/, 'sin og:locale es_CO');
  exige(/<meta property="og:site_name" content="Atmósferas"/, 'sin og:site_name');
  exige(/<meta name="twitter:card" content="summary_large_image"/, 'sin twitter:card summary_large_image');
  // La imagen para compartir existe en dist con tamaño real.
  const og = /<meta property="og:image" content="https:\/\/atmosferas\.xyz(\/[^"]+)"/.exec(html);
  if (og) {
    const archivo = join(dist, og[1]);
    if (!existsSync(archivo) || statSync(archivo).size < 1024) {
      fail(`${id}: og:image no existe en dist (${og[1]})`);
    }
  }
  for (const tipo of wymaganeLd[urlOf(id)] ?? []) {
    if (!html.includes(`"@type":"${tipo}"`) && !html.includes(`"@type": "${tipo}"`)) {
      fail(`${id}: sin JSON-LD ${tipo}`);
    }
  }
}
// CreativeWork en obra y en investigación, sin resultados ni conclusiones.
for (const ruta of ['obra/san-bernardo/index.html', 'lab/arquitectura-declarativa/index.html']) {
  const html = readFileSync(join(dist, ruta), 'utf8');
  if (!/"@type":"CreativeWork"|"@type": "CreativeWork"/.test(html)) {
    fail(`${ruta}: sin JSON-LD CreativeWork`);
  }
}
for (const bloque of [...readFileSync(join(dist, 'index.html'), 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]) {
  try {
    const doc = JSON.parse(bloque[1]);
    const docs = Array.isArray(doc) ? doc : [doc];
    const persona = docs.find((d) => d['@type'] === 'Person');
    if (persona) {
      const sameAs = Array.isArray(persona.sameAs) ? persona.sameAs.join(' ') : String(persona.sameAs ?? '');
      if (!sameAs.includes('linkedin.com/in/lina-paola-sol')) {
        fail('index.html: el JSON-LD Person no lista LinkedIn en sameAs');
      }
      if (!sameAs.includes('github.com/LinaPSP')) {
        fail('index.html: el JSON-LD Person no lista GitHub en sameAs');
      }
    }
  } catch {
    // El parseo y su error ya se cubren en el chequeo general de JSON-LD.
  }
}
const lds = pages.flatMap((page) =>
  [...readFileSync(page, 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => ({ page: rel(page), cuerpo: m[1] })),
);
if (lds.length === 0) fail('ninguna página trae JSON-LD');
for (const { page, cuerpo } of lds) {
  try {
    JSON.parse(cuerpo);
  } catch {
    fail(`${page}: JSON-LD inválido`);
  }
  if (/resultad|conclus|hallazgo|benchmark|tasa de éxito|win rate/i.test(cuerpo)) {
    fail(`${page}: el JSON-LD afirma resultados o conclusiones`);
  }
}

// 7. Imágenes: ningún <img> sin alt; lo decorativo va oculto.
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  for (const img of imgs) {
    if (!/\salt(="[^"]*")?(?=[\s>])/.test(img)) fail(`${rel(page)}: <img> sin atributo alt`);
    if (/\salt(="")?(?=[\s>])/.test(img) && !/aria-hidden="true"/.test(img)) {
      fail(`${rel(page)}: <img> decorativo sin aria-hidden`);
    }
  }
}

// 8. _headers: seguridad + Link en /*, sin noindex global.
const headers = existsSync(join(dist, '_headers')) ? readFileSync(join(dist, '_headers'), 'utf8') : '';
if (!headers) fail('falta dist/_headers');
for (const linea of [
  'X-Frame-Options: DENY',
  "Content-Security-Policy: frame-ancestors 'none'",
  'Strict-Transport-Security: max-age=31536000; includeSubDomains',
]) {
  if (!headers.includes(linea)) fail(`_headers sin ${linea}`);
}
for (const enlace of ['</sitemap-index.xml>; rel="sitemap"', '</llms.txt>', '</.well-known/agent-skills/index.json>']) {
  if (!headers.includes(enlace)) fail(`_headers sin Link a ${enlace}`);
}

// 9. Marca: favicon, iconos PNG y lockup del header con nombre accesible.
const pngSize = (archivo) => {
  const buf = readFileSync(archivo);
  if (buf.length < 33 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
};
const favicon = join(dist, 'favicon.svg');
if (!existsSync(favicon) || statSync(favicon).size < 100) {
  fail('falta dist/favicon.svg');
}
const ico = join(dist, 'favicon.ico');
if (!existsSync(ico) || statSync(ico).size < 100) {
  fail('falta dist/favicon.ico');
}
for (const [nombre, lado] of [['apple-touch-icon.png', 180], ['icon-512.png', 512]]) {
  const archivo = join(dist, nombre);
  if (!existsSync(archivo)) {
    fail(`falta dist/${nombre}`);
    continue;
  }
  const tamano = pngSize(archivo);
  if (!tamano || tamano.width !== lado || tamano.height !== lado) {
    fail(`dist/${nombre} no mide ${lado}x${lado}`);
  }
}
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const id = rel(page);
  if (!/<link rel="icon" href="\/favicon\.ico\?v=2"[^>]*sizes="48x48"/.test(html)) {
    fail(`${id}: sin enlace al favicon ICO versionado`);
  }
  if (!/<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg\?v=2"/.test(html)) {
    fail(`${id}: sin enlace al favicon SVG versionado`);
  }
  if (html.indexOf('/favicon.ico?v=2') > html.indexOf('/favicon.svg?v=2')) {
    fail(`${id}: el enlace ICO debe ir antes que el SVG`);
  }
  if (!/<link rel="apple-touch-icon"[^>]*href="\/apple-touch-icon\.png\?v=2"/.test(html)) {
    fail(`${id}: sin enlace al apple touch icon versionado`);
  }
  if (!/<link rel="icon" type="image\/png"[^>]*href="\/icon-512\.png\?v=2"/.test(html)) {
    fail(`${id}: sin enlace al icono PNG 512 versionado`);
  }
  if (!/<a class="marca" href="\/" aria-label="Atmósferas, inicio"[^>]*>/.test(html)) {
    fail(`${id}: header sin marca con nombre accesible`);
  } else if (!/<a class="marca"[^>]*>[\s\S]*?<svg[^>]*aria-hidden="true"[\s\S]*?<\/a>/.test(html)) {
    fail(`${id}: marca del header sin SVG decorativo`);
  }
}

// 10. Marca vieja: el arco anterior no aparece en HTML ni SVG (trozos por partes).
const arcoViejo = ['A22 22 0 0 1 82', ' 52'].join('');
const arcoFavicon = ['A6 6 0 0 1 22', ' 14'].join('');
for (const archivo of walk(dist).filter((p) => p.endsWith('.html') || p.endsWith('.svg'))) {
  const texto = readFileSync(archivo, 'utf8');
  if (texto.includes(arcoViejo) || texto.includes(arcoFavicon)) {
    fail(`${rel(archivo)}: trae el arco anterior de la marca`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`seo: ${pages.length} página(s), sitemap con ${listadas.length} URL, 4 skills, metadatos, marca y headers verificados`);
