"""Tests de determinismo y CLI de la acuarela (FR5)."""

from pathlib import Path

import pytest

from acuarela.geometria import cargar_geojson
from acuarela.paletas import PALETAS
from acuarela.render import guardar, renderizar

GEO = Path(__file__).resolve().parents[1] / "acuarela" / "ejemplos" / "manzana-sintetica.geojson"


def _mini(polys, seed, **kw):
    k = dict(ancho=320, alto=320, capas=6, niveles=2, escala_grano=16)
    k.update(kw)
    return renderizar(polys, "sanbernardo", seed, **k)


def test_determinismo_bytes():
    polys = cargar_geojson(GEO)
    a = _mini(polys, 7)
    b = _mini(polys, 7)
    assert a.tobytes() == b.tobytes()


def test_semilla_distinta_cambia_salida():
    polys = cargar_geojson(GEO)
    a = _mini(polys, 1)
    b = _mini(polys, 2)
    assert a.tobytes() != b.tobytes()


def test_parametros_distintos_cambian_salida():
    polys = cargar_geojson(GEO)
    a = _mini(polys, 1, capas=6)
    b = _mini(polys, 1, capas=8)
    assert a.tobytes() != b.tobytes()


def test_paleta_sanbernardo():
    p = PALETAS["sanbernardo"]
    assert p["papel"] == "#fbf9f4"
    assert p["pigmentos"]["ladrillo"] == "#b0603f"
    assert p["pigmentos"]["eje-verde"] == "#6f8a5b"
    assert p["pigmentos"]["cielo-bog"] == "#7f93a3"


def test_cli_escribe_archivos(tmp_path, capsys):
    from acuarela.cli import main

    out = tmp_path / "muestra"
    rc = main(
        [
            "--geo", str(GEO),
            "--paleta", "sanbernardo",
            "--seed", "11",
            "--out", str(out),
            "--ancho", "320",
            "--alto", "320",
            "--capas", "4",
            "--niveles", "2",
        ]
    )
    assert rc == 0
    assert (tmp_path / "muestra.webp").exists()
    assert (tmp_path / "muestra@2x.webp").exists()
    assert (tmp_path / "muestra.params.json").exists()
    # El guardado WebP es determinista en el mismo entorno.
    import json

    params = json.loads((tmp_path / "muestra.params.json").read_text())
    assert params["seed"] == 11
    assert params["capas"] == 4


def test_webp_determinista(tmp_path):
    polys = cargar_geojson(GEO)
    img1 = _mini(polys, 5)
    img2 = _mini(polys, 5)
    f1 = tmp_path / "a.webp"
    f2 = tmp_path / "b.webp"
    guardar(img1, str(tmp_path / "a"))
    guardar(img2, str(tmp_path / "b"))
    assert f1.read_bytes() == f2.read_bytes()
