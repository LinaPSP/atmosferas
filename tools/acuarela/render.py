"""Render: capas de pigmento, grano de papel, borde y línea vectorial (skia)."""

from __future__ import annotations

import numpy as np
import skia
from PIL import Image, features
from shapely.geometry import Polygon

from acuarela.geometria import deformar, encajar_poligonos
from acuarela.paletas import obtener

MM_A_PX = lambda mm, dpi: mm / 25.4 * dpi  # noqa: E731
PEN_MM = (0.13, 0.25, 0.50)


def _semilla(seed: int) -> int:
    """Normaliza cualquier entero a semilla PCG64 válida (no negativa)."""
    return int(seed) % (2**63)


def hex_a_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def oscurecer(h: str, f: float = 0.85) -> tuple[int, int, int]:
    r, g, b = hex_a_rgb(h)
    return (int(r * f), int(g * f), int(b * f))


def textura_grano(
    rng: np.random.Generator, ancho: int, alto: int, escala: int
) -> np.ndarray:
    escala = max(int(escala), 4)
    cw = max(ancho // escala, 4)
    ch = max(alto // escala, 4)
    g = rng.random((ch, cw)).astype(np.float32)
    for _ in range(3):
        g = (
            np.roll(g, 1, 0)
            + np.roll(g, -1, 0)
            + np.roll(g, 1, 1)
            + np.roll(g, -1, 1)
            + g
        ) / 5.0
    # Remuestreo bilineal (no bloques): evita costuras de filtro en el relleno.
    rep = np.asarray(
        Image.fromarray(g, mode="F").resize((ancho, alto), Image.BILINEAR),
        dtype=np.float32,
    )
    rep = (rep - rep.min()) / max(float(rep.max() - rep.min()), 1e-6)
    # Grano: 0.72..1.0 — el pigmento se acumula en los valles.
    return (0.72 + 0.28 * rep).astype(np.float32)


def _partes(pol) -> list[Polygon]:
    if pol.geom_type == "Polygon":
        return [pol]
    return [g for g in pol.geoms if g.geom_type == "Polygon"]


def _skia_path(pol) -> skia.Path:
    path = skia.Path()
    for part in _partes(pol):
        v = list(part.exterior.coords)
        path.moveTo(*v[0])
        for x, y in v[1:]:
            path.lineTo(x, y)
        path.close()
    return path


def _snapshot(surf: skia.Surface) -> np.ndarray:
    arr = np.array(
        surf.makeImageSnapshot().toarray(colorType=skia.ColorType.kBGRA_8888_ColorType)
    )
    return np.ascontiguousarray(arr)


def raster_relleno(
    pol: Polygon, rgb: tuple[int, int, int], alpha: float, ancho: int, alto: int
) -> np.ndarray:
    surf = skia.Surface(ancho, alto)
    cv = surf.getCanvas()
    cv.clear(skia.ColorSetARGB(0, 0, 0, 0))
    a = int(round(alpha * 255))
    paint = skia.Paint(
        Color=skia.ColorSetARGB(a, rgb[0], rgb[1], rgb[2]),
        AntiAlias=True,
        Style=skia.Paint.kFill_Style,
    )
    cv.drawPath(_skia_path(pol), paint)
    return _snapshot(surf)


def trazo_linea(
    pol: Polygon, rgb: tuple[int, int, int], grosor_px: float, ancho: int, alto: int
) -> np.ndarray:
    surf = skia.Surface(ancho, alto)
    cv = surf.getCanvas()
    cv.clear(skia.ColorSetARGB(0, 0, 0, 0))
    paint = skia.Paint(
        Color=skia.ColorSetARGB(255, rgb[0], rgb[1], rgb[2]),
        AntiAlias=True,
        Style=skia.Paint.kStroke_Style,
        StrokeWidth=float(grosor_px),
        StrokeJoin=skia.Paint.kRound_Join,
    )
    cv.drawPath(_skia_path(pol), paint)
    return _snapshot(surf)


def _over(dst: np.ndarray, src: np.ndarray) -> np.ndarray:
    """Composición 'over' con BGRA premultiplicado (uint8). Aritmética entera."""
    sa = src[:, :, 3:4].astype(np.uint16)
    inv = 255 - sa
    out = src.astype(np.uint16) + dst.astype(np.uint16) * inv // 255
    return np.clip(out, 0, 255).astype(np.uint8)


def _variar_color(
    rng: np.random.Generator, base: tuple[int, int, int], jitter: float = 0.015
) -> tuple[int, int, int]:
    f = 1.0 + rng.uniform(-jitter, jitter, size=3)
    v = np.clip(np.array(base, dtype=float) * f, 0, 255)
    return (int(v[0]), int(v[1]), int(v[2]))


def render_wash(
    polys: list[Polygon],
    paleta_nombre: str = "sanbernardo",
    seed: int = 1,
    ancho: int = 1200,
    alto: int = 1200,
    capas: int = 45,
    op_min: float = 0.02,
    op_max: float = 0.05,
    niveles: int = 4,
    var_min: float = 0.3,
    var_max: float = 1.8,
    amp_base: float | None = None,
    escala_grano: int | None = None,
    borde: bool = True,
) -> tuple[np.ndarray, list[Polygon]]:
    """Papel + capas de pigmento + grano + borde. Sin línea vectorial."""
    pal = obtener(paleta_nombre)
    rng = np.random.Generator(np.random.PCG64(_semilla(seed)))
    fondo = hex_a_rgb(pal["papel"])
    base_rgb = hex_a_rgb(pal["pigmento_base"])
    if amp_base is None:
        amp_base = 0.018 * min(ancho, alto)
    if escala_grano is None:
        escala_grano = max(ancho // 40, 8)

    encajados = encajar_poligonos(polys, ancho, alto)
    grano = textura_grano(rng, ancho, alto, escala_grano)

    lienzo = np.zeros((alto, ancho, 4), dtype=np.uint8)
    lienzo[:, :, 0] = fondo[2]
    lienzo[:, :, 1] = fondo[1]
    lienzo[:, :, 2] = fondo[0]
    lienzo[:, :, 3] = 255

    for pol in encajados:
        base = deformar(pol, rng, niveles, amp_base, var_min, var_max)
        for i in range(capas):
            hijo = np.random.Generator(
                np.random.PCG64(_semilla(seed * 100003 + i + 1))
            )
            amp_i = amp_base * (1.0 + 2.0 * i / capas)
            ci = deformar(base, hijo, niveles - 1, amp_i, var_min, var_max)
            opc = float(rng.uniform(op_min, op_max))
            col = _variar_color(rng, base_rgb)
            mask = raster_relleno(ci, col, opc, ancho, alto).astype(np.float32)
            k = (mask[:, :, 3:4] / 255.0) * grano[:, :, None]
            rgb = np.array([col[2], col[1], col[0]], dtype=np.float32)
            mask[:, :, 0:1] = rgb[0] / 255.0 * k * 255.0
            mask[:, :, 1:2] = rgb[1] / 255.0 * k * 255.0
            mask[:, :, 2:3] = rgb[2] / 255.0 * k * 255.0
            mask[:, :, 3:4] = k * 255.0
            lienzo = _over(lienzo, np.clip(mask, 0, 255).astype(np.uint8))
        if borde:
            oscuro = oscurecer(pal["pigmento_base"], 0.82)
            anillo = trazo_linea(
                pol, oscuro, max(2.0 * ancho / 1200, 1.5), ancho, alto
            ).astype(np.float32)
            anillo[:, :, 3:4] *= 0.18
            anillo[:, :, 0:3] *= 0.18
            lienzo = _over(lienzo, np.clip(anillo, 0, 255).astype(np.uint8))
    return lienzo, encajados


def aplicar_lineas(
    lienzo: np.ndarray,
    encajados: list[Polygon],
    paleta_nombre: str,
    dpi: int,
    ancho_ref: int = 1200,
) -> np.ndarray:
    """Línea vectorial exacta encima, con grosores de plumilla."""
    pal = obtener(paleta_nombre)
    tinta = hex_a_rgb(pal["tinta"])
    ancho = lienzo.shape[1]
    for pol in encajados:
        for mm in PEN_MM:
            w = MM_A_PX(mm, dpi) * (ancho / ancho_ref)
            trazo = trazo_linea(pol, tinta, max(w, 1.0), ancho, lienzo.shape[0])
            lienzo = _over(lienzo, trazo)
    return lienzo


def ampliar_wash(wash: np.ndarray, factor: int = 2) -> np.ndarray:
    """Remuestrea el wash (BGRA premultiplicado) al doble con bilineal.

    El pigmento es baja frecuencia; la línea se redibuja nítida después.
    """
    alto, ancho = wash.shape[:2]
    img = Image.fromarray(wash, "RGBA")
    img = img.resize((ancho * factor, alto * factor), Image.BILINEAR)
    return np.ascontiguousarray(np.asarray(img))


def renderizar(
    polys: list[Polygon],
    paleta_nombre: str = "sanbernardo",
    seed: int = 1,
    ancho: int = 1200,
    alto: int = 1200,
    dpi: int = 300,
    capas: int = 45,
    op_min: float = 0.02,
    op_max: float = 0.05,
    niveles: int = 4,
    var_min: float = 0.3,
    var_max: float = 1.8,
    amp_base: float | None = None,
    escala_grano: int | None = None,
    borde: bool = True,
) -> np.ndarray:
    wash, encajados = render_wash(
        polys, paleta_nombre, seed, ancho, alto, capas, op_min, op_max,
        niveles, var_min, var_max, amp_base, escala_grano, borde,
    )
    return aplicar_lineas(wash, encajados, paleta_nombre, dpi)


def a_rgb(img_bgra: np.ndarray) -> np.ndarray:
    """Convierte BGRA premultiplicado a RGB no premultiplicado."""
    a = img_bgra[:, :, 3:4].astype(np.float32) / 255.0
    a = np.maximum(a, 1e-6)
    bgr = img_bgra[:, :, 0:3].astype(np.float32) / 255.0 / a
    rgb = np.clip(bgr[:, :, ::-1], 0, 1)
    return (rgb * 255 + 0.5).astype(np.uint8)


def guardar(
    img_bgra: np.ndarray, prefijo: str, quality: int = 95
) -> tuple[list[str], bool]:
    rgb = Image.fromarray(a_rgb(img_bgra), "RGB")
    escritos: list[str] = []
    rgb.save(prefijo + ".webp", format="WEBP", quality=quality, method=6, exact=True)
    escritos.append(prefijo + ".webp")
    avif_ok = features.check("avif")
    if avif_ok:
        try:
            rgb.save(prefijo + ".avif", format="AVIF", quality=quality, speed=6)
            escritos.append(prefijo + ".avif")
        except Exception as e:
            print(f"Nota: AVIF falló ({e}); se guardó solo WebP.")
            avif_ok = False
    else:
        print("Nota: este Pillow no soporta AVIF; se guardó solo WebP.")
    return escritos, bool(avif_ok)
