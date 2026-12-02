/* Reexporta los datos de la pagina /obra/san-bernardo/. */
export type { Figura, Cita, Seccion, CifraDato } from './galeria-a';
export { seccionesA } from './galeria-a';
export { seccionesB, cifras, paneles } from './galeria-b';
import { seccionesA } from './galeria-a';
import { seccionesB } from './galeria-b';
import type { Seccion } from './galeria-a';

export const secciones: Seccion[] = [...seccionesA, ...seccionesB];
