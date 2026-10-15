"""Watercolour of an architectural plan, the way an architect colours one.

Instead of free stains over the drawing, every closed cell of the line drawing
(blocks, courtyards, streets) gets its own wash, as in a hand-rendered plan
(light palette first, paper left white between washes). Each wash is built from
what makes watercolour read as watercolour:

- glazes: two or three thin, pale layers per cell, slightly offset, of related
  hues, composited subtractively (multiply), so overlaps mix optically
  (Curtis et al., "Computer-Generated Watercolor", 1997);
- bleed: the wash leaves the cell by a few pixels with a noisy edge;
- edge darkening: pigment pools at the border as it dries;
- granulation: high-frequency grain times low-frequency density.

Deterministic for a given seed. Offline; the site only ships the result.

    cd tools && uv run --with scipy python hero/acuarela_plano.py \
        ../source/laminas/19/img01.png ../source/_hero/planta-acuarela.png --seed 7
"""
import argparse

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

PAPEL = np.array([251, 249, 244], dtype=np.float32) / 255

# Luminous, restrained pigments (hex). Each family is a set of related hues.
FAMILIAS = {
    "ladrillo": ["#d9825b", "#c8694a", "#e3a07a", "#d98c6a", "#e8b48f"],
    "ocre": ["#e2b25c", "#d9a24a", "#ecc77e"],
    "rosa": ["#d98a8a", "#e3a3a0", "#c97b86"],
    "verde": ["#8fb07a", "#7aa36e", "#a8c290", "#6f9a72"],
    "cielo": ["#8fb3c9", "#7fa3bd", "#a9c6d6", "#9bb8c2"],
    "gris": ["#b9b2a8", "#c7c0b5", "#a8a39b"],
}


def hexrgb(h: str) -> np.ndarray:
    return np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], dtype=np.float32) / 255


