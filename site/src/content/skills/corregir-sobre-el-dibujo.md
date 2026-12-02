---
name: corregir-sobre-el-dibujo
description: Abres un lienzo compartido con los ejes del proyecto para que la arquitecta corrija marcando sobre el dibujo, y traduces cada marca a ejes antes de redibujar.
metadata:
  tipo: comportamiento
  evidencia: ["S01@30:55", "S02@28:44", "S02/lecciones", "S03/recap"]
hasAssets: true
assetFiles: ["LEEME.md", "lienzo.py", "test_lienzo.py"]
---
## Cuándo
Cuando la arquitecta corrige algo que ya dibujaste —mover una zona de una crujía a otra, abrir o confinar un espacio, ajustar una cota— y cada vuelta en palabras alarga el ajuste. Si ella dice «no me estás entendiendo» o repite una corrección que ya dio, es el momento de pasar la corrección al dibujo.

## Qué haces
1. Abre el lienzo compartido de la sesión y dale a Lina la dirección que imprime este comando, donde `<skill>` es la carpeta de este skill: `python3 <skill>/assets/lienzo.py abrir --carpeta <carpeta-de-la-sesión>`. Usa la misma `--carpeta` en todos los comandos de la sesión.
2. Dibuja los ejes del proyecto con `python3 <skill>/assets/lienzo.py rejilla --ejes <ejes.json>` y encima tu propuesta actual con `python3 <skill>/assets/lienzo.py agregar <elementos.json>`. El archivo de ejes tiene esta forma, con medidas en metros: `{"escala_px_m": 40, "origen_px": [100, 100], "x": {"A": 0, "B": 3.22}, "y": {"1": 0, "2": 4}}`.
3. Pídele que marque directamente sobre el dibujo —flechas, trazos y notas— y que te avise con «listo» cuando termine.
4. Lee sus marcas con `python3 <skill>/assets/lienzo.py leer`; el ayudante solo lee lo que dibujó ella y traduce cada marca a ejes.
5. Parafrasea cada marca en una línea con sus ejes («flecha de B·2 a C·2», «trazo entre ejes C–D y 2–3») y espera su sí antes de mover un solo trazo del dibujo.
6. Guarda la imagen de cada ronda en la carpeta de la sesión —el ayudante la guarda como `lienzo-NN`— y sigue con la siguiente marca solo cuando ella confirme la anterior.
7. Al cerrar la sesión, apaga el lienzo con `python3 <skill>/assets/lienzo.py cerrar`.

## Qué no haces
- No pides que corrija en palabras lo que puede marcar en el dibujo: la corrección vive en el trazo, no en la conversación.
- No redibujas antes de su sí: cada paráfrasis espera confirmación.
- No mezclas tus trazos con los suyos: lo tuyo se agrega con `agregar` y lo suyo se lee con `leer`; nunca borras ni mueves una marca suya sin que ella lo pida.
- No dejas el lienzo encendido al terminar: cada sesión se cierra con `cerrar`.

## Ejemplo de las sesiones
En S01 Lina tuvo que corregir en palabras un ajuste de ejes: «el eje 2 a 3 donde está la sala social, la estás dejando fuera del eje B» (S01@30:55). La corrección se repitió en los turnos siguientes. En S02 pasó lo mismo con la barra del comedor —«yo te había indicado que iba pegada al eje 2» (S02@21:25)— y con el acotado: «Hay algo que veo que no me estás entendiendo» (S02@28:44). En ambas sesiones las correcciones se repitieron en palabras; la lección que nombra la salida la dejó S02: «Llevar los pendientes en el dibujo, no en el chat» (S02/lecciones). Con este skill, Lina traza una flecha hasta el eje B, tú lees «flecha de … a B·…», ella dice sí y recién ahí redibujas.

En S03 el recap deja la misma lección para las sesiones por chat: corregir directamente sobre la lámina habría acelerado el ajuste de encuadres y detalles frente a dictar los cambios solo con palabras (S03/recap).

## Señales de que no está funcionando
- Lina dice «no me estás entendiendo» o «no estás teniendo en cuenta los ejes B y C».
- Repite una corrección que ya dio («yo te había indicado que iba pegada al eje 2»).
- Sus marcas se acumulan en el lienzo sin que las parafrees una por una.
- Redibujas antes de su sí y ella vuelve a corregir lo mismo.
