/* Secciones IV-VI, cifras y paneles (las secciones I-III estan en galeria-a.ts). */

import img01 from '../../assets/obra/san-bernardo/01-panel-1-conceptualizacion-proyectual.webp';
import img02 from '../../assets/obra/san-bernardo/02-panel-2-formulacion-metodologica.webp';
import img03 from '../../assets/obra/san-bernardo/03-panel-3-modelo-urbano-ocupacion.webp';
import img04 from '../../assets/obra/san-bernardo/04-panel-4-espacialidad.webp';
import img11 from '../../assets/obra/san-bernardo/11-factores-diseno-manzana-ocupacion.webp';
import img14 from '../../assets/obra/san-bernardo/14-analisis-ocupacion-manzana-1.webp';
import img15 from '../../assets/obra/san-bernardo/15-manzaneo-3d.webp';
import img16 from '../../assets/obra/san-bernardo/16-consolidacion-fase-2-manzanas-3d.webp';
import img17 from '../../assets/obra/san-bernardo/17-planta-urbana-manzana-1.webp';
import img18 from '../../assets/obra/san-bernardo/18-planta-urbana-manzana-4.webp';
import img19 from '../../assets/obra/san-bernardo/19-tipologia-a1.webp';
import img20 from '../../assets/obra/san-bernardo/20-tipologia-b1.webp';
import img21 from '../../assets/obra/san-bernardo/21-tipologia-c.webp';
import img22 from '../../assets/obra/san-bernardo/22-planta-habitabilidad-organigrama.webp';
import img23 from '../../assets/obra/san-bernardo/23-analisis-bioclimatico.webp';
import img24 from '../../assets/obra/san-bernardo/24-perfil-urbano-y-perspectivas.webp';
import img25 from '../../assets/obra/san-bernardo/25-renderizacion.webp';
import type { Figura, Seccion, CifraDato } from './galeria-a';

const CARTILLA = 'Cartilla de planos, tercer corte';

export const seccionesB: Seccion[] = [
  {
    id: 'manzana',
    indice: 'IV',
    titulo: 'Manzana',
    citas: [
      {
        texto:
          'La configuración total de la propuesta, sostiene una relación predial normativa, urbanística y habitacional, correspondiente a diez (10) manzanas de intervención, sustentadas mediante políticas de tratamiento del suelo de renovación urbana.',
        fuente: 'Monografía, §3.2.4 (pág. 39)',
      },
    ],
    figuras: [
      {
        img: img11,
        alt: 'Factores de diseño por unidad de manzana: usos del suelo con ocupación del 40 %, ejes conectores, red ecológica y rediseño de la malla vial.',
        titulo: 'Factores de diseño por manzana',
        fuente: `${CARTILLA} (pág. 27)`,
        parcial: true,
      },
      {
        img: img14,
        alt: 'Análisis de ocupación de la unidad catastral MZ1: planta técnica con ejes, organigrama funcional y cuadro de cuantía de ocupación.',
        titulo: 'Análisis de ocupación MZ1',
        fuente: `${CARTILLA} (pág. 29)`,
      },
      {
        img: img15,
        alt: 'Diez axonometrías de las manzanas con sus torres, sobre base ocre.',
        titulo: 'Manzaneo 3D',
        fuente: 'Archivo del taller: composición Manzaneo 3D',
      },
      {
        img: img16,
        alt: 'Consolidación fase 2: vista 3D de las manzanas 1 a 10, cada una con su área construida e índice de construcción.',
        titulo: 'Consolidación fase 2',
        fuente: `${CARTILLA} (pág. 51)`,
        parcial: true,
      },
    ],
    capas: [
      {
        etiqueta: 'MZ1',
        figura: {
          img: img17,
          alt: 'Planta urbana de la manzana MZ1, escala 1:250, con bloques habitacionales, mobiliario y programa urbano.',
          titulo: 'Planta urbana MZ1',
          escala: '1:250',
          fuente: `${CARTILLA} (pág. 40)`,
          parcial: true,
        },
      },
      {
        etiqueta: 'MZ4',
        figura: {
          img: img18,
          alt: 'Planta urbana de la manzana MZ4, escala 1:250, con plaza circular central y programa urbano.',
          titulo: 'Planta urbana MZ4',
          escala: '1:250',
          fuente: `${CARTILLA} (pág. 43)`,
          parcial: true,
        },
      },
    ],
  },
  {
    id: 'vivienda',
    indice: 'V',
    titulo: 'Vivienda',
    citas: [
      {
        texto:
          'El desarrollo teórico pretende disminuir el déficit habitacional en el barrio San Bernardo, a través del tratamiento e innovación en la calidad del hábitat y el espacio público, adoptando conceptos de habitabilidad, dinamización, revitalización, renovación y vivienda social progresiva diseñada en pro de la satisfacción de los usuarios, dentro del contexto local.',
        fuente: 'Monografía, §3.1.4 (pág. 35)',
      },
      {
        texto:
          'Tipología A1. Concepto: Relación individual - colectiva. Área construida: 48 m². Área progresiva: 16 m².',
        fuente: 'Monografía (pág. 64)',
      },
    ],
    figuras: [
      {
        img: img19,
        alt: 'Tipología A1 de vivienda progresiva: funcionalidad base, vista 3D y planta arquitectónica 1:50; área construida de 48 m² y progresiva de 16 m².',
        titulo: 'Tipología A1',
        escala: '1:50',
        fuente: `${CARTILLA} (pág. 52)`,
      },
      {
        img: img20,
        alt: 'Tipología B1 de vivienda progresiva: funcionalidad base, vista 3D, zonificación y planta; área construida de 64 m² y progresiva de 16 m².',
        titulo: 'Tipología B1',
        fuente: `${CARTILLA} (pág. 54)`,
      },
      {
        img: img21,
        alt: 'Tipología C de vivienda progresiva: funcionalidad base, vista 3D, zonificación y planta; área construida de 80 m² y progresiva de 16 m².',
        titulo: 'Tipología C',
        fuente: `${CARTILLA} (pág. 56)`,
      },
      {
        img: img22,
        alt: 'Planta de habitabilidad 1:750 con torres en cruz, organigrama funcional de MZ1 a MZ10 y áreas iniciales de las tipologías.',
        titulo: 'Planta de habitabilidad y organigrama',
        escala: '1:750',
        fuente: `${CARTILLA} (pág. 57)`,
      },
    ],
  },
  {
    id: 'ambiente-espacio',
    indice: 'VI',
    titulo: 'Ambiente y espacio',
    citas: [
      {
        texto:
          'Es imperativo plantear una propuesta que proyecte estrategias de recomposición social, innovación del territorio, renovación urbana y reordenamiento habitacional.',
        fuente: 'Monografía (pág. 11)',
      },
      {
        texto:
          'Dando génesis a la presente propuesta de Renovación San Bernardo, como plan de mejoramiento integral del hábitat en territorios de profunda violencia, desplazamiento y zonas en conflicto; proyectando así, una urbe cohesionada espacial y socialmente, compacta, beneficiando su proximidad a servicios y actividades de encuentro.',
        fuente: 'Monografía (§4.1.3)',
      },
    ],
    figuras: [
      {
        img: img23,
        alt: 'Análisis bioclimático: asoleación y trayectoria solar, vientos y ventilación cruzada, gradación de alturas de 8 a 14 niveles y manzana tipo.',
        titulo: 'Análisis bioclimático',
        fuente: 'Panel 4 (recorte)',
      },
      {
        img: img24,
        alt: 'Perfil urbano integrador sobre la Calle 6, de la Carrera 10 a la Avenida Caracas, con 14 perspectivas renderizadas de espacios exteriores.',
        titulo: 'Perfil Calle 6 y 14 perspectivas',
        fuente: 'Panel 4 (recorte)',
      },
      {
        img: img25,
        alt: 'Lámina de renderización: 15 renders de los espacios públicos interiores de manzana.',
        titulo: 'Renderización',
        fuente: `${CARTILLA} (pág. 64)`,
        parcial: true,
      },
    ],
  },
];

