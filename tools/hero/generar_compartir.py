"""Iconos e imágenes para compartir de Atmósferas, desde la marca aprobada.

Lee (entradas, nunca se escriben):
- site/public/logo/atmosferas-favicon.svg ... símbolo de trazo grueso (iconos)
- site/public/logo/atmosferas-marca.svg ..... símbolo (placa del lockup en OG)
- Newsreader 400 de @fontsource ............. palabra «Atmósferas» de la placa
- tools/hero/fuentes-compartir/*.jpg ........ bases OG intactas (1200x630)

Escribe (salidas, idempotente: siempre parte de las entradas):
- site/public/apple-touch-icon.png (180x180) e icon-512.png (512x512),
  símbolo centrado sobre el papel.
- site/public/og/{home,obra,lab}.jpg con el lockup (símbolo + palabra en
  Newsreader) en una placa color papel, esquina inferior derecha.

La marca se usa como dada: sin recolorar ni redibujar; solo se compone sobre
el papel del sitio. El SVG se rasteriza con skia (ya en tools/pyproject) y el
texto con la Newsreader del sitio; Pillow compone.

    uv run --project tools python tools/hero/generar_compartir.py
"""

from pathlib import Path

import skia
from PIL import Image, ImageFont

ROOT = Path(__file__).resolve().parents[2]
LOGO = ROOT / "site/public/logo"
FUENTES = ROOT / "tools/hero/fuentes-compartir"
OG = ROOT / "site/public/og"

PAPEL = (251, 249, 244)
TINTA = (29, 28, 26)

SECCIONES = ("home", "obra", "lab")
MARGEN_OG = 32
ALTURA_MARCA_OG = 72
TAMANO_TIPO_OG = 56
HUECO_OG = 16
RELLENO_OG = (20, 16)  # x, y


def raster_svg(ruta: Path, lado: int, escala: int = 3) -> Image.Image:
    """Rasteriza un SVG cuadrado a una imagen RGBA de `lado` px."""
    return raster_bytes(ruta.read_bytes(), lado, escala)


def raster_bytes(svg: bytes, lado: int, escala: int = 3) -> Image.Image:
    dom = skia.SVGDOM.MakeFromStream(skia.MemoryStream.MakeCopy(svg))
    if dom is None:
        raise ValueError(f"no se pudo leer {ruta}")
    grande = lado * escala
    superficie = skia.Surface(grande, grande)
    dom.setContainerSize(skia.Size(grande, grande))
    dom.render(superficie.getCanvas())
    png = bytes(superficie.makeImageSnapshot().encodeToData())
    import io

    img = Image.open(io.BytesIO(png)).convert("RGBA")
    return img.resize((lado, lado), Image.LANCZOS)


def fuente_newsreader(tamano: int) -> ImageFont.FreeTypeFont:
    archivos = sorted((ROOT / "site/node_modules/@fontsource/newsreader/files").glob(
        "newsreader-latin-400-normal.woff*"
    ))
    if not archivos:
        raise FileNotFoundError("Newsreader 400 no está en site/node_modules")
    return ImageFont.truetype(str(archivos[0]), tamano)


def icono(svg: Path, destino: Path, lado: int) -> None:
    """Símbolo centrado sobre papel, con margen del 11 % por lado."""
    lienzo = Image.new("RGB", (lado, lado), PAPEL)
    # skia no aplica el <style> del favicon: se fija el trazo que el propio
    # SVG declara para fondos claros (fondo papel = modo claro).
    marca_svg = svg.read_bytes().replace(b'class="t"', b'stroke="#1d1c1a"')
    marca = raster_bytes(marca_svg, round(lado * 0.78))
    lienzo.paste(marca, ((lado - marca.width) // 2, (lado - marca.height) // 2), marca)
    destino.parent.mkdir(parents=True, exist_ok=True)
    lienzo.save(destino)
    print(f"{destino.relative_to(ROOT)}: {lienzo.width}x{lienzo.height}")


def placa_lockup() -> Image.Image:
    """Placa color papel con el lockup horizontal (símbolo + palabra)."""
    marca = raster_svg(LOGO / "atmosferas-marca.svg", ALTURA_MARCA_OG)
    fuente = fuente_newsreader(TAMANO_TIPO_OG)
    from PIL import ImageDraw

    sonda = ImageDraw.Draw(Image.new("RGB", (8, 8), PAPEL))
    izq, arr, der, aba = sonda.textbbox((0, 0), "Atmósferas", font=fuente)
    ancho_txt, alto_txt = der - izq, aba - arr
    ancho = RELLENO_OG[0] * 2 + marca.width + HUECO_OG + ancho_txt
    alto = RELLENO_OG[1] * 2 + max(marca.height, alto_txt)
    placa = Image.new("RGB", (ancho, alto), PAPEL)
    d = ImageDraw.Draw(placa)
    y_marca = (alto - marca.height) // 2
    placa.paste(marca, (RELLENO_OG[0], y_marca), marca)
    d.text(
        (RELLENO_OG[0] + marca.width + HUECO_OG - izq, (alto - alto_txt) // 2 - arr),
        "Atmósferas",
        font=fuente,
        fill=TINTA,
    )
    return placa


def compartir(seccion: str, placa: Image.Image) -> None:
    base = Image.open(FUENTES / f"{seccion}.jpg").convert("RGB")
    if base.size != (1200, 630):
        raise ValueError(f"{seccion}.jpg mide {base.size}, se esperaba 1200x630")
    x = base.width - placa.width - MARGEN_OG
    y = base.height - placa.height - MARGEN_OG
    base.paste(placa, (x, y))
    destino = OG / f"{seccion}.jpg"
    base.save(destino, quality=88)
    print(f"{destino.relative_to(ROOT)}: {base.width}x{base.height}")


def main() -> None:
    favicon = LOGO / "atmosferas-favicon.svg"
    icono(favicon, ROOT / "site/public/apple-touch-icon.png", 180)
    icono(favicon, ROOT / "site/public/icon-512.png", 512)
    placa = placa_lockup()
    for seccion in SECCIONES:
        compartir(seccion, placa)


if __name__ == "__main__":
    main()
