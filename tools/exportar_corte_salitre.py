"""Exporta el corte transversal de la Estación Terminal Salitre (Taller VI).

Lee, solo lectura, la página 1 de `CORTES ESTACION TERMINAL.pdf` del backup
de Lina, recorta el dibujo (x 3.2-89.0 %, y 68.5-94.2 %: el rótulo CAD y el
título quedan fuera, BLUEPRINT §1.4) y lo deja en peso web como cuatro WebP
en `site/src/assets/lamina/`.

Recolor: los trazos neutros (croma <= 14) interpolan entre --tinta y
--papel-2 según cobertura; las capas cromáticas (cotas azules, verdes,
ejes magenta/rojo) pasan a gris --tinta-3; solo la bóveda terracota
conserva un tono, traído a --ladrillo. Si la heurística terracota no
aislara la bóveda, el fallback es todo a grafito (ver RIESGO abajo).

El PDF no entra al repo: solo los WebP exportados.

    cd tools && uv run python exportar_corte_salitre.py

Nota de proporción: los porcentajes del spec dan ~4.73:1 sobre la página
del PDF (2004x1417 pt), no ~3.68:1; mandan los porcentajes porque el
recorte resultante trae el corte completo sin título ni rótulo.
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
from PIL import Image

try:
    import pymupdf
except ImportError:  # pragma: no cover
    pymupdf = None  # type: ignore[assignment]

RAIZ = Path(__file__).resolve().parents[1]
PDF = Path(
    "/mnt/c/Users/Public/Documents/backup/LINA/TALLER 6/"
    "ENTREGA TALLER/CORTES ESTACION TERMINAL.pdf"
)
DESTINO = RAIZ / "site" / "src" / "assets" / "lamina"

# Recorte del spec: solo el dibujo, sin título ni rótulo CAD.
X0, X1 = 0.032, 0.890
Y0, Y1 = 0.685, 0.942

DPI = 300
ANCHOS = (480, 960, 1600, 2400)
CALIDAD = 82
METODO = 6
CUOTA_1600 = 150_000

# Tokens del sitio (BLUEPRINT §6.1).
PAPEL = np.array([0xF4, 0xF1, 0xEA], dtype=float)  # --papel-2
TINTA = np.array([0x1D, 0x1C, 0x1A], dtype=float)  # --tinta
TINTA3 = np.array([0x6F, 0x6A, 0x64], dtype=float)  # --tinta-3
LADRILLO = np.array([0xB0, 0x60, 0x3F], dtype=float)  # --ladrillo

# RIESGO: la bóveda terracota se aísla por vecindad de color (rojo apagado
# de croma medio). Los ejes rojo puro (croma alto, G-B ~= 0) quedan fuera.
# Si el aislamiento fallara, poner FORZAR_GRAFITO = True: todo a grafito.
FORZAR_GRAFITO = False


def es_boveda(
    r: np.ndarray,
    g: np.ndarray,
    b: np.ndarray,
    mx: np.ndarray,
    croma: np.ndarray,
) -> np.ndarray:
    """Máscara de la bóveda terracota: rojo apagado sobre el fondo, con antialiasing."""
    return (
        (croma > 14)
        & (croma <= 135)
        & (r == mx)
        & ((r - g) >= 0.65 * croma)
        & (g >= b - 4)
        & ((g - b) <= 0.35 * croma)
    )


def recolorear(imagen: Image.Image) -> Image.Image:
    """Pasa el raster CAD a la paleta del sitio. Determinista."""
    a = np.array(imagen.convert("RGB")).astype(float)
    mn = a.min(axis=2)
    mx = a.max(axis=2)
    croma = mx - mn
    alfa = 1.0 - mn / 255.0
    alfa = alfa[..., None]

    tinta = PAPEL + (TINTA - PAPEL) * alfa
    gris = PAPEL + (TINTA3 - PAPEL) * alfa
    ladrillo = PAPEL + (LADRILLO - PAPEL) * alfa

    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    boveda = es_boveda(r, g, b, mx, croma)
    if FORZAR_GRAFITO:
        boveda = np.zeros_like(boveda)

    base = np.where((croma <= 14)[..., None], tinta, gris)
    salida = np.where(boveda[..., None], ladrillo, base)
    return Image.fromarray(np.clip(salida, 0, 255).astype(np.uint8))


def rasterizar() -> Image.Image:
    if pymupdf is None:
        raise SystemExit("falta pymupdf: cd tools && uv pip install pymupdf")
    if not PDF.exists():
        raise SystemExit(f"no se encontró el PDF fuente: {PDF}")
    with pymupdf.open(PDF) as doc:
        pagina = doc[0]
        pix = pagina.get_pixmap(dpi=DPI)
        imagen = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    w, h = imagen.size
    return imagen.crop((round(w * X0), round(h * Y0), round(w * X1), round(h * Y1)))


def exportar_webp(imagen: Image.Image, destino: Path, calidad: int = CALIDAD) -> int:
    destino.parent.mkdir(parents=True, exist_ok=True)
    imagen.save(destino, "WEBP", quality=calidad, method=METODO)
    return destino.stat().st_size


def principal() -> int:
    dibujo = recolorear(rasterizar())
    for ancho in ANCHOS:
        if dibujo.width <= ancho:
            salida = dibujo
        else:
            alto = round(dibujo.height * ancho / dibujo.width)
            salida = dibujo.resize((ancho, alto), Image.LANCZOS)
        calidad = CALIDAD
        peso = exportar_webp(salida, DESTINO / f"salitre-corte-{ancho}.webp", calidad)
        # La cuota manda sobre la calidad: solo se baja q, nunca el ancho.
        while salida.width == 1600 and peso > CUOTA_1600 and calidad > 40:
            calidad -= 4
            peso = exportar_webp(salida, DESTINO / f"salitre-corte-{ancho}.webp", calidad)
        print(f"salitre-corte-{ancho}.webp: {salida.size[0]}x{salida.size[1]} {peso // 1024} KB (q={calidad})")
    peso1600 = (DESTINO / "salitre-corte-1600.webp").stat().st_size
    print(f"1600 w: {peso1600 // 1024} KB (cuota 150 KB)")
    if peso1600 > CUOTA_1600:
        print("el corte a 1600 w supera los 150 KB", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(principal())
