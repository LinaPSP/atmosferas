// Los dos iconos del botón de copia, definidos a mano en forma `IconNode`
// (trazos Lucide copy y check). `morphicons` ya acepta `IconNode`, así no
// se agrega la dependencia `lucide`: el SSR sale de `icon-svg.ts`.
import type { IconNode } from './icon-svg';

export const copy: IconNode = [
  ['rect', { width: '14', height: '14', x: '8', y: '8', rx: '2', ry: '2' }],
  ['path', { d: 'M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' }],
];

export const check: IconNode = [['path', { d: 'M20 6 9 17l-5-5' }]];

// Trazos Lucide «sparkles» (ISC), dibujados a mano como `IconNode` para no
// agregar la dependencia `lucide`: estrella de cuatro puntas + dos destellos.
export const sparkles: IconNode = [
  [
    'path',
    {
      d: 'M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z',
    },
  ],
  ['path', { d: 'M20 3v4' }],
  ['path', { d: 'M22 5h-4' }],
  ['path', { d: 'M4 17v2' }],
  ['path', { d: 'M5 18H3' }],
];
