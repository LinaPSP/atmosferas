/* Lógica compartida del manual: tipos y lecturas puras sobre manual.json.
   Sin DOM ni Astro; el build y los verifiers la reutilizan. */
import manual from '../data/declarar/manual.json';
import situaciones from '../data/declarar/situaciones.json';

export interface Seccion {
  titulo: string;
  html: string;
}

export interface Entrada {
  numero: string;
  slug: string;
  titulo: string;
  tipo: string;
  fase: string;
  situacion: string;
  pregunta: string;
  estado: string;
  evidencia: string[];
  secciones: Seccion[];
}

export interface Situacion {
  id: string;
  titulo: string;
  cuando: string;
}

export const entradas = manual as Entrada[];
export const listaSituaciones = situaciones as Situacion[];

export const entradaPorSlug = (slug: string): Entrada | undefined =>
  entradas.find((e) => e.slug === slug);

export const seccion = (entrada: Entrada, titulo: string): Seccion | undefined =>
  entrada.secciones.find((s) => s.titulo === titulo);

/** Texto plano de un fragmento HTML del manual (para copiar). */
export const textoPlano = (html: string): string =>
  html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|h\d|pre)>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .split('\n')
    .map((linea) => linea.replace(/[ \t]+/g, ' ').trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

/** Entradas de una situación, en orden de lámina. */
export const porSituacion = (id: string): Entrada[] =>
  entradas.filter((e) => e.situacion === id);

/** Entradas que traen cita textual ("Así se dijo"): las del entrenador. */
export const entradasConCita = (): Entrada[] =>
  entradas.filter((e) => seccion(e, 'Así se dijo') !== undefined);

/** Referencia de sesión legible: "S02@30:29" → "S02 · 30:29". */
export const verSesion = (ref: string): string => {
  const m = /^(\S+?)@(\d[\d:]*)$/.exec(ref);
  return m ? `${m[1]} · ${m[2]}` : ref;
};
