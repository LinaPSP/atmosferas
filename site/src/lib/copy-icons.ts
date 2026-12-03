// Los dos iconos del botón de copia, definidos a mano en forma `IconNode`
// (trazos Lucide copy y check). `morphicons` ya acepta `IconNode`, así no
// se agrega la dependencia `lucide`: el SSR sale de `icon-svg.ts`.
import type { IconNode } from './icon-svg';

export const copy: IconNode = [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }],
];

export const check: IconNode = [['path', { d: 'M20 6 9 17l-5-5' }]];
