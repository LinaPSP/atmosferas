// Compositor del arranque: lógica pura, sin DOM, verificable con node.
// Cada hueco [...] de los bloques copiables 09 y 10 mapea a un campo de CAMPOS.
// Los campos con `repite` cubren series: las 5 letras y los 4 números del mapa
// se llenan desde un solo campo con valores separados por coma. El módulo y el
// proyecto se comparten entre la ficha (09) y el mapa (10): un solo campo
// alimenta los dos bloques. Los huecos vacíos conservan su placeholder del
// manual y se marcan con [por completar].

export const FICHA_NUMERO = '09';
export const MAPA_NUMERO = '10';

/** Campos del formulario, en orden de aparición. `repite`: huecos que cubre. */
export const CAMPOS = [
  { id: 'proyecto', etiqueta: 'Nombre del proyecto', grupo: 'Proyecto', repite: 1 },
  { id: 'rejilla_tipo', etiqueta: 'La rejilla es… (fija o libre)', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'modulo_x', etiqueta: 'Módulo entre ejes, ancho (m)', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'modulo_y', etiqueta: 'Módulo entre ejes, fondo (m)', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'eje_letra_desde', etiqueta: 'Ejes de letras: desde', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'eje_letra_hasta', etiqueta: 'Ejes de letras: hasta', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'eje_num_desde', etiqueta: 'Ejes de números: desde', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'eje_num_hasta', etiqueta: 'Ejes de números: hasta', grupo: 'Retícula y ejes', repite: 1 },
  { id: 'muro_espesor', etiqueta: 'Espesor del muro (m)', grupo: 'Medidas', repite: 1 },
  { id: 'muro_posicion', etiqueta: 'El muro va… (centrado en el eje o a cara de eje)', grupo: 'Medidas', repite: 1 },
  { id: 'acotado_internas', etiqueta: 'Cotas internas (sin muros)', grupo: 'Unidades y escala', repite: 1 },
  { id: 'acotado_generales', etiqueta: 'Cotas generales (entre ejes)', grupo: 'Unidades y escala', repite: 1 },
  { id: 'manda', etiqueta: 'Qué manda (la rejilla o las medidas libres)', grupo: 'Cierre', repite: 1 },
  { id: 'fijo', etiqueta: 'Lo fijo', grupo: 'Cierre', repite: 1 },
  { id: 'ajustable', etiqueta: 'Lo ajustable', grupo: 'Cierre', repite: 1 },
  { id: 'nombres', etiqueta: 'Nombres únicos por espacio (lista separada por comas)', grupo: 'Cierre', repite: 1 },
  { id: 'ejes_letras', etiqueta: 'Ejes de letras, de norte a sur (cinco, separados por coma)', grupo: 'Retícula y ejes', repite: 5 },
  { id: 'ejes_numeros', etiqueta: 'Ejes de números, de oeste a este (cuatro, separados por coma)', grupo: 'Retícula y ejes', repite: 4 },
  { id: 'mapa_total_x', etiqueta: 'Total entre ejes, ancho (m)', grupo: 'Medidas y totales', repite: 1 },
  { id: 'mapa_total_y', etiqueta: 'Total entre ejes, fondo (m)', grupo: 'Medidas y totales', repite: 1 },
  { id: 'zona1_nombre', etiqueta: 'Zona 1: nombre', grupo: 'Zonas', repite: 1 },
  { id: 'zona1_ejes', etiqueta: 'Zona 1: ejes (letra desde, letra hasta, número desde, número hasta)', grupo: 'Zonas', repite: 4 },
  { id: 'zona2_nombre', etiqueta: 'Zona 2: nombre', grupo: 'Zonas', repite: 1 },
  { id: 'zona2_ejes', etiqueta: 'Zona 2: ejes (letra desde, letra hasta, número desde, número hasta)', grupo: 'Zonas', repite: 4 },
  { id: 'adicion', etiqueta: 'Adición o sustracción (dónde y cuánto)', grupo: 'Ajustes', repite: 1 },
];

/** Orden de campos de la ficha 09, tal como aparecen sus huecos en el bloque. */
export const FICHA_ORDEN = [
  'proyecto', 'rejilla_tipo', 'modulo_x', 'modulo_y',
  'eje_letra_desde', 'eje_letra_hasta', 'eje_num_desde', 'eje_num_hasta',
  'muro_espesor', 'muro_posicion', 'acotado_internas', 'acotado_generales',
  'manda', 'fijo', 'ajustable', 'nombres',
];

/** Orden de campos del mapa 10, tal como aparecen sus huecos en el bloque. */
export const MAPA_ORDEN = [
  'proyecto', 'ejes_letras', 'ejes_numeros', 'modulo_x', 'modulo_y',
  'mapa_total_x', 'mapa_total_y', 'zona1_nombre', 'zona1_ejes',
  'zona2_nombre', 'zona2_ejes', 'adicion',
];

export const campoPorId = (id) => CAMPOS.find((c) => c.id === id);

/** Huecos [...] de un bloque copiable, en orden. */
export const huecos = (bloque) => bloque.match(/\[[^\]\n]*\]/g) ?? [];

/** Texto del bloque copiable desde el HTML de "Así se entiende mejor". */
export function bloqueTexto(html) {
  const m = html.match(/<pre><code>([\s\S]*?)<\/code><\/pre>/);
  const inner = m ? m[1] : html;
  return inner
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

const partirSerie = (crudo, repite) => {
  let partes = crudo.split(/[,;]+/).map((s) => s.trim()).filter(Boolean);
  if (partes.length <= 1 && repite > 1) {
    partes = crudo.split(/\s+/).map((s) => s.trim()).filter((s) => s && s !== '/' && s !== '–' && s !== '-');
  }
  return partes;
};

/**
 * Rellena un bloque copiable. `orden`: ids de CAMPOS en el orden de sus huecos.
 * Cada hueco con valor se sustituye por el valor; cada hueco vacío conserva su
 * placeholder del manual y se marca con [por completar].
 */
export function rellenar(bloque, orden, valores) {
  const cola = [];
  for (const id of orden) {
    const campo = campoPorId(id);
    if (!campo) throw new Error(`arranque: campo desconocido (${id})`);
    const crudo = String(valores[id] ?? '').trim();
    // Un solo hueco toma el valor íntegro (la coma decimal no separa);
    // las series reparten sus valores entre sus huecos.
    const partes = !crudo ? [] : campo.repite === 1 ? [crudo] : partirSerie(crudo, campo.repite);
    for (let i = 0; i < campo.repite; i += 1) cola.push(partes[i] ?? null);
  }
  let i = 0;
  return bloque.replace(/\[[^\]\n]*\]/g, (hueco) => {
    const valor = cola[i];
    i += 1;
    return valor ? valor : `${hueco} [por completar]`;
  });
}
