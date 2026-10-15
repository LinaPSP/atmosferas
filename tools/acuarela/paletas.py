"""Paletas de pigmentos (tokens de BLUEPRINT §6.1, no voz de Lina)."""

PAPEL = "#fbf9f4"
TINTA = "#1d1c1a"

PALETAS = {
    "sanbernardo": {
        "papel": PAPEL,
        "pigmentos": {
            "ladrillo": "#b0603f",
            "eje-verde": "#6f8a5b",
            "cielo-bog": "#7f93a3",
        },
        "pigmento_base": "#b0603f",
        "tinta": TINTA,
    },
}


def obtener(nombre: str) -> dict:
    try:
        return PALETAS[nombre]
    except KeyError:
        raise KeyError(f"Paleta desconocida: {nombre!r}. Disponibles: {sorted(PALETAS)}")
