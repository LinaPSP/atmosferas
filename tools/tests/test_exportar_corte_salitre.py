"""Cubre la exportación del corte Salitre: cuatro anchos, cuota de peso,
proporción del recorte del spec y recolor determinista a la paleta.

Sobre archivos reales: los anchos y la cuota son el contrato con el spec,
así que se verifican las salidas comprometidas.
"""

from pathlib import Path

import numpy as np
from PIL import Image

from exportar_corte_salitre import ANCHOS, CUOTA_1600, DESTINO, X0, X1, Y0, Y1, recolorear

# Proporción que dan los porcentajes del spec sobre la página del PDF
# (2004x1417 pt): (0.890-0.032)*2004 / (0.942-0.685)*1417.
PROPORCION = ((X1 - X0) * 2004) / ((Y1 - Y0) * 1417)

PAPEL = np.array([0xF4, 0xF1, 0xEA])


def test_existen_los_cuatro_anchos():
    assert list(ANCHOS) == [480, 960, 1600, 2400]
    for ancho in ANCHOS:
        ruta = DESTINO / f"salitre-corte-{ancho}.webp"
        assert ruta.exists(), f"falta {ruta.name}"


def test_anchos_proporcion_y_cuota():
    for ancho in ANCHOS:
        with Image.open(DESTINO / f"salitre-corte-{ancho}.webp") as img:
            assert img.size[0] == ancho, f"ancho distinto en {ancho}"
            razon = img.size[0] / img.size[1]
            assert abs(razon - PROPORCION) / PROPORCION < 0.03, (
                f"proporción {razon:.3f} lejos de {PROPORCION:.3f}"
            )
    peso = (DESTINO / "salitre-corte-1600.webp").stat().st_size
    assert peso <= CUOTA_1600, f"1600 w pesa {peso}, supera los 150 KB"


def test_fondo_papel_y_boveda_ladrillo():
    a = np.array(
        Image.open(DESTINO / "salitre-corte-1600.webp").convert("RGB")
    ).astype(int)
    h, w, _ = a.shape
    for y, x in ((5, 5), (5, w - 6), (h - 6, 5), (h - 6, w - 6), (5, w // 2)):
        assert (abs(a[y, x] - PAPEL) < 12).all(), f"fondo no es papel en {(y, x)}"
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    ladrillo = (r > 140) & (r < 220) & (g > 70) & (g < 140) & (b < 120) & ((r - g) > 25)
    assert ladrillo.sum() > 100, "la bóveda perdió el tono terracota"


def test_recolor_determinista(tmp_path):
    with Image.open(DESTINO / "salitre-corte-2400.webp") as img:
        base = img.convert("RGB")
    primera = np.array(recolorear(base))
    segunda = np.array(recolorear(base))
    assert (primera == segunda).all()
    ruta = tmp_path / "otra.webp"
    base.save(ruta, "WEBP", quality=82, method=6)
    assert Path(ruta).stat().st_size > 0


def test_recolor_capas_cad():
    # Blanco -> papel, negro -> tinta, azul/verde/magenta -> tinta-3, terracota -> ladrillo.
    lienzo = np.array(
        [
            [[255, 255, 255], [0, 0, 0], [0, 0, 255]],
            [[0, 180, 0], [255, 0, 255], [128, 65, 60]],
            [[192, 160, 158], [165, 141, 151], [189, 169, 134]],
        ],
        dtype=np.uint8,
    )
    out = np.array(recolorear(Image.fromarray(lienzo))).astype(int)
    assert (out[0, 0] == PAPEL).all()
    assert (out[0, 1] == np.array([0x1D, 0x1C, 0x1A])).all()
    assert (out[0, 2] == np.array([0x6F, 0x6A, 0x64])).all()
    # Verde y magenta pasan a gris técnico --tinta-3 (croma <= 11).
    for y, x in ((1, 0), (1, 1), (2, 1), (2, 2)):
        px = out[y, x]
        assert max(px) - min(px) <= 12, f"capa cromática {(y, x)} no pasó a gris: {px}"
    # Terracota sólido y con antialiasing conservan matiz ladrillo (R > G > B).
    for y, x in ((1, 2), (2, 0)):
        r, g, b = out[y, x]
        assert r > g > b and (r - b) > 15, f"bóveda {(y, x)} perdió tono ladrillo: {out[y, x]}"
