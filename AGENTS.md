# Atmósferas: reglas para agentes

Lee `BLUEPRINT.md` completo antes de tocar archivos. Sus reglas de la sección 1 no se negocian. Las más importantes:

- No escribas la tesis de Lina ni nada en su voz. Donde haga falta, deja un hueco: `<!-- LINA: ... -->` en el código y un bloque "Por escribir" en la página.
- El sitio es público (BLUEPRINT §12.7, fase 4): ninguna página lleva `noindex`; `npm test` lo verifica y el CI falla si una página sale oculta.
- No inventes datos: cifras, áreas, costos y fechas salen solo del material fuente.
- El material en `source/` es de solo lectura y no se versiona.
- Commit o push solo cuando la persona lo pida. Nunca `git --no-verify`.