export const cifras: CifraDato[] = [
  { valor: '10', etiqueta: 'manzanas (bloques) de intervención', fuente: 'Monografía (pág. 63)' },
  { valor: '34', etiqueta: 'torres habitacionales', fuente: 'Monografía (pág. 63)' },
  { valor: '2.354', etiqueta: 'apartamentos', fuente: 'Monografía (pág. 63)' },
  { valor: '234,5', etiqueta: 'unidades por hectárea', fuente: 'Monografía (pág. 63)' },
  { valor: '60 / 40', unidad: '%', etiqueta: 'urbanístico / habitacional', fuente: 'Monografía (pág. 63)' },
];

export const paneles: Figura[] = [
  {
    img: img01,
    alt: 'Panel 1: conceptualización proyectual —planteamiento problémico, justificación, seis diagramas circulares, premisa investigativa y preliminares.',
    titulo: 'Panel 1 · Conceptualización proyectual',
    fuente: 'Panel 1, tercer corte',
    parcial: true,
  },
  {
    img: img02,
    alt: 'Panel 2: formulación metodológica multiescalar —macro, meso y micro—, diagnóstico territorial y marco histórico 1900–2015.',
    titulo: 'Panel 2 · Formulación metodológica',
    fuente: 'Panel 2, tercer corte',
    parcial: true,
  },
  {
    img: img03,
    alt: 'Panel 3: modelo urbano y ocupación volumétrica —ocupación propuesta, funcionalidad habitacional A1 a C y criterios por manzana.',
    titulo: 'Panel 3 · Modelo urbano y ocupación',
    fuente: 'Panel 3, tercer corte',
    parcial: true,
  },
  {
    img: img04,
    alt: 'Panel 4: espacialidad —perfil urbano de la Calle 6, 14 perspectivas, planta general, zonificación, detalle urbano y análisis bioclimático.',
    titulo: 'Panel 4 · Espacialidad',
    fuente: 'Panel 4, tercer corte',
    parcial: true,
  },
];

