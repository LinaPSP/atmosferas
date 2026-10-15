"""Exporta la API pública del paquete."""

from acuarela.geometria import cargar_geojson
from acuarela.paletas import PALETAS, obtener
from acuarela.render import renderizar

__all__ = ["renderizar", "cargar_geojson", "obtener", "PALETAS"]
