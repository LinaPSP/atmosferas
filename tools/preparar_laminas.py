"""Exporta las láminas completas del portafolio a imágenes web (AT6, FR1/FR2).

Lee `source/laminas/indice.json` como manifiesto y escribe
`site/src/assets/laminas/NN.webp` (lado largo <= 2400 px, calidad ~80).
Cuando la placa principal del slide tiene un SVG hermano de menos de
1.5 MB, también lo copia como `NN.svg`.

Solo Pillow. Re-ejecutable y determinista: mismos parámetros de Pillow,
sin marcas de tiempo ni orden aleatorio.

    cd tools && uv run python preparar_laminas.py
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
LAMINAS = RAIZ / "source" / "laminas"
DESTINO = RAIZ / "site" / "src" / "assets" / "laminas"

# Slides completos según el inventario (FR2). Los dudosos
# (9, 10, 11, 50, 61) y los faltantes (58, 59) NO se exportan.
SLIDES_COMPLETOS = [4, 7, 12, 13, 14, 15, 16, 17, 18, 19,
                    29, 40, 51, 52, 53, 54, 55, 57]

LADO_MAX = 2400
CALIDAD = 80
SVG_MAX_BYTES = 1_500_000
CUOTA_BYTES = 40_000_000

# Logo del rótulo (534x535): se repite en casi todas las láminas y nunca
# es la placa principal. Guarda contra el caso 58/59.
LOGO_SHA1 = "6c2a525e1164e346535e091ee7c70c7c964e8315"


def _cuota(imagen: dict) -> float:
    """Fracción visible de lámina que ocupa la imagen (0 si no hay dato)."""
    for clave in ("share_visible", "share_of_slide"):
        valor = imagen.get(clave)
        if isinstance(valor, (int, float)):
            return float(valor)
    return 0.0


def seleccionar_principal(lamina: dict) -> str:
    """Nombre del archivo de la imagen principal del slide.

    Elige la imagen con mayor fracción visible, descartando el logo
    del rótulo conocido.
    """
    candidatas = [
        img for img in lamina.get("images", [])
        if img.get("sha1") != LOGO_SHA1 and img.get("file")
    ]
    if not candidatas:
        raise SinImagenExportable(lamina)
    return max(candidatas, key=_cuota)["file"]


class SinImagenExportable(ValueError):
    """El slide no trae ninguna imagen exportable (caso 58/59)."""


def resolver_principal(slide: int, indice: dict, lamina: dict) -> str:
    """Archivo principal del slide según `indice.json`, con guarda anti-logo.

    Si el candidato del índice es el logo del rótulo, se reelige con
    `seleccionar_principal` sobre el `lamina.json`.
    """
    candidato = indice[slide]["imagen_principal"].split("/")[-1]
    por_archivo = {img.get("file"): img for img in lamina.get("images", [])}
    entrada = por_archivo.get(candidato)
    if entrada is not None and entrada.get("sha1") == LOGO_SHA1:
        return seleccionar_principal(lamina)
    return candidato


def fuente_raster(slide_dir: Path, principal: str) -> Path:
    """Ruta del ráster a convertir: el archivo directo, o el `_preview.png`
    de 2000 px cuando la principal es un EMF (Pillow no abre EMF)."""
    ruta = slide_dir / principal
    if ruta.suffix.lower() == ".emf":
        vista = ruta.with_name(ruta.stem + "_preview.png")
        if not vista.exists():
            raise FileNotFoundError(f"sin vista previa para {ruta}")
        return vista
    return ruta


def exportar_webp(origen: Path, destino: Path,
                  lado_max: int = LADO_MAX, calidad: int = CALIDAD) -> None:
    """Convierte `origen` a WebP en `destino`.

    Solo reduce: si el lado largo ya es <= `lado_max` no reescala.
    Los fondos transparentes se componen sobre blanco.
    """
    from PIL import Image

    with Image.open(origen) as img:
        if img.mode == "P":
            # La paleta puede traer transparencia por bytes (caso 19):
            # pasa por RGBA para aplicarla antes de componer.
            img = img.convert("RGBA")
        if img.mode in ("RGBA", "LA", "PA"):
            fondo = Image.new("RGB", img.size, (255, 255, 255))
            fondo.paste(img, mask=img.split()[-1])
            img = fondo
        elif img.mode != "RGB":
            img = img.convert("RGB")
        ancho, alto = img.size
        largo = max(ancho, alto)
        if largo > lado_max:
            factor = lado_max / largo
            img = img.resize((round(ancho * factor), round(alto * factor)),
                             Image.LANCZOS)
        destino.parent.mkdir(parents=True, exist_ok=True)
        img.save(str(destino), "WEBP", quality=calidad, method=6)


def exportar_slide(nn: str, indice: dict) -> list[str]:
    """Exporta un slide (`NN` con cero a la izquierda). Devuelve lo escrito."""
    slide = int(nn)
    slide_dir = LAMINAS / nn
    lamina = json.loads((slide_dir / "lamina.json").read_text(encoding="utf-8"))
    principal = resolver_principal(slide, indice, lamina)
    escritos = []

    webp = DESTINO / f"{nn}.webp"
    exportar_webp(fuente_raster(slide_dir, principal), webp)
    escritos.append(webp.name)

    if principal.lower().endswith(".emf"):
        svg_origen = slide_dir / (Path(principal).stem + ".svg")
        if (svg_origen.exists()
                and svg_origen.stat().st_size < SVG_MAX_BYTES):
            svg_destino = DESTINO / f"{nn}.svg"
            shutil.copyfile(svg_origen, svg_destino)
            escritos.append(svg_destino.name)
    return escritos


def main() -> int:
    indice_lista = json.loads((LAMINAS / "indice.json").read_text(encoding="utf-8"))
    indice = {e["slide"]: e for e in indice_lista}
    DESTINO.mkdir(parents=True, exist_ok=True)
    total = 0
    for slide in SLIDES_COMPLETOS:
        nn = f"{slide:02d}"
        for ext in ('.webp', '.svg'):
            ruta = DESTINO / f"{nn}{ext}"
            if ruta.exists():
                ruta.unlink()
        escritos = exportar_slide(nn, indice)
        for nombre in escritos:
            print(f"{nn}: {nombre}")
    for ruta in sorted(DESTINO.iterdir()):
        total += ruta.stat().st_size
    print(f"total {DESTINO}: {total / 1_000_000:.1f} MB")
    if total > CUOTA_BYTES:
        print(f"AVISO: supera la cuota de {CUOTA_BYTES / 1_000_000:.0f} MB",
              file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
