// Verifica que la profesión de Lina se enuncie como «arquitecta y topógrafa»
// en todo el sitio compilado (spec: Lina as architect and topographer).
// Uso: node scripts/verify-profesion.mjs dist
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const raiz = resolve(dist, '..', '..');
const errores = [];
const falla = (m) => errores.push(m);
const PROFESION = 'Arquitecta y topógrafa';
const PROFESION_MIN = 'arquitecta y topógrafa';

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const sinProfesionSola = (texto, id) => {
  // Las celdas <td>Arquitecta</td> del blueprint de servicio nombran una capa
  // del diagrama, no la profesión de Lina: se excluyen del chequeo.
  const sinCeldas = texto.replace(/<td[^>]*>[\s\S]*?<\/td>/g, '<td></td>');
  if (/>[\s]*Arquitecta[\s]*</.test(sinCeldas)) falla(`${id}: etiqueta suelta «Arquitecta»`);
  if (/>[\s]*Architect[\s]*</.test(sinCeldas)) falla(`${id}: etiqueta suelta «Architect»`);
  if (/\bes\s+arquitecta\b(?!\s+y\s+topógrafa)/i.test(texto)) {
    falla(`${id}: frase con «es arquitecta» sin «y topógrafa»`);
  }
  if (/,\s*architect\b(?!\s+and\s+land\s+surveyor)/i.test(texto)) {
    falla(`${id}: frase con «, architect» sin «and land surveyor»`);
  }
};

const revisarJobTitles = (texto, id) => {
  for (const m of texto.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let doc;
    try {
      doc = JSON.parse(m[1]);
    } catch {
      continue;
    } // verify-seo ya reporta el JSON inválido
    const pila = [doc];
    while (pila.length) {
      const nodo = pila.pop();
      if (!nodo || typeof nodo !== 'object') continue;
      if (typeof nodo.jobTitle === 'string' && nodo.jobTitle !== PROFESION) {
        falla(`${id}: jobTitle «${nodo.jobTitle}» ≠ «${PROFESION}»`);
      }
      pila.push(...Object.values(nodo));
    }
  }
};

const revisarDescripciones = (texto, id) => {
  for (const m of texto.matchAll(
    /<meta (?:name="description"|property="og:description"|name="twitter:description") content="([^"]*)"/g,
  )) {
    const d = m[1];
    if (!/arquitecta y topógrafa/i.test(d) && /(?:,\s*|\bes\s+)arquitecta\b/i.test(d)) {
      falla(`${id}: descripción con «arquitecta» sola: ${d}`);
    }
    if (!/architect and land surveyor/i.test(d) && /(?:,\s*|\bis\s+)architect\b/i.test(d)) {
      falla(`${id}: descripción con «architect» sola: ${d}`);
    }
  }
};

const paginas = walk(dist).filter((p) => p.endsWith('.html'));
if (paginas.length === 0) falla('no hay HTML en dist');
for (const pagina of paginas) {
  const id = pagina.slice(dist.length + 1).replace(/\\/g, '/');
  const texto = readFileSync(pagina, 'utf8');
  sinProfesionSola(texto, id);
  revisarJobTitles(texto, id);
  revisarDescripciones(texto, id);
}

const revisarTextoPlano = (ruta, etiqueta) => {
  const texto = readFileSync(ruta, 'utf8');
  if (!texto.includes(PROFESION_MIN)) falla(`${etiqueta} no dice «arquitecta y topógrafa»`);
  for (const [i, linea] of texto.split('\n').entries()) {
    if (/(?:,\s*|\bes\s+)arquitecta\b/i.test(linea) && !/arquitecta y topógrafa/i.test(linea)) {
      falla(`${etiqueta}:${i + 1}: conserva «arquitecta» sola`);
    }
  }
};
revisarTextoPlano(join(dist, 'llms.txt'), 'llms.txt');
revisarTextoPlano(join(raiz, 'README.md'), 'README.md');

if (errores.length) {
  console.error(errores.join('\n'));
  process.exit(1);
}
console.log(
  `profesion: ${paginas.length} página(s), jobTitle, descripciones, llms.txt y README dicen «${PROFESION}»`,
);
