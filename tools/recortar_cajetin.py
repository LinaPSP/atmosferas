"""Recorta el cajetín universitario de las láminas de San Bernardo (FR1/FR2).

Quince de las 25 láminas de `site/src/assets/obra/san-bernardo/` traen el
marco CAD con la columna del rótulo a la derecha («UNIVERSIDAD La Gran
Colombia», «DOCENTE: NO APLICA», «Diseño.dwg», plancha A-001). Las otras
diez son paneles y renders limpios: su cabecera, pie y logos de entes
reguladores son contenido del dibujo y se conservan.

El marco es idéntico en las quince (verificado píxel a píxel): marco
exterior en x=41/1968, y=30/1399 y línea divisoria del rótulo en
x=1793-1796 de y=30 a y=1399. El recorte conserva las líneas del marco y
quita solo la columna del rótulo, sin tocar el dibujo.

Solo Pillow. Re-ejecutable y determinista: cajas fijas, parámetros fijos
de Pillow, sin marcas de tiempo ni orden aleatorio. Reescribe in situ, así
que `galeria-*.ts` y la página no cambian.

    cd tools && uv run python recortar_cajetin.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[1]
ORIGEN = RAIZ / "site" / "src" / "assets" / "obra" / "san-bernardo"

# Marco exterior (41/1968, 30/1399) menos la columna del rótulo (1797-1968).
CAJA_MARCO = (41, 30, 1797, 1400)

# (archivo, caja de recorte o None si la lámina está limpia).
RECORTES: list[tuple[str, tuple[int, int, int, int] | None]] = [
    ("01-panel-1-conceptualizacion-proyectual.webp", None),
    ("02-panel-2-formulacion-metodologica.webp", None),
    ("03-panel-3-modelo-urbano-ocupacion.webp", None),
    ("04-panel-4-espacialidad.webp", None),
    ("05-portada-linea-de-tiempo.webp", None),
    ("06-niveles-deterioro-barrial.webp", CAJA_MARCO),
    ("07-estrategias-acciones-proyectuales.webp", CAJA_MARCO),
    ("08-planta-urbana-general.webp", CAJA_MARCO),
    ("09-planta-urbana-general-color.webp", None),
    ("10-axonometria-conjunto.webp", None),
    ("11-factores-diseno-manzana-ocupacion.webp", CAJA_MARCO),
    ("12-malla-vial-perfil-pv1.webp", CAJA_MARCO),
    ("13-perfil-vial-tecnico-norte-sur.webp", CAJA_MARCO),
    ("14-analisis-ocupacion-manzana-1.webp", CAJA_MARCO),
    ("15-manzaneo-3d.webp", None),
    ("16-consolidacion-fase-2-manzanas-3d.webp", CAJA_MARCO),
    ("17-planta-urbana-manzana-1.webp", CAJA_MARCO),
    ("18-planta-urbana-manzana-4.webp", CAJA_MARCO),
    ("19-tipologia-a1.webp", CAJA_MARCO),
    ("20-tipologia-b1.webp", CAJA_MARCO),
    ("21-tipologia-c.webp", CAJA_MARCO),
    ("22-planta-habitabilidad-organigrama.webp", CAJA_MARCO),
    ("23-analisis-bioclimatico.webp", None),
    ("24-perfil-urbano-y-perspectivas.webp", None),
    ("25-renderizacion.webp", CAJA_MARCO),
]

CALIDAD = 80
METODO = 6


def recortar(imagen: Image.Image,
             caja: tuple[int, int, int, int] | None) -> Image.Image:
    """Aplica la caja de recorte, o devuelve la imagen intacta si es None."""
    if caja is None:
        return imagen
    return imagen.crop(caja)


def exportar_webp(imagen: Image.Image, destino: Path) -> int:
    """Guarda la imagen con parámetros fijos y devuelve su peso."""
    destino.parent.mkdir(parents=True, exist_ok=True)
    imagen.save(destino, "WEBP", quality=CALIDAD, method=METODO)
    return destino.stat().st_size


def principal() -> int:
    for archivo, caja in RECORTES:
        ruta = ORIGEN / archivo
        if not ruta.exists():
            print(f"falta {ruta}", file=sys.stderr)
            return 1
        if caja is None:
            print(f"{archivo}: limpia, sin cambios")
            continue
        with Image.open(ruta) as img:
            dibujo = recortar(img.convert("RGB"), caja)
            peso = exportar_webp(dibujo, ruta)
        print(f"{archivo}: {dibujo.size[0]}x{dibujo.size[1]} {peso // 1024} KB")
    return 0


if __name__ == "__main__":
    sys.exit(principal())
