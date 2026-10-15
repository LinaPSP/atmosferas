"""Geometría: carga GeoJSON y deformación por desplazamiento de puntos medios."""

from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from shapely.geometry import Polygon, shape


def cargar_geojson(path: str | Path) -> list[Polygon]:
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    polys: list[Polygon] = []
    feats = data.get("features", [])
    for feat in feats:
        g = shape(feat["geometry"])
        if g.geom_type == "Polygon":
            polys.append(g)
        elif g.geom_type in ("MultiPolygon", "GeometryCollection"):
            polys.extend(p for p in g.geoms if p.geom_type == "Polygon")
    if not polys:
        raise ValueError(f"Sin polígonos en {path}")
    return polys


def desplazar_puntos_medios(
    pts: np.ndarray,
    rng: np.random.Generator,
    niveles: int,
    amp: float,
    var_min: float = 0.3,
    var_max: float = 1.8,
) -> np.ndarray:
    pts = np.asarray(pts, dtype=float)
    for _ in range(niveles):
        n = len(pts)
        nxt = np.empty((2 * n, 2))
        nxt[0::2] = pts
        for i in range(n):
            a = pts[i]
            b = pts[(i + 1) % n]
            mid = 0.5 * (a + b)
            e = b - a
            L = float(np.hypot(e[0], e[1])) or 1.0
            nrm = np.array([-e[1] / L, e[0] / L])
            v = float(rng.uniform(var_min, var_max))
            # Recorte de la cola gaussiana: sin él, los valores atípicos
            # producen rayos rectos que parecen un filtro, no pigmento.
            z = float(np.clip(rng.standard_normal(), -2.2, 2.2))
            mid = mid + amp * v * z * nrm
            nxt[2 * i + 1] = mid
        pts = nxt
    return pts


def deformar(
    pol: Polygon,
    rng: np.random.Generator,
    niveles: int = 4,
    amp: float = 5.0,
    var_min: float = 0.3,
    var_max: float = 1.8,
) -> Polygon:
    if pol.geom_type != "Polygon":
        partes = [g for g in pol.geoms if g.geom_type == "Polygon"]
        pol = max(partes, key=lambda g: g.area)
    ext = np.array(pol.exterior.coords)[:-1]
    d = desplazar_puntos_medios(ext, rng, niveles, amp, var_min, var_max)
    out = Polygon(d)
    if not out.is_valid:
        out = out.buffer(0)
    return out


def encajar_poligonos(
    polys: list[Polygon], ancho: int, alto: int, margen: float = 0.12
) -> list[Polygon]:
    minx = min(p.bounds[0] for p in polys)
    miny = min(p.bounds[1] for p in polys)
    maxx = max(p.bounds[2] for p in polys)
    maxy = max(p.bounds[3] for p in polys)
    bw = (maxx - minx) or 1.0
    bh = (maxy - miny) or 1.0
    s = min(ancho, alto) * (1.0 - 2 * margen) / max(bw, bh)
    ox = (ancho - bw * s) / 2.0 - minx * s
    oy = (alto - bh * s) / 2.0 - miny * s

    def _t(p: Polygon) -> Polygon:
        ext = [(x * s + ox, alto - (y * s + oy)) for x, y in p.exterior.coords]
        holes = [
            [(x * s + ox, alto - (y * s + oy)) for x, y in r.coords]
            for r in p.interiors
        ]
        return Polygon(ext, holes)

    return [_t(p) for p in polys]
