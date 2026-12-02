# atmosferas.xyz — Blueprint

> Documento de ejecución para Claude Code. Sale de una sesión de ideación
> (14 oct 2026). Contiene el contexto, las decisiones tomadas, los límites y
> las fases de trabajo. Léelo completo antes de tocar archivos.

---

## 0. Contexto en una página

**Qué es.** Sitio portafolio-laboratorio de **Lina Paola Solórzano Prieto**,
arquitecta. Lo construye Jheison (su esposo, ingeniero de IA) como **preview
privado** para mostrárselo y motivarla. Ella decide qué entra, qué cambia y
cuándo se publica.

**Para quién.** Estudios y clientes del sector privado (trabajo remoto),
eventualmente sector público, y otros arquitectos interesados en IA.

**Tres piezas:**

1. **Firma** (postura profesional de ella):
   - Titular: *Misma norma. Mismo costo. Mejor espacio.*
   - Bajada: *La mejor versión del espacio que tu presupuesto puede pagar.*
   - Principio del lab: *La restricción también es materia de diseño.*
2. **Obra:** su tesis de pregrado *Revitalización San Bernardo* (U. La Gran
   Colombia, 2022). Plan de mejoramiento integral del hábitat: norma → cuantía
   y presupuesto → 10 manzanas, 34 bloques, 5 tipologías de vivienda
   progresiva. Es la evidencia de que la firma es suya.
3. **Lab:** espacio para su tesis de especialización (Diseño y Creación con IA,
   U. Jorge Tadeo Lozano; **en etapa de propuesta, sin nada escrito**). En el
   preview se muestra como **preguntas abiertas**, no como conclusiones.

---

## 1. Reglas que no se negocian

1. **No escribir la tesis de Lina.** Ni título final, ni objetivos, ni
   conclusiones, ni entradas del lab firmadas por ella. Donde haga falta su
   voz, se deja un hueco visible: `<!-- LINA: ... -->` en el código y un
   bloque con borde punteado y la etiqueta "Por escribir" en la página.
2. **Preview privado.** Despliegue en `*.pages.dev` con
   `<meta name="robots" content="noindex, nofollow">` en todas las páginas,
   `robots.txt` con `Disallow: /` y header `X-Robots-Tag: noindex` en
   `_headers`. Nada de Search Console, sitemap ni dominio hasta que ella lo
   apruebe.
3. **No inventar datos.** Cifras, áreas, costos y fechas salen solo del
   material fuente. Si un dato no está, se deja como `—` con nota.
4. **Recortar los rótulos.** Las láminas originales traen un rótulo con
   nombre del docente, fechas y archivo. No se publica. Se extrae solo el
   dibujo.
5. **Nada de acuarela hecha con IA generativa de imágenes.** La acuarela es
   procedural y determinista (sección 5).
6. **Archivos fuente: solo lectura.** El backup no se modifica. Todo se copia
   a `atmosferas/source/` antes de procesarse.

---

## 2. Stack

| Capa | Decisión |
|---|---|
| Sitio | Astro (estático), mismo enfoque que `univerlab.org` |
| Hosting | Cloudflare Pages (gratis), proyecto `atmosferas`, URL `*.pages.dev` |
| Estilos | CSS propio con tokens en `:root`. Sin Tailwind ni librerías de componentes |
| Imágenes | WebP/AVIF responsive vía `astro:assets`. Planimetría en SVG cuando exista vectorial |
| 3D | GLB opcional con `<model-viewer>`, solo si el backup trae modelo. No es Fase 1 |
| Pipeline de assets | Python 3.12 (scripts en `tools/`), ejecutados a mano. **Sin CI/CD** |
| Idioma | Español primero. Estructura i18n preparada (`/en/`) pero sin traducir |

Estructura del repo:

```
atmosferas/
├── BLUEPRINT.md            ← este archivo
├── source/                 ← copias del material (gitignored si es pesado)
│   ├── pptx/
│   ├── dwg/
│   ├── modelos/
│   └── renders/
├── tools/
│   ├── inventario.py       ← Fase 1
│   ├── extraer_pptx.py     ← Fase 2
│   ├── dwg_a_svg.py        ← Fase 2
│   └── acuarela/           ← Fase 3
├── assets/                 ← salidas procesadas, listas para el sitio
└── site/                   ← proyecto Astro
```

