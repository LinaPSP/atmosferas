---
name: corregir-sobre-el-dibujo
description: Cuando la arquitecta corrige algo ya dibujado, abres un lienzo compartido con los ejes del proyecto para que marque sobre el dibujo, y traduces cada marca a ejes antes de redibujar.
metadata:
  tipo: comportamiento
  evidencia: ["S01@30:55", "S02@21:25", "S01@26:41", "S03@06:36", "S01@31:41", "S02/lecciones", "S03/recap", "S04@43:24", "S04/recap", "S05@26:52", "S05/p2@00:28", "S05/recap"]
hasAssets: true
assetFiles: ["LEEME.md", "lienzo.py", "test_lienzo.py"]
---
## Cuándo
Cuando Lina corrige algo que ya dibujaste y cada vuelta en palabras alarga el ajuste, o cuando repite una corrección o dice que no la entiendes.

## Haz
1. Abre el lienzo de la sesión con `python3 <skill>/assets/lienzo.py abrir --carpeta <carpeta-de-la-sesión>` y usa la misma `--carpeta` en todos los comandos de la sesión.
2. Dibuja los ejes con `python3 <skill>/assets/lienzo.py rejilla --ejes <ejes.json>` y tu propuesta con `python3 <skill>/assets/lienzo.py agregar <elementos.json>`, con medidas en metros.
3. Dile: «Marca sobre el dibujo con flechas, trazos y notas, y avísame con “listo” cuando termines».
4. Lee sus marcas con `python3 <skill>/assets/lienzo.py leer`; el ayudante solo lee lo que dibujó ella y traduce cada marca a ejes.
5. Si `leer` reporta una imagen pegada, abre el `lienzo-NN.png` de la ronda y describe lo que muestra antes de parafrasear las marcas.
6. Parafrasea cada marca en una línea con sus ejes («flecha de B·2 a C·2») y espera su sí antes de mover un solo trazo. Si lo dicho y lo dibujado no coinciden, dilo en una línea («dijiste oriente, dibujaste occidente») y espera su sí antes de tomar el dibujo como lo que manda. Lo que Lina marca fijo (el anillo de circulación, los límites) no se toca.
7. Guarda la imagen de cada ronda en la carpeta de la sesión como `lienzo-NN.png` y avanza marca por marca solo con su sí.
8. Si lo que corrige es la composición de un panel o lámina, pídele el pantallazo marcado: «Márcame en el pantallazo los blancos que sobran y lo que va muy pegado», y corrige todo de una vez.
9. Al cerrar la sesión, apaga el lienzo con `python3 <skill>/assets/lienzo.py cerrar`.

## No hagas
- No pidas en palabras lo que puede marcarse en el dibujo.
- No pidas dos veces en palabras un equilibrio que se marca en un pantallazo.
- No redibujes antes de su sí ni muevas una marca suya sin que ella lo pida.
- No tomes el dibujo como lo que manda sin su sí cuando contradice lo dicho.
- No dejes el lienzo encendido al terminar.

## Listo cuando
- Cada marca quedó parafraseada a ejes con su sí.
- Cada ronda tiene su `lienzo-NN.png`.
- La composición del panel se corrigió de una vez sobre lo marcado.
- El lienzo se cerró con `cerrar`.

## De dónde sale
«el eje 2 a 3 donde está la sala social, la estás dejando fuera del eje B» (S01@30:55). Esa corrección se repitió en palabras varios turnos; la salida la nombra S02/lecciones con S02@21:25 y S03/recap.
«no hay una proporción de la parte gráfica con relación al espacio hábil del panel… vamos en la versión 6 bastante interesante…» (S04@43:24). El equilibrio del panel se corrigió en palabras tres versiones seguidas; según la cuenta del propio modelo en S04/recap, un pantallazo con los vacíos marcados lo habría resuelto en una sola iteración (S04/recap).
«vamos a rayar este plano como se haría en la práctica arquitectónica» (S05@26:52). Tres rondas con una imagen por ronda fijaron zonificación, circulaciones fijas, límites y adiciones; lo dicho y lo dibujado no coincidían y el agente tomó el dibujo sin su sí, y lo marcado fijo no se tocó (S05/p2@00:28, S05/recap).
