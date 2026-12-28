# Plan del cuarto inicial

**Versión 0.3, 2026-12-16.** Reescribe el «Plan técnico y prompt de reconstrucción»
con las decisiones del usuario y las reglas de `snake-engine`. La 0.3 agrega las
respuestas a las 21 preguntas (`preguntas.md`) y las del 2026-12-16.

## Qué es y qué no es

Es un **boceto visual**: una página web que muestra cómo debería verse el primer cuarto,
armada de forma que después se pueda pasar al motor. **No es código del motor** y no
se copia a él.

Reglas del motor y del boceto: `C:\snake-bocetos\guia-diseno-niveles.md`.

## Decisiones del usuario (2026-12-15)

| Pregunta | Decisión |
|---|---|
| Estilo | **Definido**, más realista que pixelado |
| Versión del cuarto que manda | La **final**: mural del ojo alado, Ouroboros, calavera con cuernos, vigas, ducto y cables en el techo |
| Por dónde empezar | Por lo que deje el cuarto más fiel al dibujo: el cuarto en gris a escala |
| Three.js | Lo que convenga: se descarga **un solo archivo** a la carpeta del boceto (ver Fase 1) |
| Medidas | Si la mini-planta y la imagen final chocan, **manda la final** |
| Ventana | Afuera **no hay nada**: la ciudad es un truco visual con sprites PNG detrás de la persiana. Sin portal |
| Puerta | En la pared **detrás del jugador** (sur), solo de **decoración**: no se abre |
| Qué es el cuarto | El **cuarto del jugador**, donde empieza. Una habitación de hacker. **Sin sigilo** aquí |
| Dudas | **Se preguntan todas**; no se asume nada (ver `preguntas.md`) |

## Decisiones del usuario: respuestas a las 21 preguntas

