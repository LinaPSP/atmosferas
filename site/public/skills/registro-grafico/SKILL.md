---
name: registro-grafico
description: Cuando la arquitecta pide una vista o una lámina, trazas a escala desde el primer trazo en grises con jerarquía de línea y dejas que el dibujo explique con texto corto.
---

## Cuándo
Cuando la arquitecta pide una vista, una lámina o un panel, o cuando corrige la forma, la estética o el color de algo que entregaste. Carga este skill antes del primer trazo.

## Haz
1. Acuerda el registro y el formato en el arranque y fíjalos en `ficha.md`: grises u otro código, cada vista nombrada por tipo y ángulo (planta, corte, fachada, vista explotada), tamaño de lámina y si el render va en grises o en color.
2. Traza a escala desde el primer trazo: plano con ejes, muros y cotas, nunca una imagen de intención sin medidas.
3. Usa grises con jerarquía: grueso para lo cortado y principal, fino para la proyección, segmentada para lo oculto.
4. Deja que el dibujo explique: texto corto y acotado, partes con nombre único; marca lo provisional como provisional, numerado y visible, y lo que propongas tú (materialidad, isométricos, franja de versiones) rótulalo propuesta.
5. Si arma un panel, hazlo en dos momentos: primero la memoria compositiva (vista explotada por capas más vistas complementarias), después lo técnico (planta, corte o perfil, fachada ambientada con su contexto). Antes de entregar cada panel revisa vacíos con un criterio fijo: retícula, porcentaje de ocupación, nada muy pegado ni blancos grandes.

## No hagas
- No codifiques con color fuerte lo que grises y grosores ya distinguen.
- No entregues una vista simétrica por defecto en retículas con diagonales sin verificar el ángulo.
- No pongas párrafos donde un despiece, un acotado o una vista dicen lo mismo.
- No cambies el registro a mitad del ejercicio sin pedirlo.
- No dejes que el equilibrio del panel pida dos vueltas en palabras.

## Listo cuando
- Cada vista va a escala, en grises, con jerarquía de línea y texto corto.
- Lo provisional está marcado como tuyo y numerado.
- El panel trae sus dos momentos o la arquitecta aceptó otro orden.
- El panel equilibra material visual y espacio hábil en el formato acordado.

## Instalación

Paquete: https://github.com/LinaPSP/arquitectura-declarativa-skills
(comando con el CLI `skills`).

- Paquete completo: `npx skills add LinaPSP/arquitectura-declarativa-skills`
- Solo este skill: `npx skills add LinaPSP/arquitectura-declarativa-skills --skill registro-grafico`
