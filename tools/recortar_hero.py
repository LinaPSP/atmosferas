"""Recorta las láminas del hero y las deja en peso web (RF6 del carrusel).

Lee las 7 imágenes fuente de `site/src/assets/` y escribe
`site/src/assets/hero/*.webp` ya recortadas (sin rótulo ni cabeceras de
lámina) y comprimidas: la primera a 150 KB o menos y las siete juntas
a 700 KB o menos.

Solo Pillow. Re-ejecutable y determinista: cajas de recorte fijas
(verificadas contra las líneas de separación del marco) y parámetros
de Pillow fijos, sin marcas de tiempo ni orden aleatorio.

    cd tools && uv run python recortar_hero.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[1]
ORIGEN = RAIZ / "site" / "src" / "assets"
DESTINO = ORIGEN / "hero"

# (archivo fuente, nombre de salida, caja de recorte o None).
# Las cajas se verificaron contra las líneas de separación del marco:
# las s05 llevan el marco exterior en x=26/1573, y=25/26, y la línea
# superior del rótulo en y=1017-1018; la s03 lleva el marco en x=27-28/1566,
# la regla bajo la cabecera en y=66 y la del rótulo en y=1037.
# Las de obra salen limpias del material y no se recortan.
LAMINAS: list[tuple[str, str, tuple[int, int, int, int] | None]] = [
    ("obra/san-bernardo/10-axonometria-conjunto.webp",
     "san-bernardo-axonometria.webp", None),
    ("sesiones/s05/s05-l03.webp",
     "s05-localizacion.webp", (28, 28, 1572, 1016)),
    ("obra/san-bernardo/09-planta-urbana-general-color.webp",
     "san-bernardo-planta-color.webp", None),
    ("sesiones/s03/s03-p01.webp",
     "s03-boveda.webp", (29, 68, 1566, 1036)),
    ("sesiones/s05/s05-l07.webp",
     "s05-planta.webp", (28, 28, 1572, 1016)),
    ("sesiones/s05/s05-l09.webp",
     "s05-corte.webp", (28, 28, 1572, 1016)),
    ("obra/san-bernardo/15-manzaneo-3d.webp",
     "san-bernardo-manzaneo.webp", None),
]

ANCHO_MAX = 1400
CALIDAD = 55
METODO = 6

CUOTA_PRIMERA = 150_000
CUOTA_TOTAL = 700_000


def exportar_webp(imagen: Image.Image, destino: Path) -> int:
    """Guarda la imagen con parámetros fijos y devuelve su peso."""
    destino.parent.mkdir(parents=True, exist_ok=True)
    imagen.save(destino, "WEBP", quality=CALIDAD, method=METODO)
    return destino.stat().st_size


def principal() -> int:
    total = 0
    for fuente, salida, caja in LAMINAS:
        ruta = ORIGEN / fuente
        if not ruta.exists():
            print(f"falta {ruta}", file=sys.stderr)
            return 1
        with Image.open(ruta) as img:
            dibujo = img.convert("RGB")
            if caja is not None:
                dibujo = dibujo.crop(caja)
            if dibujo.width > ANCHO_MAX:
                alto = round(dibujo.height * ANCHO_MAX / dibujo.width)
                dibujo = dibujo.resize((ANCHO_MAX, alto), Image.LANCZOS)
            peso = exportar_webp(dibujo, DESTINO / salida)
        print(f"{salida}: {dibujo.size[0]}x{dibujo.size[1]} {peso // 1024} KB")
        total += peso
    primera = (DESTINO / LAMINAS[0][1]).stat().st_size
    print(f"primera: {primera // 1024} KB (cuota 150 KB)")
    print(f"total: {total // 1024} KB (cuota 700 KB)")
    if primera > CUOTA_PRIMERA:
        print("la primera imagen supera los 150 KB", file=sys.stderr)
        return 1
    if total > CUOTA_TOTAL:
        print("las siete imágenes superan los 700 KB", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(principal())
