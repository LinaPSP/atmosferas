// Valores de contacto de Lina: confirmar con ella.
// `null` = aún sin definir; la página renderiza un HuecoLina en su lugar.
import type { ImageMetadata } from 'astro:assets';

export interface Contacto {
  linkedin: string;
  whatsapp: string | null;
  whatsappMensaje: string;
  email: string | null;
  foto: ImageMetadata | null;
}

export const contacto: Contacto = {
  linkedin: 'https://www.linkedin.com/in/lina-paola-solórzano-prieto-910ab7270',
  // Número internacional sin `+` ni espacios cuando se llene, ej. "57300...".
  whatsapp: '573223751502',
  whatsappMensaje: 'Hola Lina, vi tu portafolio y me gustaría conversar.',
  email: 'lipaso.lpsp@gmail.com',
  // Cuando exista: importar la imagen aquí y asignarla, ej.
  // import retrato from '../assets/retrato.webp'; foto: retrato
  foto: null,
};