---

## 3. Fase 1 — Exploración del backup

**Objetivo:** saber qué material existe antes de construir nada.

1. Pedir a Jheison la ruta del backup universitario de Lina.
2. Escanear sin modificar y generar `source/INVENTARIO.md` con:
   - Archivos CAD: `.dwg`, `.dxf` (ruta, tamaño, fecha, nombre).
   - Modelos 3D: `.skp`, `.rvt`, `.3dm`, `.blend`, `.max`, `.obj`, `.fbx`, `.ifc`.
   - Renders e imágenes de alta resolución (>2000 px de lado).
   - Documentos: `.pptx`, `.pdf`, `.docx` (memorias, documento de tesis).
   - Hojas de cálculo: `.xlsx` (cuantías, presupuesto).
3. Agrupar por proyecto y marcar los de **San Bernardo** (buscar "San
   Bernardo", "Diseño.dwg", "revitalización", "UAU", "manzana").
4. Listar también otros proyectos académicos encontrados, **sin usarlos**.
   Son candidatos que ella decidirá.

**Entregable:** `INVENTARIO.md` + resumen de 10 líneas para Jheison: qué hay,
qué falta y qué recomiendas usar.

**Criterio de salida:** se sabe si existe el `.dwg` de San Bernardo, el
modelo 3D y la fuente del presupuesto.

---

## 4. Fase 2 — Extracción del material

### 4.1 Fuente principal: `PORTAFOLIO_DE_PLANOS__AJUSTE_.pptx`

61 láminas, formato 25,2 × 18 M EMU (≈ 70 × 50 cm). Las imágenes van
embebidas como shapes; la más grande de cada lámina suele ser el dibujo
principal. Algunas vienen en WMF/EMF (convertir con LibreOffice o Inkscape).

`tools/extraer_pptx.py`:
- Por lámina: extraer cada imagen a su resolución original + JSON con el
  texto propio (excluir el texto repetido del rótulo).
- Generar `assets/laminas/indice.json`: número de lámina, plancha, título,
  escala, imágenes.

### 4.2 Mapa de contenido (lámina del PPTX → figura del sitio)

| Fig. | Momento | Láminas | Contenido |
|---|---|---|---|
| 1 | Lugar | 2, 4, 7, 9 | Línea de tiempo de San Bernardo 1900–2015; contexto macro y meso (UPZ 95 Las Cruces) |
| 2 | Deterioro | 10, 11 | Componentes territoriales y jerarquía del deterioro barrial |
| 3 | Norma | 12–15 | Área bruta 10,4 ha; neta urbanizable 7,3 ha; ocupación 40 %; zonificación de usos |
| 4 | Concepto | 16–18 | Marco conceptual y estrategias proyectuales |
| 5 | Planta urbana | 19 | Planta general 1/1500, 34 bloques (H1–H34) |
| 6 | Una manzana, tres fidelidades | 29 → 40 → 50 | MZ1: ocupación 1/500 → zonificación 1/250 → volumetría. **Figura en capas** |
| 7 | Vivienda progresiva | 51–55 | Tipologías A1, A2, B1, B2, C (progresiva / servicios / social / privada) |
| 8 | Costo | 57–59 | Ajuste de cuantía y presupuesto |
| 9 | Espacio | 61 | Vistas a nivel de calle |

Verificar cada cifra contra la lámina antes de publicarla. Si el backup trae
el `.xlsx` del presupuesto, usar ese como fuente.

### 4.3 Si existe el `.dwg`

`tools/dwg_a_svg.py`: DWG → DXF (ODA File Converter o LibreDWG) → SVG con
`ezdxf`, por capas. Prioridad: planta urbana (Fig. 5), MZ1 (Fig. 6) y
tipología A1 (Fig. 7). Conservar los polígonos en
`assets/geometria/*.geojson`, que alimentan la acuarela.

**Si no existe el `.dwg`:** trabajar con las imágenes del PPTX. Para la
acuarela, vectorizar a mano solo los polígonos clave (manzanas, bloques,
eje ecológico) sobre la imagen como referencia, y guardarlos igual en GeoJSON.

---

## 5. Fase 3 — Generador de acuarela procedural

**Idea:** la planimetría es la norma (línea exacta); la acuarela es la
atmósfera (mancha que se sale del borde). Las dos capas en una imagen.

**Técnica** (capas deformadas, al estilo de Tyler Hobbs):

1. Entrada: polígono (GeoJSON) + color + semilla.
2. Polígono base: deformación recursiva por desplazamiento de puntos medios
   con ruido gaussiano (3–4 niveles). La varianza por vértice es aleatoria
   para que unos bordes sangren más que otros.
3. Apilar de 30 a 60 capas, cada una deformada otra vez desde la base, con
   opacidad del 2 al 5 %.
4. Enmascarar con una textura de grano de papel (ruido) para simular la
   granulación del pigmento.
5. Opcional: borde ligeramente más oscuro (acumulación de pigmento al secar).
6. Componer: acuarela abajo y línea vectorial encima (grosores de plumilla).

**Requisitos:**
- Determinista: `misma semilla + mismos parámetros = misma imagen`. La semilla
  y los parámetros se guardan junto a cada salida en `*.params.json`.
- Generado offline. Salida en WebP/AVIF a 1x y 2x. **Cero costo en el
  navegador.**
- CLI: `python -m tools.acuarela --geo fig6.geojson --paleta sanbernardo --seed 42 --out assets/fig6`.
- Librerías: `numpy`, `shapely`, `pycairo` o `skia-python`, `Pillow`.

**Criterio de calidad:** tiene que parecer pigmento, no un filtro. Comparar
contra referencias reales de acuarela arquitectónica. Si se ve sintético,
subir capas, bajar opacidad y añadir variación de color por capa.

El generador puede ser la primera entrada del `/lab`, escrita por Jheison y
firmada como herramienta, no como investigación de Lina.

---

## 6. Fase 4 — Sistema visual

Referencia de tono: generalintelligencecompany.com (editorial, literario, una
idea por pantalla, figuras con pie numerado). **Adaptado a arquitectura, no
copiado.**

### 6.1 Tokens (valores iniciales, ajustables)

```css
:root {
  /* Papel */
  --papel:        #fbf9f4;  /* canvas: papel de acuarela, cálido */
  --papel-2:      #f4f1ea;  /* superficies secundarias */
  /* Tinta */
  --tinta:        #1d1c1a;  /* texto principal, nunca #000 */
  --tinta-2:      #4a4743;  /* texto secundario */
  --tinta-3:      #8a857e;  /* pies, metadatos */
  /* Plumillas (grosores de línea como sistema de bordes) */
  --plumilla-013: 0.5px;
  --plumilla-025: 1px;
  --plumilla-050: 2px;
  /* Pigmentos (solo para acuarelas y acentos mínimos) */
  --ladrillo:     #b0603f;  /* tejado y fachada de San Bernardo */
  --eje-verde:    #6f8a5b;  /* eje ecológico */
  --cielo-bog:    #7f93a3;  /* cielo gris-azul de Bogotá */
  --acento:       var(--ladrillo);
}
```

Agregar un modo oscuro solo si ella lo pide. El registro es de papel.

### 6.2 Tipografía (candidatas; ella elige)

- **Display:** Newsreader o Instrument Serif, peso 400, tracking −0,02 em,
  line-height 1,1.
- **Texto:** la misma serif a 18 px / 1,55, o una sans neutra (Inter) si se
  necesita más contraste.
- **Datos y cotas:** IBM Plex Mono (cifras, escalas, áreas). Es la capa
  técnica del sitio.

### 6.3 Componentes

- **Lámina** (figura): imagen o capas + **rótulo como pie**. El rótulo es un
  bloque en mono con: `Fig. N · Título · Escala · Fuente · Herramienta ·
  Fecha`. Es a la vez el pie de figura y el bloque de transparencia.
- **Figura en capas:** pila de imágenes con el mismo encuadre (ej.
  ocupación → zonificación → volumetría). Control con botones segmentados
  (`1/500 · 1/250 · 3D`) y, en desktop, opcionalmente scroll-snap. Sin
  animaciones atadas al scroll.
- **Cifra:** número grande en mono + unidad + etiqueta (ej. `10,4 ha`, área
  bruta).
- **Hueco de Lina:** borde punteado `--plumilla-025`, etiqueta "Por escribir"
  y una pregunta guía adentro.
- **Navegación:** barra superior simple, texto, sin glassmorphism ni píldoras.
- **Footer como colofón:** la firma en serif grande + créditos técnicos.

### 6.4 Prohibido

Glassmorphism, sombras decorativas, pixel art, gradientes de UI, renders
hiperrealistas con gran angular, animaciones atadas al scroll y más de un
color de acento en la interfaz.

### 6.5 Renders honestos (si se re-renderiza desde el modelo)

Lente de 35 a 50 mm, cámara a 1,60 m, sin cielos dramáticos. Declarar la
lente y la altura de cámara en el rótulo.

---

## 7. Fase 5 — Sitio

### 7.1 Páginas

**`/` Home**
- Hero: planta urbana de San Bernardo (Fig. 5) con acuarela procedural, a
  pantalla completa.
- Firma: titular + bajada.
- Tres entradas: Obra · Lab · Sobre.

**`/obra/san-bernardo`**
- Secuencia editorial de las 9 figuras de la sección 4.2.
- Cada figura con 1 o 2 líneas de texto. **Textos marcados como borrador**
  (`data-borrador`), redactados en tercera persona del singular a partir del
  contenido de las láminas, para que ella los reescriba.
- Fig. 6 es la figura en capas protagonista.

**`/lab`**
- Principio: *La restricción también es materia de diseño.*
- Bloque "La pregunta" → **hueco de Lina**.
- Esquema de las dos capas de declaración (diagrama SVG simple):

  | Capa | Quién declara | Lenguaje | Naturaleza |
  |---|---|---|---|
  | 1. Intención | La arquitecta | Natural, con argot arquitectónico | Ambigua |
  | 2. Geometría | El agente | Python → CAD | Determinista |

- "Preguntas abiertas" (lista, no respuestas):
  1. ¿Un agente de IA reduce el costo de entrada del paradigma declarativo, o
     solo lo desplaza?
  2. ¿Qué palabras del oficio entiende el agente como lo haría un arquitecto
     y cuáles malinterpreta? (ej. "prototipo")
  3. ¿Cómo se le comunica a un agente la fase de diseño y su nivel de
     fidelidad?
  4. ¿Puede un patrón arquitectónico escribirse como una instrucción para un
     agente? (Alexander, *A Pattern Language*)
  5. ¿Cómo se mide la fricción de diseñar declarando? (tiempo, iteraciones,
     NASA-TLX, SUS, percepción)
- Bitácora: plantilla vacía de entrada de experimento (sección 7.2) + la
  entrada del generador de acuarela.

**`/sobre`**
- Nombre, formación (arquitectura; especialización en curso en la Tadeo), una
  línea de postura, contacto.
- Todo marcado como borrador. CV y datos de contacto: **huecos de Lina**.

### 7.2 Plantilla de entrada del lab (content collection)

```yaml
---
titulo: ""
fecha: 2026-00-00
fase: esquema | anteproyecto | proyecto     # fidelidad esperada
herramienta: ""                             # ej. agente + CadQuery, Grasshopper
modelo: ""                                  # modelo LLM y versión
encargo: ""                                 # ej. tipología A1 San Bernardo
metricas:
  tiempo_min: null
  iteraciones: null
  tokens: null
  nasa_tlx: null
  sus: null
estado: borrador
---
## Intención (capa 1, en sus palabras)
## Lo que produjo el agente (capa 2)
## Distancia entre ambas
## Palabras que funcionaron / fallaron
## Percepción
```

### 7.3 Calidad

- Mobile first: verificar a 375 px antes que en desktop. Sin scroll
  horizontal y con gutter de 16 px.
- Lighthouse ≥ 95 en rendimiento y accesibilidad.
- Contraste AA en todo texto. `alt` descriptivo en cada lámina.
- Peso del home < 1,5 MB.

---

## 8. Fase 6 — Despliegue del preview

1. `wrangler pages project create atmosferas`.
2. Build y deploy manual: `npm run build && wrangler pages deploy site/dist`.
3. Verificar `noindex` en el HTML, `robots.txt` y headers.
4. Opcional: Cloudflare Access (gratis hasta 50 usuarios) para protegerlo con
   correo.
5. Entregar la URL a Jheison.

**Paso a producción (solo cuando Lina apruebe):** quitar `noindex`, conectar
`atmosferas.xyz`, generar el sitemap y registrar en Search Console.

---

## 9. Fuera de alcance (por ahora)

- Visores IFC/DXF en el navegador, CI/CD, R2 automatizado.
- Versión en inglés (estructura sí, contenido no).
- Otros proyectos de Lina (se listan en el inventario, no se publican).
- Cualquier experimento de la tesis: eso lo hace ella.
- Re-renders desde el modelo 3D (solo si aparece en el backup y queda tiempo).

---

## 10. Contexto de la tesis (para no contradecirlo en el sitio)

Esto **no se publica como tesis**. Sirve para que nada del sitio la
contradiga.

- **Semilla de Lina:** pasar de dibujar a declarar. Le interesó ver un agente
  operando CAD sobre su propio material. La universidad le sugirió entregar
  una metodología.
- **Dirección acordada con Jheison:** propuesta metodológica para la
  transición del dibujo a la declaración con agentes de IA, validada por
  autoetnografía (posible modalidad de investigación-creación; confirmar con
  el programa).
- **Dos capas:** ella declara la intención en lenguaje natural y el agente
  declara la geometría en código. El determinismo vive en la capa 2. La
  metodología trabaja en la frontera.
- **Componentes posibles:** manual práctico de lenguaje, skills por fase de
  diseño, registro de experimentos. Encargo base: re-declarar la tipología
  A1 de San Bernardo y comparar con su versión hecha a mano.
- **Herramientas candidatas:** agente + CadQuery/ezdxf, FreeCAD vía MCP,
  Grasshopper como referencia del paradigma visual. cadSpec está archivado y
  no entra.
- **Alcance:** especialización de dos semestres → 2 o 3 herramientas, un
  encargo y entregables acotados.
- **Marco teórico posible:** Christopher Alexander, *A Pattern Language*
  (1977), y su paso al software (Beck y Cunningham 1987, GoF 1994). Conocer
  también sus críticas.

---

## 11. Orden de ejecución y checkpoints

| # | Fase | Checkpoint con Jheison |
|---|---|---|
| 1 | Exploración del backup | `INVENTARIO.md` + recomendación |
| 2 | Extracción | `indice.json` + figuras extraídas, rótulos recortados |
| 3 | Acuarela | 3 muestras de Fig. 5 con semillas distintas |
| 4 | Sistema visual | Página de tokens/componentes (`/_estilo`, excluida del build final) |
| 5 | Sitio | Preview local a 375 px y desktop |
| 6 | Despliegue | URL `*.pages.dev` con `noindex` verificado |

Parar en cada checkpoint y mostrar el resultado antes de seguir.

---

## 12. Ampliación Nov 2026 — Marca + negocio digital

> Decisión de Lina (nov 2026): priorizar un negocio digital de diseño y consultoría por encima de portafolio tradicional o empleo convencional. No reemplaza lo anterior, lo amplía. Todo lo de §1-§11 sigue vigente salvo que esta sección lo extienda explícitamente.

### 12.1 Qué es ahora atmosferas

**atmósferas** deja de ser solo portafolio-laboratorio y pasa a ser **marca de diseño y consultoría arquitectónica digital**, para personas y proyectos que necesitan mejor espacio dentro de restricciones reales (norma, presupuesto, proveedores locales, tiempo).

Promesa (se mantiene):
> **Misma norma. Mismo costo. Mejor espacio.**
> La mejor versión del espacio que tu presupuesto puede pagar.

Principio del Lab (se mantiene):
> La restricción también es materia de diseño.

### 12.2 Público ampliado

| Segmento | Qué busca | Qué le ofrece atmosferas |
|---|---|---|
| Particulares con reforma o vivienda | Orden, buen gusto, control de costos y proveedores | Consultoría + packs de diseño + voz de arquitecta |
| Pequeños constructores / desarrolladores | Optimizar tipologías y costos | Consultoría de diseño + cuantías + proveedores |
| Arquitectos e interioristas | Apoyo en definición o proveedores | Consultoría puntual + red de proveedores |
| Clientes remotos (Colombia y LatAm) | Diseño a distancia con seguimiento real | Packs digitales + voz de arquitecta local |

El sitio y el contenido deben hablarle a este público sin perder rigor arquitectónico.

### 12.3 Niveles de servicio

**Nivel 1 — Consultoría de diseño y buen gusto:** sesión pagada (1h o pack 3 sesiones) vía Cal.com. Diagnóstico + recomendaciones de criterio. Entregable: notas + criterios prioritarios + siguientes pasos.

**Nivel 2 — Voz de arquitecta + proveedores locales:** busca, filtra y contacta proveedores locales del cliente. Cotizaciones comparadas + directorio curado + justificación. Puede incluir seguimiento con mandato claro y transparencia.

**Nivel 3 — Diseño completo (pack digital):** bitácora/booklet + planos técnicos según alcance + catálogo de colores y materiales + directorio de proveedores locales + voz de arquitecta en ejecución (alcance/duración por paquete). Opcional: brief + renders honestos (35-50mm, 1,60m).

Cada nivel se vende por separado o combinado. Precios y alcances exactos se definen con Lina (no inventar).

### 12.4 Modelo de ingresos

1. Sesiones de consultoría (Cal.com o similar).
2. Packs de diseño (único o por fases).
3. Voz de arquitecta + proveedores (tarifa fija/hora + posible comisión transparente solo si Lina lo aprueba y se comunica al cliente).
4. Contenido de valor que da autoridad y captura leads (Instagram, LinkedIn, newsletter, sitio).

Principio no negociable: transparencia total en comisiones.

### 12.5 Contenido y presencia

Pilares: (1) restricción como materia de diseño (San Bernardo pieza maestra), (2) decisiones explicadas, (3) presupuesto/norma/proveedores, (4) Lab/IA sin humo.

Sistema: Lina da voz/criterio y aprueba. Jheison (o asistente) estructura/edita/publica. Cadencia realista (ej. 2-3 piezas semanales). Una red prioritaria al inicio + sitio como base de conversión. Lab público solo con preguntas/procesos, nunca conclusiones de tesis no escritas.

### 12.6 Sitio web (evolución)

Se mantiene base (Astro, Pages, tokens papel/tinta, acuarela procedural, noindex en preview).

Nuevas páginas: `/` home de marca, `/servicios` 3 niveles + CTA agenda, `/obra/san-bernardo` evidencia, `/lab` preguntas + bitácora, `/sobre` con su voz, página agenda Cal.com. Cada página de servicio termina en Agendar/Solicitar pack.

### 12.7 Orden de ejecución actualizado

| Fase | Qué se hace | Checkpoint |
|---|---|---|
| 1 | Entrevista completa + definición precios/alcances 3 niveles | Ella valida servicios y precios |
| 2 | Sistema visual + home + servicios (preview privado) | Ella aprueba tono/oferta |
| 3 | Cal.com + pago básico + primeras piezas contenido | Primera sesión/lead prueba |
| 4 | Publicación pública (quitar noindex, dominio) | Sí final de ella |
| 5 | Packs completos + directorio proveedores | Tras demanda real |

### 12.8 Preguntas abiertas con ella

- Precios exactos e inclusiones por nivel.
- Comisión con proveedores: sí/no y reglas de transparencia.
- Red prioritaria y cadencia sostenible.
- Mantener nombre/dominio atmósferas o evaluar opción más comercial.
- Alcance geográfico inicial (Bogotá / Colombia / LatAm remoto).

### 12.9 Criterio éxito 90 días

- Sitio público con servicios claros y agenda funcionando.
- Un pilar de contenido activo con voz de Lina.
- Primeras consultorías/packs vendidos.
