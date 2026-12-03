// Un icono como cadena server-renderizada: las páginas son Astro estático,
// así que cada icono viaja como SVG inline en el HTML — sin fuente de
// iconos, sin sprite, sin salto de maquetación (ancho/alto siempre fijos).
//
// `iconSvg(node)` renderiza el `IconNode` Lucide a un `<svg>` completo:
// trazos `currentColor`, grosor 2, puntas redondas, oculto a tecnología
// de asistencia salvo que se le dé etiqueta — entonces lleva `role="img"`
// y un `<title>`.

/** Forma `IconNode` de Lucide, estructural para no depender del tipo. */
export type IconNode = ReadonlyArray<
  readonly [tag: string, attrs: Readonly<Record<string, string | number | undefined>>]
>;

export interface IconSvgOptions {
  /** Tamaño dibujado en píxeles; el viewBox sigue la rejilla 24 × 24. */
  size?: number;
  /** Nombre accesible; sin él el icono se oculta a asistencia. */
  label?: string;
}

const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

function escapeAttribute(value: string): string {
  return value.replace(/[&<>"]/g, (char) => ESCAPES[char] ?? char);
}

/** Un nodo del dibujo: `<path …/>`, `<circle …/>`, `<rect …/>`. */
function element([
  tag,
  attrs,
]: readonly [string, Readonly<Record<string, string | number | undefined>>]): string {
  const drawn = Object.entries(attrs)
    .flatMap(([name, value]) => (value === undefined ? [] : [` ${name}="${escapeAttribute(`${value}`)}"`]))
    .join('');
  return `<${tag}${drawn}/>`;
}

/**
 * El icono `node` como SVG inline. Nunca lanza — el nodo ya es el dibujo
 * resuelto, así que un error tipográfico falla en la importación, no aquí.
 */
export function iconSvg(node: IconNode, options: IconSvgOptions = {}): string {
  const size = options.size ?? 16;
  const label = options.label;
  const title = label === undefined ? '' : `<title>${escapeAttribute(label)}</title>`;
  const accessibility = label === undefined ? ` aria-hidden="true"` : ` role="img"`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="icon"` +
    ` width="${size}" height="${size}" viewBox="0 0 24 24" fill="none"` +
    ` stroke="currentColor" stroke-width="2"` +
    ` stroke-linecap="round" stroke-linejoin="round"${accessibility}>` +
    `${title}${node.map(element).join('')}</svg>`
  );
}
