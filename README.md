# Atmósferas

Portafolio-laboratorio de Lina Paola Solórzano Prieto, arquitecta. Es público e indexable; el dominio propio llega con el despliegue.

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
npm run build && npm test   # build + verificación de que el sitio es indexable
```

## Publicar

Nada se publica al hacer merge. Para desplegar:

1. Sube la versión en `site/package.json` (`npm version patch --no-git-tag-version` dentro de `site/`) y llévala a `main` por PR.
2. En GitHub: *Actions → Deploy → Run workflow* sobre `main`.

El workflow comprueba que la versión es nueva, corre el CI, despliega en Cloudflare Pages, verifica que el preview siga sin indexarse y crea el tag.

Necesita dos secretos en el environment `production` del repo (que solo acepta `main`), `CLOUDFLARE_API_TOKEN` (permiso Pages: Edit) y `CLOUDFLARE_ACCOUNT_ID`, y opcionalmente la variable `PAGES_PROJECT` (por defecto `atmosferas`). Para mover el sitio a otra cuenta de Cloudflare basta con cambiar esos valores.
