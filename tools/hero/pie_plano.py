"""Footer image: plate 19 as a night print, the watercolour glowing in the cells.

The drawing is inverted (paper-coloured lines on ink) and each wash of the
hero watercolour (acuarela_plano.py) comes back as a faint glow of its own hue,
so the footer reads as the same plan seen after dark. Deterministic; offline.

    cd tools && uv run --with scipy python hero/pie_plano.py \
        ../source/laminas/19/img01.png ../site/src/assets/laminas/19-acuarela.webp \
        ../site/src/assets/pie-plano.webp

With --recorte 0,0,1,1 --ancho 4000 it renders the whole sheet (LinkedIn banner).
"""
import argparse

import numpy as np
from PIL import Image

TINTA = np.array([29, 28, 26], dtype=np.float32) / 255
PAPEL = np.array([251, 249, 244], dtype=np.float32) / 255

# Crop of the sheet (fractions): the new blocks and the axis, wide like a band.
RECORTE = (0.08, 0.10, 0.72, 0.92)  # y0, x0, y1, x1


def nocturno(plano_path, acuarela_path, salida, ancho, recorte=RECORTE):
    acuarela = Image.open(acuarela_path).convert("RGB")
    plano = Image.open(plano_path).convert("RGBA").resize(acuarela.size, Image.LANCZOS)
    h, w = acuarela.height, acuarela.width
    y0, x0, y1, x1 = (int(recorte[0] * h), int(recorte[1] * w), int(recorte[2] * h), int(recorte[3] * w))
    color = np.asarray(acuarela.crop((x0, y0, x1, y1)), np.float32) / 255
    linea = np.asarray(plano.crop((x0, y0, x1, y1)), np.float32) / 255

    # How much pigment a pixel holds: its distance from bare paper.
    pigmento = np.clip((PAPEL - color).max(-1, keepdims=True) * 2.4, 0, 1)
    # The hue of that pigment, lifted so it glows on ink instead of staining it.
    tono = np.clip(color / np.maximum(color.max(-1, keepdims=True), 1e-3), 0, 1)
    brillo = TINTA + (tono * 0.7 - TINTA) * pigmento * 0.85

    tinta = (linea[..., 3:4] > 0.35) & (linea[..., :3].mean(-1, keepdims=True) < 0.6)
    alfa = linea[..., 3:4] * tinta * 0.34
    final = brillo * (1 - alfa) + PAPEL * alfa

    img = Image.fromarray((np.clip(final, 0, 1) * 255).astype(np.uint8))
    img = img.resize((ancho, round(img.height * ancho / img.width)), Image.LANCZOS)
    img.save(salida, quality=78, method=6)
    print(f"{salida}: {img.width}x{img.height}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("plano")
    ap.add_argument("acuarela")
    ap.add_argument("salida")
    ap.add_argument("--ancho", type=int, default=2000)
    ap.add_argument("--recorte", default=",".join(map(str, RECORTE)),
                    help="y0,x0,y1,x1 as fractions of the sheet; 0,0,1,1 keeps it whole")
    args = ap.parse_args()
    recorte = tuple(float(v) for v in args.recorte.split(","))
    nocturno(args.plano, args.acuarela, args.salida, args.ancho, recorte)
