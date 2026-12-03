// Datos de contacto de Lina: se publican solo cuando ella los confirme.
// `null` = aún sin publicar; las páginas omiten la sección en ese caso,
// sin huecos ni preguntas.
import type { ImageMetadata } from 'astro:assets';

export interface EntradaCV {
  titulo: string;
  detalle: string;
}

export interface Contacto {
  linkedin: string | null;
  whatsapp: string | null;
  whatsappMensaje: string;
  email: string | null;
  github: string | null;
  repositorio: string | null;
  foto: ImageMetadata | null;
  postura: string | null;
  cv: EntradaCV[] | null;
}

export const contacto: Contacto = {
  // Perfil público de LinkedIn confirmado; se percent-encodea al renderizar.
  linkedin: 'https://www.linkedin.com/in/lina-paola-solórzano-prieto-910ab7270',
  // Número internacional sin `+` ni espacios cuando se confirme, ej. "57300...".
  whatsapp: '573223751502',
  whatsappMensaje: 'Hola Lina, vi tu portafolio y me gustaría conversar.',
  email: 'lipaso.lpsp@gmail.com',
  github: 'https://github.com/LinaPSP',
  repositorio: 'https://github.com/LinaPSP/atmosferas',
  // Cuando exista: importar la imagen aquí y asignarla, ej.
  // import retrato from '../assets/retrato.webp'; foto: retrato
  foto: null,
  // Postura profesional en su voz cuando ella la dicte.
  postura: null,
  // Entradas del CV cuando ella entregue su versión.
  cv: null,
};
