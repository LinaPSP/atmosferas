/* Datos de la página /obra/san-bernardo/.
   Alts y fuentes salen del inventario de las entregas finales
   (atmosferas-assets/san-bernardo/inventory.md); nada inventado. */

import img01 from '../../assets/obra/san-bernardo/01-panel-1-conceptualizacion-proyectual.webp';
import img02 from '../../assets/obra/san-bernardo/02-panel-2-formulacion-metodologica.webp';
import img03 from '../../assets/obra/san-bernardo/03-panel-3-modelo-urbano-ocupacion.webp';
import img04 from '../../assets/obra/san-bernardo/04-panel-4-espacialidad.webp';
import img05 from '../../assets/obra/san-bernardo/05-portada-linea-de-tiempo.webp';
import img06 from '../../assets/obra/san-bernardo/06-niveles-deterioro-barrial.webp';
import img07 from '../../assets/obra/san-bernardo/07-estrategias-acciones-proyectuales.webp';
import img08 from '../../assets/obra/san-bernardo/08-planta-urbana-general.webp';
import img09 from '../../assets/obra/san-bernardo/09-planta-urbana-general-color.webp';
import img10 from '../../assets/obra/san-bernardo/10-axonometria-conjunto.webp';
import img11 from '../../assets/obra/san-bernardo/11-factores-diseno-manzana-ocupacion.webp';
import img12 from '../../assets/obra/san-bernardo/12-malla-vial-perfil-pv1.webp';
import img13 from '../../assets/obra/san-bernardo/13-perfil-vial-tecnico-norte-sur.webp';
import type { ImageMetadata } from 'astro:assets';

export interface Figura {
  img: ImageMetadata;
  alt: string;
  titulo: string;
  escala?: string;
  fuente: string;
  /** Texto solo parcialmente legible: se enlaza a tamaño completo. */
  parcial?: boolean;
}

export interface Cita {
  texto: string;
  fuente: string;
}

export interface Seccion {
  id: string;
  indice: string;
  titulo: string;
  citas: Cita[];
  figuras: Figura[];
  capas?: { etiqueta: string; figura: Figura }[];
}

export interface CifraDato {
  valor: string;
  unidad?: string;
  etiqueta: string;
  fuente: string;
}

const CARTILLA = 'Cartilla de planos, tercer corte';

export const seccionesA: Seccion[] = [
  {
    id: 'lugar-problema',
    indice: 'I',
    titulo: 'Lugar y problema',
    citas: [
      {
        texto:
          'El barrio San Bernardo está ubicado en el centro de la ciudad de Bogotá. Hace parte de la UPZ 95 Las Cruces, de la Localidad 3 de Santa Fe.',
        fuente: 'Monografía, §4.1.1 (pág. 41)',
      },
      {
        texto:
          '¿Es posible diseñar una propuesta urbana polifuncional, cohesionada a módulos de ocupación volumétrica habitacional, comercial y dotacional, que integre modelos de intervención evolutiva, productiva, progresiva, funcional y sistémica, como instrumentos de solución potencial a las problemáticas existentes en el barrio San Bernardo en Bogotá?',
        fuente: 'Monografía, pregunta problema §1.2.2 (pág. 15)',
      },
    ],
    figuras: [
      {
        img: img05,
        alt: 'Lámina de presentación: título Renovación San Bernardo, subtítulo de la propuesta, línea de tiempo 1900–2015 y silueta urbana.',
        titulo: 'Portada y línea de tiempo 1900–2015',
        fuente: `${CARTILLA} (pág. 2)`,
      },
      {
        img: img06,
        alt: 'Plano de niveles de deterioro barrial —alto, medio y bajo—, con fotos del detrimento y tabla de delitos.',
        titulo: 'Niveles de deterioro barrial',
        fuente: `${CARTILLA} (pág. 11)`,
        parcial: true,
      },
    ],
  },
  {
    id: 'estrategia',
    indice: 'II',
    titulo: 'Estrategia',
    citas: [
      {
        texto:
          'La Renovación San Bernardo, propone una subdivisión metodológica de trabajo y planificación del territorio, mediante tres fases que tienen como propósito delimitar, implantar y diseñar el plan de mejoramiento integral del hábitat, en el barrio San Bernardo en Bogotá.',
        fuente: 'Monografía, §3.2.1 (pág. 36)',
      },
    ],
    figuras: [
      {
        img: img07,
        alt: 'Tres planos de estrategias y acciones proyectuales: planeamiento normativo, urbanístico y habitacional a lo largo del eje.',
        titulo: 'Estrategias y acciones proyectuales',
        fuente: `${CARTILLA} (pág. 18)`,
        parcial: true,
      },
    ],
  },
  {
    id: 'plan-urbano',
    indice: 'III',
    titulo: 'Plan urbano',
    citas: [
      {
        texto:
          'El análisis y justificación conceptual y multiescalar del territorio, estipulan las posibilidades, determinantes y componentes integradores que vincula la Renovación San Bernardo, a través del rediseño vial y espacio público, para mejorar el escenario de ciudad.',
        fuente: 'Monografía, §3.2.3 (pág. 37)',
      },
    ],
    figuras: [
      {
        img: img08,
        alt: 'Planta urbana general de la propuesta, escala 1:1500: manzanas MZ1 a MZ10 entre la Calle 6, la Calle 5 y el eje ecológico, con tabla de índices.',
        titulo: 'Planta urbana general',
        escala: '1:1500',
        fuente: `${CARTILLA} (pág. 19)`,
      },
      {
        img: img09,
        alt: 'Planta urbana a color del sector: las diez manzanas intervenidas entre el parque al norte y el conjunto hospitalario al sur.',
        titulo: 'Planta urbana general a color',
        fuente: 'Archivo del taller: planta urbana general',
      },
      {
        img: img10,
        alt: 'Axonometría volumétrica del conjunto: las diez manzanas propuestas con sus torres, vías y franjas verdes.',
        titulo: 'Axonometría del conjunto',
        fuente: 'Archivo del taller: composición Bioclimática',
      },
    ],
    capas: [
      {
        etiqueta: 'Perfil PV1',
        figura: {
          img: img12,
          alt: 'Rediseño vial V1 del eje tensor norte-sur —carreras 11, 11a, 11b y 12—, con perfiles, sección en alzado y planta y fotos del estado existente.',
          titulo: 'Malla vial PV1',
          fuente: `${CARTILLA} (pág. 20)`,
        },
      },
      {
        etiqueta: 'Sección 1',
        figura: {
          img: img13,
          alt: 'Sección técnica del eje tensor norte-sur: corte acotado, planta del perfil vial y detalles urbanos numerados.',
          titulo: 'Perfil vial técnico norte-sur',
          fuente: `${CARTILLA} (pág. 21)`,
          parcial: true,
        },
      },
    ],
  },
];
