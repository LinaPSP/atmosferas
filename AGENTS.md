# Atmósferas: reglas para agentes

Lee `BLUEPRINT.md` completo antes de tocar archivos. Sus reglas de la sección 1 no se negocian. Las más importantes:

- No escribas la tesis de Lina ni nada en su voz. Donde haga falta, deja un hueco: `<!-- LINA: ... -->` en el código y un bloque "Por escribir" en la página.
- El sitio es un preview privado. Toda página lleva `noindex, nofollow`; `npm test` lo verifica y el CI falla si falta.
- No inventes datos: cifras, áreas, costos y fechas salen solo del material fuente.
- El material en `source/` es de solo lectura y no se versiona.
- Commit o push solo cuando la persona lo pida. Nunca `git --no-verify`.
