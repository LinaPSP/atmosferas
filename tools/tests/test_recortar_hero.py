"""Cubre el recorte del hero: sin rótulo, ancho acotado y peso en cuota.

Sobre archivos reales: las cajas y las cuotas son el contrato con la
spec del carrusel, así que se verifican las salidas comprometidas.
"""

from recortar_hero import ANCHO_MAX, CUOTA_PRIMERA, CUOTA_TOTAL, DESTINO, LAMINAS, ORIGEN
from recortar_hero import exportar_webp
import numpy as np
from PIL import Image


def test_existen_las_siete_salidas():
    assert len(LAMINAS) == 7
    for _, salida, _ in LAMINAS:
        assert (DESTINO / salida).exists(), f"falta {salida}"


def test_primera_en_cuota_y_resto_en_total():
    pesos = [(DESTINO / salida).stat().st_size for _, salida, _ in LAMINAS]
    assert pesos[0] <= CUOTA_PRIMERA, f"la primera pesa {pesos[0]}"
    assert sum(pesos) <= CUOTA_TOTAL, f"el total pesa {sum(pesos)}"


def test_recorte_quita_rotulo_y_respeta_ancho():
    for fuente, salida, caja in LAMINAS:
        with Image.open(DESTINO / salida) as img:
            assert img.width <= ANCHO_MAX, f"{salida} supera el ancho máximo"
            if caja is None:
                continue
            izquierda, arriba, derecha, abajo = caja
            ancho_caja, alto_caja = derecha - izquierda, abajo - arriba
            if ancho_caja > ANCHO_MAX:
                alto_caja = round(alto_caja * ANCHO_MAX / ancho_caja)
                ancho_caja = ANCHO_MAX
            assert (img.width, img.height) == (ancho_caja, alto_caja), (
                f"{salida} no coincide con su caja de recorte"
            )
            with Image.open(ORIGEN / fuente) as original:
                assert img.height < original.height, f"{salida} conserva el alto con rótulo"
                # Verifica contra la fuente que el recorte termina por encima de la regla del rótulo
                # y que la salida no conserva una línea horizontal de borde/rótulo de lado a lado.
                arr_orig = np.array(original.convert("L"))
                reglas_inf = [
                    y for y in range(int(original.height * 0.8), original.height)
                    if (arr_orig[y, 30:-30] < 200).mean() > 0.8
                ]
                assert reglas_inf, f"{fuente} debería tener regla de rótulo/marco abajo"
                assert abajo <= min(reglas_inf), (
                    f"{salida}: abajo={abajo} no queda encima del rótulo (regla en {min(reglas_inf)})"
                )
            arr_dest = np.array(img.convert("L"))
            reglas_dest = [
                y for y in range(int(img.height * 0.8), img.height)
                if (arr_dest[y] < 200).mean() > 0.8
            ]
            assert not reglas_dest, f"{salida} conserva línea horizontal de rótulo abajo: {reglas_dest}"


def test_determinista_en_tmp_path(tmp_path):
    with Image.open(DESTINO / LAMINAS[0][1]) as img:
        copia = img.copy()
    primero = exportar_webp(copia, tmp_path / "a.webp")
    segundo = exportar_webp(copia, tmp_path / "b.webp")
    assert primero == segundo
    assert (tmp_path / "a.webp").read_bytes() == (tmp_path / "b.webp").read_bytes()
