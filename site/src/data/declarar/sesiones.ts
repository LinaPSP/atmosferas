/* Seis sesiones planeadas; cinco registradas. Fuente del cajetín (03),
   del índice de sesiones y de 01 Investigación. Sin resultados ni
   conclusiones: las cadenas describen el montaje de cada sesión. */

export interface Sesion {
  id: string;
  codigo: string;
  modelo: string;
  superficie: string | null;
  estrategia: string;
  fecha: string | null;
  registrada: boolean;
  resumen: string | null;
}

export const sesiones: Sesion[] = [
  { id: 's01', codigo: 'S01', modelo: 'Gemini', superficie: 'chat web', estrategia: 'prompt A exhaustivo', fecha: '2026-11-30', registrada: true, resumen: 'Vivienda progresiva por módulos; una lámina.' },
  { id: 's02', codigo: 'S02', modelo: 'Claude Opus 5.5', superficie: 'chat web', estrategia: 'prompt A exhaustivo', fecha: '2026-12-01', registrada: true, resumen: 'Vivienda progresiva por módulos; una lámina.' },
  { id: 's03', codigo: 'S03', modelo: 'Gemini', superficie: 'chat web', estrategia: 'prompt B progresivo y trazable', fecha: '2026-12-02', registrada: true, resumen: 'Bóveda de crucería sexpartita; un panel.' },
  { id: 's04', codigo: 'S04', modelo: 'Claude Opus 5.5', superficie: 'chat web', estrategia: 'prompt B progresivo y trazable', fecha: '2026-12-02', registrada: true, resumen: 'Bóveda sexpartita en lugar de permanencia rural; ocho versiones en un panel.' },
  { id: 's05', codigo: 'S05', modelo: 'Claude Code · Claude Opus 5.5', superficie: 'terminal con visor y lienzo', estrategia: 'Nivel 2 · skills, subagentes de investigación y revisión, y dibujo por capas', fecha: '2026-12-02', registrada: true, resumen: 'Vivienda de un nivel con patio central en una ladera de Sopó; libro A2 de 16 láminas.' },
  { id: 's06', codigo: 'S06', modelo: 'grafo de agentes canopy', superficie: 'automática, sin conversación', estrategia: 'Nivel 3 · sintética: de una intención a un resultado', fecha: null, registrada: false, resumen: null },
];

export const totalSesiones = 6;
export const sesionesRegistradas = sesiones.filter((s) => s.registrada).length;
