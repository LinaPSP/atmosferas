"""Cubre la selección y el redimensionado de `preparar_laminas`.

Fixtures mínimas en `tmp_path`: no depende de los archivos reales.
"""

from pathlib import Path

import pytest
from PIL import Image

from preparar_laminas import (
    LOGO_SHA1,
    SinImagenExportable,
    exportar_webp,
    fuente_raster,
    resolver_principal,
    seleccionar_principal,
)


def _lamina(*imagenes):
    return {"images": list(imagenes)}


def _img(archivo, cuota, sha1="otro"):
    return {"file": archivo, "sha1": sha1,
            "share_visible": cuota, "share_of_slide": cuota}


def test_selecciona_mayor_cuota_y_descarta_logo():
    lamina = _lamina(
        _img("img01.png", 0.01, sha1=LOGO_SHA1),
        _img("img02.png", 0.65),
        _img("img03.png", 0.20),
    )
    assert seleccionar_principal(lamina) == "img02.png"


def test_sin_imagenes_exportables_falla():
    with pytest.raises(SinImagenExportable):
        seleccionar_principal(_lamina(_img("img01.png", 0.01, sha1=LOGO_SHA1)))


def test_resolver_usa_indice_y_reeelige_si_es_logo():
    indice = {4: {"imagen_principal": "04/img01.png"}}
    lamina = _lamina(
        _img("img01.png", 0.01, sha1=LOGO_SHA1),
        _img("img02.png", 0.60),
    )
    assert resolver_principal(4, indice, lamina) == "img02.png"

    indice = {5: {"imagen_principal": "05/img02.png"}}
    lamina = _lamina(_img("img01.png", 0.01), _img("img02.png", 0.60))
    assert resolver_principal(5, indice, lamina) == "img02.png"


def test_fuente_raster_emf_usa_preview(tmp_path: Path):
    slide = tmp_path / "13"
    slide.mkdir()
    (slide / "img03_preview.png").write_bytes(b"falso")
    assert fuente_raster(slide, "img03.emf") == slide / "img03_preview.png"
    (slide / "img01.png").write_bytes(b"falso")
    assert fuente_raster(slide, "img01.png") == slide / "img01.png"


def _png(ruta: Path, ancho: int, alto: int):
    ruta.parent.mkdir(parents=True, exist_ok=True)
    Image.new("RGB", (ancho, alto), (200, 30, 30)).save(ruta)


def test_no_reescala_lo_pequeno(tmp_path: Path):
    origen = tmp_path / "a.png"
    _png(origen, 100, 80)
    destino = tmp_path / "a.webp"
    exportar_webp(origen, destino)
    with Image.open(destino) as img:
        assert img.size == (100, 80)
        assert img.format == "WEBP"


def test_limita_lado_largo_a_2400(tmp_path: Path):
    origen = tmp_path / "g.png"
    _png(origen, 3000, 1000)
    destino = tmp_path / "g.webp"
    exportar_webp(origen, destino)
    with Image.open(destino) as img:
        assert max(img.size) == 2400
        assert img.size == (2400, 800)


def test_compone_transparencia_sobre_blanco(tmp_path: Path):
    origen = tmp_path / "t.png"
    Image.new("RGBA", (50, 40), (0, 0, 0, 0)).save(origen)
    destino = tmp_path / "t.webp"
    exportar_webp(origen, destino)
    with Image.open(destino) as img:
        assert img.mode == "RGB"
        assert img.getpixel((5, 5)) == (255, 255, 255)


def test_paleta_con_transparencia_no_sale_negra(tmp_path: Path):
    # Caso 19/img01.png: PNG en modo P con transparencia por bytes.
    origen = tmp_path / "p.png"
    base = Image.new("P", (60, 50))
    base.putpalette([255, 255, 255, 0, 0, 0] + [128] * (256 * 3 - 6))
    px = base.load()
    for y in range(50):
        for x in range(60):
            px[x, y] = 1 if (x + y) % 2 else 0
    base.info["transparency"] = bytes([0] + [255] * 255)
    base.save(origen)
    destino = tmp_path / "p.webp"
    exportar_webp(origen, destino)
    with Image.open(destino).convert("L") as img:
        assert img.getextrema() != (0, 0), "la imagen salió negra"