def ruido(shape, escala, rng, octavas=3):
    """Smooth value noise in 0..1 (sum of blurred random fields)."""
    h, w = shape
    total = np.zeros(shape, np.float32)
    amp, peso = 1.0, 0.0
    for o in range(octavas):
        s = max(escala / (2**o), 1.0)
        campo = rng.random((int(h / s) + 2, int(w / s) + 2)).astype(np.float32)
        img = Image.fromarray((campo * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        total += amp * (np.asarray(img, np.float32) / 255)
        peso += amp
        amp *= 0.5
    return total / peso


def lineas(plano_rgba: np.ndarray) -> np.ndarray:
    """Ink mask of the drawing (True where a line is)."""
    a = plano_rgba[..., 3].astype(np.float32) / 255
    lum = plano_rgba[..., :3].astype(np.float32).mean(-1) / 255
    return (a > 0.35) & (lum < 0.6)


def celdas(tinta: np.ndarray, area_min: int, area_max: int):
    """Closed cells between lines, as labelled regions (background excluded)."""
    cerrado = ndi.binary_dilation(tinta, iterations=1)
    etiquetas, n = ndi.label(~cerrado)
    areas = ndi.sum(np.ones_like(etiquetas), etiquetas, index=np.arange(1, n + 1))
    validas = [i + 1 for i, a in enumerate(areas) if area_min <= a <= area_max]
    return etiquetas, validas


def familia_para(caja, area, zonas):
    """Pick a pigment family for a cell from the zone it falls in and its size."""
    y0, x0, y1, x1 = caja
    cy, cx = (y0 + y1) / 2, (x0 + x1) / 2
    for (zy0, zx0, zy1, zx1), opciones in zonas:
        if zy0 <= cy <= zy1 and zx0 <= cx <= zx1:
            return opciones
    return None


def lavado(mascara, rng, sangrado, bajo, alto):
    """Alpha of one glaze over a cell: bled, noisy edge, pooled border, grain."""
    dist_dentro = ndi.distance_transform_edt(mascara)
    dist_fuera = ndi.distance_transform_edt(~mascara)
    firmado = dist_dentro - dist_fuera  # >0 inside
    borde = sangrado * (0.3 + 1.4 * bajo)  # how far this part of the edge bleeds
    a = np.clip((firmado + borde) / (sangrado * 1.6 + 1e-3), 0, 1)
    a = a * a * (3 - 2 * a)  # soft shoulder instead of a hard cut
    # Pigment pools at the edge as it dries.
    anillo = np.exp(-np.abs(firmado + borde * 0.6) / (sangrado * 0.5 + 1e-3))
    densidad = a * (0.45 + 0.55 * bajo) + 0.55 * anillo * a
    # Granulation: fine grain modulated by the coarse density.
    densidad *= 0.7 + 0.6 * alto
    return ndi.gaussian_filter(np.clip(densidad, 0, 1), 0.8)


def pintar(plano_path, salida, seed, ancho):
    rng = np.random.default_rng(seed)
    plano = Image.open(plano_path).convert("RGBA")
    escala = ancho / plano.width
    plano = plano.resize((ancho, round(plano.height * escala)), Image.LANCZOS)
    arr = np.asarray(plano)
    h, w = arr.shape[:2]
    tinta = lineas(arr)

    # Zones in fractions of the sheet (plate 19): new blocks, axis, hill, old fabric.
    z = lambda y0, x0, y1, x1: (y0 * h, x0 * w, y1 * h, x1 * w)
    zonas = [
        (z(0.0, 0.30, 0.17, 0.74), "cerro"),
        # existing buildings kept inside the frame of the new blocks
        (z(0.32, 0.25, 0.49, 0.49), "existente"),
        (z(0.49, 0.18, 0.66, 0.455), "existente"),
        (z(0.17, 0.27, 0.66, 0.75), "nuevo"),
        (z(0.0, 0.0, 1.0, 1.0), "existente"),
    ]

    # Buildings are drawn with a thick outline: thick ink survives an erosion.
    gruesa = ndi.binary_erosion(tinta, iterations=1)
    etiquetas, validas = celdas(tinta, area_min=int(60 * escala * 10), area_max=int(h * w * 0.02))
    cajas = ndi.find_objects(etiquetas)
    capa = np.ones((h, w, 3), np.float32)  # transmittance per channel (1 = paper)
    bajo_global = ruido((h, w), 220 * escala * 2.5, rng)
    alto_global = ruido((h, w), 3, rng, octavas=2)
    margen = int(24 * escala * 2.5) + 6

    orden = rng.permutation(validas)
    for idx in orden:
        caja = cajas[idx - 1]
        if caja is None:
            continue
        y0, y1 = caja[0].start, caja[0].stop
        x0, x1 = caja[1].start, caja[1].stop
        zona = familia_para((y0, x0, y1, x1), 0, zonas)
        if zona is None:
            continue
        Y0, Y1 = max(0, y0 - margen), min(h, y1 + margen)
        X0, X1 = max(0, x0 - margen), min(w, x1 + margen)
        mascara = etiquetas[Y0:Y1, X0:X1] == idx
        alto_c, ancho_c = y1 - y0, x1 - x0
        alargada = max(alto_c, ancho_c) / max(1, min(alto_c, ancho_c)) > 3.2
        anillo_c = ndi.binary_dilation(mascara, iterations=3) & ~mascara
        contorno_grueso = (anillo_c & gruesa[Y0:Y1, X0:X1]).sum() / max(1, anillo_c.sum())
        # Colour by role, as a hand-coloured plan does.
        if zona == "cerro":
            fam, fuerza, saltar = rng.choice(["verde", "cielo"], p=[0.6, 0.4]), 0.22, 0.15
        elif zona == "nuevo":
            if contorno_grueso > 0.3 and not alargada:
                fam = rng.choice(["ladrillo", "ocre", "rosa"], p=[0.66, 0.2, 0.14])
                fuerza, saltar = 0.46, 0.03                  # buildings (thick outline)
            elif alargada:
                fam, fuerza, saltar = "cielo", 0.2, 0.4     # streets and walks
            else:
                fam, fuerza, saltar = "verde", 0.26, 0.3    # courtyards, open space
        else:  # existing fabric: almost paper
            fam, fuerza, saltar = rng.choice(["gris", "ocre"], p=[0.8, 0.2]), 0.14, 0.7
        if rng.random() < saltar:
            continue
        familia = FAMILIAS[fam]
        bajo = bajo_global[Y0:Y1, X0:X1]
        alto = alto_global[Y0:Y1, X0:X1]
        glazes = 2 + int(rng.random() < 0.4)
        for g in range(glazes):
            # Wet-in-wet: a second hue of the family drifts through the wash.
            c1 = hexrgb(familia[rng.integers(len(familia))])
            c2 = hexrgb(familia[rng.integers(len(familia))])
            mezcla = bajo[..., None]
            color = c1 * mezcla + c2 * (1 - mezcla)
            dy, dx = rng.integers(-2, 3, size=2)
            m = np.roll(np.roll(mascara, dy, 0), dx, 1)
            dens = lavado(m, rng, sangrado=4 + 6 * rng.random(), bajo=bajo, alto=alto)
            f = fuerza * (0.7 + 0.5 * rng.random()) / (1 + 0.35 * g)
            # Subtractive mix: each glaze multiplies the transmitted light.
            capa[Y0:Y1, X0:X1] *= 1 - (f * dens)[..., None] * (1 - color)

    pintura = PAPEL * capa
    # Paper texture: a very faint grain over everything.
    pintura *= (0.97 + 0.03 * alto_global)[..., None]
    lineas_rgb = arr[..., :3].astype(np.float32) / 255
    a = arr[..., 3:4].astype(np.float32) / 255 * 0.85
    final = pintura * (1 - a) + (pintura * lineas_rgb) * a
    Image.fromarray((np.clip(final, 0, 1) * 255).astype(np.uint8)).save(salida)
    print(f"{salida}: {w}x{h}, {len(validas)} cells")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("plano")
    ap.add_argument("salida")
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--ancho", type=int, default=2400)
    args = ap.parse_args()
    pintar(args.plano, args.salida, args.seed, args.ancho)
