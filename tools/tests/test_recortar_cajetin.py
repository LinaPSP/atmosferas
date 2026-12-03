"""Cubre el recorte del cajetín: cobertura total, geometría y determinismo.

La tabla del script es el contrato con la spec (las 25 láminas auditadas,
una entrada por archivo), así que se verifica contra el directorio real.
Las láminas limpias (`None`) no se reescriben: siguen byte a byte como el
material fuente, con las dimensiones registradas aquí.
"""

from recortar_cajetin import CAJA_MARCO, ORIGEN, RECORTES
from recortar_cajetin import exportar_webp, recortar
from PIL import Image

# Dimensiones del material fuente de las láminas limpias (el script no las toca).
LIMPIAS = {
    "01-panel-1-conceptualizacion-proyectual.webp": (1238, 2000),
    "02-panel-2-formulacion-metodologica.webp": (1231, 2000),
    "03-panel-3-modelo-urbano-ocupacion.webp": (1236, 2000),
    "04-panel-4-espacialidad.webp": (1197, 2000),
    "05-portada-linea-de-tiempo.webp": (2000, 1429),
    "09-planta-urbana-general-color.webp": (1100, 2000),
    "10-axonometria-conjunto.webp": (2000, 1531),
    "15-manzaneo-3d.webp": (1185, 2000),
    "23-analisis-bioclimatico.webp": (1501, 1042),
    "24-perfil-urbano-y-perspectivas.webp": (2000, 678),
}


def test_tabla_cubre_las_25_laminas():
    en_disco = sorted(p.name for p in ORIGEN.glob("*.webp"))
    en_tabla = sorted(archivo for archivo, _ in RECORTES)
    assert len(en_disco) == 25, f"se esperaban 25 láminas: {en_disco}"
    assert en_tabla == en_disco, "la tabla olvida o inventa láminas"


def test_recortadas_miden_su_caja_y_limpias_intactas():
    izquierda, arriba, derecha, abajo = CAJA_MARCO
    for archivo, caja in RECORTES:
        with Image.open(ORIGEN / archivo) as img:
            tamaño = img.size
        if caja is None:
            assert tamaño == LIMPIAS[archivo], (
                f"{archivo} limpia cambió de tamaño: {tamaño}"
            )
            continue
        assert tamaño == (derecha - izquierda, abajo - arriba), (
            f"{archivo} no coincide con su caja de recorte: {tamaño}"
        )


def test_recortar_aplica_la_caja(tmp_path):
    with Image.open(ORIGEN / RECORTES[7][0]) as img:
        copia = img.convert("RGB").copy()
    izquierda, arriba, derecha, abajo = CAJA_MARCO
    assert recortar(copia, CAJA_MARCO).size == (derecha - izquierda, abajo - arriba)
    intacta = recortar(copia, None)
    assert intacta.size == copia.size


def test_determinista_en_tmp_path(tmp_path):
    with Image.open(ORIGEN / RECORTES[7][0]) as img:
        copia = img.convert("RGB").copy()
    primero = exportar_webp(recortar(copia, CAJA_MARCO), tmp_path / "a.webp")
    segundo = exportar_webp(recortar(copia, CAJA_MARCO), tmp_path / "b.webp")
    assert primero == segundo
    assert (tmp_path / "a.webp").read_bytes() == (tmp_path / "b.webp").read_bytes()
