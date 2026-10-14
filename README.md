# Atmósferas

Portafolio-laboratorio de Lina Paola Solórzano Prieto, arquitecta. Hoy es un **preview privado**: no se indexa y no tiene dominio propio.

- `BLUEPRINT.md`: contexto, reglas y fases del proyecto. Léelo antes de tocar nada.
- `site/`: sitio Astro estático.
- `tools/`: scripts de procesamiento del material (Python, se corren a mano).
- `assets/`: salidas procesadas, listas para el sitio.
- `source/`: copias del material original. No se versionan, salvo `INVENTARIO.md`.

## Trabajar en local

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build && npm test   # build + verificación de noindex
```

## Publicar

Nada se publica al hacer merge. Para desplegar:

1. Sube la versión en `site/package.json` (`npm version patch --no-git-tag-version` dentro de `site/`) y llévala a `main` por PR.
2. En GitHub: *Actions → Deploy → Run workflow* sobre `main`.

El workflow comprueba que la versión es nueva, corre el CI, despliega en Cloudflare Pages, verifica que el preview siga sin indexarse y crea el tag.

Necesita dos secretos en el environment `production` del repo (que solo acepta `main`), `CLOUDFLARE_API_TOKEN` (permiso Pages: Edit) y `CLOUDFLARE_ACCOUNT_ID`, y opcionalmente la variable `PAGES_PROJECT` (por defecto `atmosferas`). Para mover el sitio a otra cuenta de Cloudflare basta con cambiar esos valores.
