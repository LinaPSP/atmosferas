<p align="center">
  <img src=".github/header.svg" alt="Atmósferas" />
</p>

<p align="center">
  <a href="https://atmosferas.xyz">
    <img src="https://img.shields.io/badge/atmosferas.xyz-b0603f?style=flat-square&labelColor=1d1c1a" alt="Sitio en vivo" />
  </a>
  <img src="https://img.shields.io/badge/Astro-1d1c1a?style=flat-square&logo=astro&logoColor=ffffff&labelColor=1d1c1a" alt="Astro" />
  <img src="https://img.shields.io/badge/Cloudflare_Pages-1d1c1a?style=flat-square&logo=cloudflarepages&logoColor=ffffff&labelColor=1d1c1a" alt="Cloudflare Pages" />
</p>

Sitio público de Lina Paola Solórzano Prieto, arquitecta y topógrafa, en [atmosferas.xyz](https://atmosferas.xyz). Reúne su obra (revitalización urbana San Bernardo, Bogotá), el lab de arquitectura declarativa asistida por IA, las sesiones registradas, el manual de lenguaje y un paquete de skills para agentes.

- `BLUEPRINT.md`: contexto, reglas y fases del proyecto. Léelo antes de tocar nada.
- `site/`: sitio Astro estático.
- `tools/`: scripts de procesamiento del material (Python, se corren a mano).
- `assets/`: salidas procesadas, listas para el sitio.
- `source/`: copias del material original. No se versionan.

## Trabajar en local

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build && npm test   # build + verificación de que el sitio es indexable
```

## Publicar

Nada se publica al hacer merge. Para desplegar:

1. Sube la versión en `site/package.json` (`npm version patch --no-git-tag-version` dentro de `site/`) y llévala a `main` por PR.
2. En GitHub: *Actions → Deploy → Run workflow* sobre `main`.

El workflow comprueba que la versión sea nueva, corre el CI sobre `main`, despliega en Cloudflare Pages, verifica que el sitio responda y que `robots.txt` esté abierto, y crea el tag.

Necesita dos secretos en el environment `production` del repo, `CLOUDFLARE_API_TOKEN` (permiso Pages: Edit) y `CLOUDFLARE_ACCOUNT_ID`, y opcionalmente la variable `PAGES_PROJECT` (por defecto `atmosferas`). Para mover el sitio a otra cuenta de Cloudflare basta con cambiar esos valores.

## Licencia

- Código (fuente, scripts y configuración bajo `site/` y `tools/`): Apache 2.0. Ver [LICENSE](LICENSE).
- Skills (en `site/public/skills/`, `site/src/content/skills/` y `site/src/data/declarar/skills/`): MIT. Ver [LICENSE de los skills](site/public/skills/LICENSE).
- Contenido (láminas, dibujos, imágenes, textos y manual de lenguaje): CC BY-NC 4.0. Ver [LICENSE-CONTENIDO](LICENSE-CONTENIDO).

Las citas, las portadas de libros y demás material de terceros conservan los derechos de sus autores y no están cubiertos por estas licencias.

---

Un trabajo de **Lina Paola Solórzano Prieto**, arquitecta y topógrafa · [atmosferas.xyz](https://atmosferas.xyz) · [más trabajos](https://github.com/LinaPSP)