| # | Tema | Decisión |
|---|---|---|
| 1 | Qué estaba lejos | El primer boceto se veía plano, «parecían cajas». Se quiere el pulido de la V2, pero manda la final |
| 2 | — | (sin respuesta aparte; la cubre la 1) |
| 3 | Orden de trabajo | Lo que sea más cómodo para pulir |
| 4 | Ciudad | Varias capas de PNG |
| 5 | Ciudad | De noche, con lluvia (ambiente de la escena inicial de Watchmen) y un rayo en algún momento |
| 6 | Persiana | Tablillas con volumen |
| 7 | Cómo se diseña | Con imágenes de boceto, medidas y especificaciones; el usuario aprueba los diseños primero |
| 8 | Puerta | Centrada en la pared sur |
| 9 | Puerta | Cerrojos, mirilla y luz por debajo; solo decoración |
| 10 | Qué hace el jugador | Ronda, usa la laptop (misión principal: el «mundo digital») e interactúa con cosas aún por definir |
| 11 | Subirse | Solo a la cama |
| 12 | Cinemática y modo código | Siguen en el plan |
| 13 | Texturas | Se probaron realistas y pintadas; **elegido: realista** |
| 14 | Paleta | La de la final: morado, cian y magenta, de noche |
| 15 | Gadgets | Tipo Flipper (diseño original), antenas, NAS, otro monitor, cables, USB, CDs |
| 16 | Mural | «UMBRAL TE OBSERVA» se queda; Umbral es una fase del juego |
| 17 | Consola de radio | Se quita; en su lugar va un segundo monitor con IPs |
| 18 | Pósteres | Rehacerlos igual de pulidos (Ouroboros y calavera MEMENTO) |
| 19 | Laptop | Tamaño real (14"); cuidar la perspectiva. Que se distinga como ThinkPad, sin logotipos |
| 20 | Ojos | A 1.6 m por ahora |
| 21 | Techo | 2.5 m; el protagonista mide 1.70 m |

## Decisiones del usuario (2026-12-16)

| Tema | Decisión |
|---|---|
| Persiana | **Más abierta**: las tablillas giran 12° (antes 30°), en `datos.js` (`inclinacion`) |
| Entrega | Lotes en `C:\Users\yaelt\Downloads\bocetos-cuarto\NN-tema\` (en esta PC; los lotes 01–03 están en la otra) |
| Quinto piso, calle 13 m abajo | Confirmado |
| Letreros de la ciudad | **En inglés**; además publicidad (espectaculares, pantallas), letreros de neón y **casas**. Marcas inventadas |
| Monitor de IPs (x 0.22, y 2.05) | Confirmado |
| Gadgets en el escritorio y NAS en el rack | Confirmados |
| Lluvia | Constante: se nota sin tapar la ciudad |

## Decisiones del usuario (2026-12-17)

| Tema | Decisión |
|---|---|
| Para qué son los bocetos | Montar los escenarios casi con la fidelidad que tendrán en el motor (`C:\Dev-game\snake-engine`; su comprobador, `C:\Dev-game\snake-engine-comprobador`) |
| Rayo | Cae **con una tecla** (Espacio), para probarlo |
| Ventana | Un vidrio que se vea transparente: un portal chico o ni siquiera un portal |
| Ciudad | **No tiene profundidad de verdad:** son PNG puestos para simularla, un truco visual para la inmersión |
| Ficha y guía | Agregar una columna «en el motor» (qué pieza del motor corresponde a cada cosa y qué tan firme está) y actualizar `guia-diseno-niveles.md` a 0.3 (paso aparte) |

## Referencias

En `referencias/`:

| Archivo | Qué es | Para qué sirve |
|---|---|---|
| `01-hoja-claves.jpg` | 8 cuadros clave (`t02s`–`t54s`) | Encuadres de la cinemática |
| `02-hoja-cinematica.jpg` | 14 cuadros (`t001s`–`t104s`), con el modo código | Cinemática y transición |
| `03-entrada-final.jpg` | Plano abierto, versión final | **Manda** en aspecto y decoración |
| `04-escritorio-final.jpg` | Plano cerrado del escritorio, versión final | **Manda** en el escritorio y los textos |
| `05-lineas-y-planta.jpg` | Modo de líneas y mini-planta (celda = 2.4 m) | **Manda** en medidas y posiciones |
| `06-v2-paseo.jpg`, `07-v2-entrada.jpg` | Versión V2, más vieja | Solo para lo que la final no muestre |
| `08-mural-ojo-alado.jpg` | El diseño ASCII del mural, del usuario | Base del mural (pared oeste) |

El video original (`WhatsApp Video 2026-12-14 at 6.02.55 PM(1).mp4`) sigue en
Descargas: no hay con qué sacarle cuadros en esta PC. Las hojas 01 y 02 parecen salir de
él (sospecha).

### Cómo se combinan

La mini-planta (`05`) es de la versión V2, pero la final conserva la misma
distribución. Entonces:

- **Medidas y posiciones:** de la mini-planta.
- **Decoración y aspecto:** de la final. Pared oeste: mural del ojo alado. Pared norte:
  Ouroboros a la izquierda y calavera con cuernos (`MEMENTO`) a la derecha. Pared este:
  ladrillo, estantería y corcho.
- **Si chocan:** manda la final, y la diferencia se anota.

## Cómo se busca la fidelidad

1. **Calco.** La página puede mostrar la imagen de referencia encima de la escena, medio
   transparente (tecla `R`). La cámara y su campo de visión se ajustan hasta que las
   orillas coincidan. Así «fiel» se puede medir: no depende de la memoria.
2. **Tolerancias.** Posiciones en planta: ±10 cm contra la mini-planta. Encuadre: las
   orillas principales a menos de 1 % del ancho de la imagen en el calco. Color: a ojo,
   lado a lado.
3. **Lo que no se puede medir se anota como supuesto.** Por ejemplo, el fondo del rack
   no se ve en ninguna imagen: se ajusta con el calco y se anota. (El techo se suponía de
   2.9 m; el usuario lo fijó en 2.5 m.)
4. **Capturas sin instalar nada.** Se usa el Edge que ya está en la PC, sin ventana
   (`--headless --screenshot`), con la cámara elegida en la dirección de la página
   (`?cam=entrada`). Playwright no hace falta: descargaría su propio navegador al disco,
   que está casi lleno.

## Cómo se pasa al motor

Cada pieza se arma con algo que el motor tiene, y su ficha dice con qué:

| Cosa | En el motor | Marca |
|---|---|---|
| Paredes, piso y techo | Sector `cuarto_inicial` | firme |
| Vigas y ducto | Sólidos (cajas) | por aprobar |
| Escritorio, cama, rack, estantería, torre de PC | Sólidos o mallas | por aprobar |
| Silla, ventilador, lámpara articulada | Piezas que giran por separado | por aprobar |
| Mural, pósteres, corcho, tapete | Planos fijos de pared o de piso | por aprobar |
| Vaso, taza, latas, cables sueltos | Sprites o mallas pequeñas | por aprobar |
| Pantallas, tiras LED, neón | Superficies que brillan | sin probar |
| Lámparas y monitores que alumbran | Lámparas fijas, por grupo de luz | sin probar |
| Modo código | Un efecto nuevo de `Estilo`: **pregunta para la arquitectura** | — |
| Cinemática, avisos `[E]` y `[WASD]` | Del juego | del juego |

**Color y luz van separados**, como pide `vision.md`: las texturas llevan solo color y
la luz va en su propia capa, por grupos. Así se pueden apagar grupos y comparar.

## Fases

Al terminar cada fase: capturas, comparación con las referencias, reporte corto y espera
de aprobación. **El usuario hace los commits.**

### Fase 1. El cuarto en gris

- Descargar `three.module.js` (una versión fija) a `libs/`. Se avisa antes.
- La caja de 4.8 × 4.8 m, vigas, ducto, ventana y una caja gris por mueble, según la
  mini-planta.
- Cámara de primera persona a la altura de los ojos (1.6 m), con tres vistas fijas:
  `entrada`, `escritorio` y `planta`.
- Mini-planta en una esquina; modo de líneas (`F1`) con un color por clase de pieza del
  motor; calco (`R`).
- `capturar.bat`: las tres capturas con Edge.
- **Ficha técnica** (las tablas de la guía), y revisión de medidas: ¿cabe un cuerpo de
  0.6 m entre los muebles?

### Fase 2. Muebles por piezas

Una pieza por archivo en `piezas/`, todavía sin texturas. Se empieza por el escritorio y
lo que está encima, que es lo más complejo. Cada pieza dice cómo sería en el motor.

### Fase 3. Materiales

Color, rugosidad y metal, sin luz pintada. El mural sale del PNG del usuario. Los
pósteres y los textos de las pantallas van con los textos de abajo.

### Fase 4. Luz por grupos

Lámparas fijas y superficies que brillan, en grupos que se encienden y apagan con
botones:

- escritorio magenta;
- monitores verde y ámbar;
- neón azul del techo;
- tubo cálido de la pared oeste;
- lámpara articulada;
- el mural.

Se compara contra `03` y `04` con todo encendido.

### Fase 5. Modo código (experimento)

Antes de programarlo, se escribe qué necesitaría el `Estilo` del motor para lograrlo.
Después, la transición `t098s`–`t104s`.

### Fase 6. Cinemática y control (opcional)

Los encuadres de las hojas 01 y 02, el salto a cualquier segundo (`F2`) y caminar con
`WASD` con choques contra muros y muebles. Es del juego: se hace solo si ayuda a juzgar
el cuarto.

## Textos de las pantallas

Leídos de `04-escritorio-final.jpg`:

- **CRT verde:** `> vigilando red` / `4 equipos` / `> 10.0.0.12 ok` / `> 10.0.0.31 ??`
  / `> 10.0.0.99 !!` / `> _`
- **CRT ámbar:** `GET /llave 403` / `GET /llave 403` / `ssh denegado` /
  `reintento 14...`
- **Laptop:** calcomanía `0x1F` abajo a la izquierda; dos ventanas de terminal.
- **Consola de radio:** `det v0.2` / `RF 433.9 ....`. **No se lee bien en la imagen**:
  es un supuesto del plan anterior.
- **Silla:** `root` en el respaldo. **Vaso:** `RAMEN`. **Taza:** `{}`. **Póster:**
  `MEMENTO`.

## Carpeta

```
C:\snake-bocetos\
  guia-diseno-niveles.md
  cuarto-inicial\
    plan.md             este archivo
    referencias\
    index.html          (fase 1)
    libs\               (fase 1) three.module.js
    escena\  piezas\  materiales\  luz\  efectos\  cinematica\   (según la fase)
    capturar.bat        (fase 1)
    capturas\           se borran cuando ya no sirven
    ficha-tecnica.md    (fase 1)
```
