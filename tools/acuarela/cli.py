"""CLI: python -m acuarela --geo <f> --paleta <n> --seed <i> --out <prefijo>."""

from __future__ import annotations

import argparse
import importlib.metadata
import json
import platform
import sys
import time
from pathlib import Path

# LINA: usar el GeoJSON real de San Bernardo (fase 2) cuando exista en
# assets/geometria/*.geojson; hoy solo geometría sintética (ver ejemplos/).


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Acuarela procedural determinista")
    p.add_argument("--geo", required=True)
    p.add_argument("--paleta", default="sanbernardo")
    p.add_argument("--seed", type=int, required=True)
    p.add_argument("--out", required=True, help="Prefijo de salida (sin extensión)")
    p.add_argument("--dpi", type=int, default=300)
    p.add_argument("--capas", type=int, default=45)
    p.add_argument("--op-min", type=float, default=0.02)
    p.add_argument("--op-max", type=float, default=0.05)
    p.add_argument("--niveles", type=int, default=4)
    p.add_argument("--ancho", type=int, default=1200)
    p.add_argument("--alto", type=int, default=1200)
    p.add_argument("--sin-borde", action="store_true")
    return p.parse_args(argv)


def _ver(mod: str) -> str:
    try:
        return importlib.metadata.version(mod)
    except Exception:
        return "?"


def main(argv: list[str] | None = None) -> int:
    from acuarela.geometria import cargar_geojson, encajar_poligonos
    from acuarela.paletas import obtener
    from acuarela.render import PEN_MM, ampliar_wash, aplicar_lineas, guardar, render_wash

    a = parse_args(argv)
    t0 = time.time()
    pal = obtener(a.paleta)
    polys = cargar_geojson(a.geo)
    params = {
        "geo": str(a.geo),
        "paleta": a.paleta,
        "papel": pal["papel"],
        "pigmentos": pal["pigmentos"],
        "pigmento_base": pal["pigmento_base"],
        "tinta": pal["tinta"],
        "seed": a.seed,
        "canvas": [a.ancho, a.alto],
        "dpi": a.dpi,
        "capas": a.capas,
        "opacidad_min": a.op_min,
        "opacidad_max": a.op_max,
        "niveles": a.niveles,
        "var_min": 0.3,
        "var_max": 1.8,
        "amp_base": 0.018 * min(a.ancho, a.alto),
        "pen_mm": list(PEN_MM),
        "escala_grano": max(a.ancho // 40, 8),
        "borde_oscuro": not a.sin_borde,
        "scales": [1, 2],
        "runtime": {
            "python": platform.python_version(),
            "numpy": _ver("numpy"),
            "shapely": _ver("shapely"),
            "pillow": _ver("Pillow"),
            "skia-python": _ver("skia-python"),
        },
    }
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    avif_any = False
    # Wash (pigmento) se renderiza una vez a 1x: es baja frecuencia. El 2x
    # remuestrea el wash y redibuja la línea vectorial nítida a 2400.
    wash1, enc1 = render_wash(
        polys, a.paleta, a.seed, a.ancho, a.alto, a.capas,
        a.op_min, a.op_max, a.niveles,
    )
    img1 = aplicar_lineas(wash1, enc1, a.paleta, a.dpi)
    _, ok = guardar(img1, str(out))
    avif_any = avif_any or ok
    print(f"escrito {out} (escala 1x)")
    wash2 = ampliar_wash(wash1, 2)
    enc2 = encajar_poligonos(polys, a.ancho * 2, a.alto * 2)
    img2 = aplicar_lineas(wash2, enc2, a.paleta, a.dpi)
    _, ok = guardar(img2, str(out) + "@2x")
    avif_any = avif_any or ok
    print(f"escrito {out}@2x (escala 2x)")
    params["metodo_2x"] = "wash 1x remuestreado (bilineal) + línea a 2x"
    params["avif"] = avif_any
    params["segundos"] = round(time.time() - t0, 2)
    (out.parent / (out.name + ".params.json")).write_text(
        json.dumps(params, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"escrito {out}.params.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
