# Ficha del cuarto del hacker (ENT-009)

Para retomar el trabajo sin el chat. Al 2026-12-27. Todo es [PROPUESTA]: nada está en canon ni en commit.
Historial: rondas 14 a 37 de `../../tickets/ENT-009.md`. Prototipo: `../ENT-009_apagon/` (informe en `../ENT-009_apagon.md`).

## Dónde vamos
- **Joshua descartó el banco** (ronda 24): muy saturado, obvio, y parecía el taller de alguien que repara cosas, no el cuarto de un hacker adolescente. Vuelve a ir primero el boceto.
- **Ronda 30: Joshua aprobó el boceto y la recámara ya está construida en el prototipo.** Tecla 1, luces encendidas; tecla 2, apagón. Boceto: `recamara.svg` (`node lamina3.mjs`, piezas en `modelos3.mjs`).
- Ronda 25: fuera los audífonos, la caja, la patineta y todo lo de la escuela; tono menos adolescente. La sudadera se queda, rediseñada. La cámara desarmada pasa a ser **el portero**: a la derecha de la puerta, lee el ojo de quien está afuera y enseña el pasillo en vivo (x -0.72, z 1.30 a 1.71).
- Ronda 26: el portero de pared se descartó por parecer comprado. Ahora es **la mirilla casera**: cámara con su placa, pegada con cinta sobre la mirilla, y pantallita con computadora de placa en un banquito a la izquierda.
- Ronda 27: vista desde adentro, la **perilla va a la derecha y la bisagra a la izquierda** (x 0.45). El prototipo ya está así en cuarto, pasillo y versión de píxeles. Cámara y banquito (x 0.92, y -2.12) van unidos por un cable que pasa junto a la bisagra; con la puerta a 98° la hoja llega a x 0.58 y no toca el banquito. Los aparatos ya no llevan etiquetas: se reconocen por su forma.
- Ronda 28: el escritorio lleva los cuatro monitores del prototipo (verde, ámbar encima, mapa de red y vertical de registros). **El rincón** noroeste, entre escritorio y cama: tres chips y una memoria derretidos, taladro y una SSD perforada, **todo directo en el piso** (ronda 29: sin microondas, charola ni tabla). Guiño a Mr. Robot por la situación, sin texto ni nombre. La torre, el bote y el rollo de cable pasaron bajo el escritorio.
- También en la ronda 28: la sudadera cuelga de un gancho de madera en un perchero (vista K) y las botas pasan a ser tenis de lona de bota, con parche liso, sin logo; izquierdo y derecho con horma propia (vista L).
- El prototipo empieza libre y con luz, sin cinemática. La tecla L también alterna la luz.
- En el prototipo sí están la ciudad por la ventana, los anuncios que contestan y el enfoque automático.

- **Rondas 33 a 35: etapas de código y binario construidas y corregidas con Joshua.** Todo se compone según su etapa, también el mural, la portada y las pantallas. Cómic con volumen, cable de la mirilla entero y sin tablero de corcho.
- **Ronda 37: rack construido en las cinco etapas**, con dos enfoques, servidor que se cae con el apagón, batería que cuenta 3, 2, 1, 0 y pitido sutil. Boceto aprobado: `rack.jpg` (`lamina5.mjs` ya no corre: buscaba el rack anterior).
- **Ronda 38: transiciones y reloj del pasillo construidos.** Orden vigente: luz, apagón, código (espejo, a oscuras), retro con luz, cascada desde la laptop, binario.
- **Sigue: del binario al nivel 1 (viaje por el cable) y lo que falta del escritorio.** Propuesta del viaje en `../../../02_direccion_de_arte/entregas/ART-001_transiciones.md`. Para una sesión nueva: `prompt_nueva_sesion.md`.
- Ronda 32: el boceto, `etapas.png` (`node lamina4.mjs carpeta_temporal`; escenas en `escenas4.mjs`, librero en `librero4.mjs`, código y binario en `etapas.html`). Trae monitores en arco, librero con libros definidos, lluvia, etapa de código y binario detallado.

## Decidido por Joshua
- La luz baja de la ronda 31 y la puerta como abre hoy.
- Estética de Mr. Robot con algo de Watch Dogs 2: el cuarto de alguien que sabe mantenerse anónimo.
- Aparatos hechos con ESP32, Raspberry Pi y Arduino; el de cuatro antenas con ESP32, uno de bolsillo tipo Flipper Zero y USB tipo Rubber Ducky. Sin logos ni marcas.
- Almacenamiento roto en el piso. Libros de ingeniería social y de psicología.
- La frase latina va en un libro, no rayada en la pared.
- Enfoque automático en la pantallita de la mirilla y la SSD perforada, el rack y su batería.
- Sin pósteres ni neón (aprobado con la parte 1).
- Portada en el librero, con filtro de cómic y menos resolución, sin perder detalles.
- Homenajes: a Watchmen, la portada del perro vigilante; a The Dark Knight Returns, solo un lomo con un trueno y el título "The last thunder returns".
- Portada: dálmata de orejas largas, antifaz, gabardina, corbata floja, prende un cigarro; ciudad y reloj detrás; pin amarillo solo con la huella; trazo humano, de cómic clásico de Vertigo.
- Reloj del pasillo: avanza en cada pasada y se llena de binario verde, no rojo. 11:57 (pantallita del banco), 11:58 (pasillo, primera vuelta), 11:59 (pasillo de píxeles), 12:00 (cuarto binario). Simboliza el paso a lo digital.

## Descartado
El banco de electrónica y el tablero con herramienta colgada; juntar todos los aparatos en una mesa; la cinemática que no deja moverse; el brillo del cómic.
Los tres pósteres (ouroboros, MEMENTO y el del rayo), la portada de caricatura, la placa del collar, el dóberman, el sabueso, el binario del pin y el conejo (por el momento).

## Orden para construir
Una parte por vez, con capturas y ms por cuadro en cada una. [PROPUESTA], cambia con el boceto nuevo.
1. ~~Recámara~~: construida en la ronda 30, con el librero y el cómic medio tapado.
2. **Escritorio:** lo que falta del boceto (sobres, bocina sin micrófono, comandos reales en las pantallas).
3. ~~Rack~~: construido en la ronda 37.
4. ~~Reloj del pasillo~~: construido en la ronda 38.

## Preguntas abiertas
- La trituradora y el disco roto del piso salen: el rincón ya cuenta lo mismo. Confirmar.
- La edad del personaje no está en canon. Joshua pidió no dar un tono muy adolescente.
- El lector de ojos salió del boceto con el portero de pared: ¿vuelve en otra forma?
- ¿El reloj marca 11:57 aunque las pantallas digan 03:17? Recomendado: mantener el choque.
- ¿Cómo se llama la ciudad?
- `canon/estetica.md` dice "sonriente" para Noctodes y Joshua pidió que no tuviera logo de sonrisa: lo decide él.

## Medidas
En metros: x al este, y al norte, z hacia arriba; centro del cuarto en (0, 0); paredes en ±2.4. La puerta va al centro de la pared sur.

| Elemento | Lugar | Tamaño y notas |
|---|---|---|
| Banco | x 1.66, y -2.09 | 1.4 × 0.6, cubierta a z 0.851; quedan 0.5 m libres hasta la puerta |
| Tablero de herramienta | x 1.66, y -2.39, z 1.17 | sobre la pared sur |
| Cámara desarmada | x 1.63, y -2.07 | sobre el banco |
| Cuatro antenas | x 2.2, y -2.02 en el banco; otro en x 0.24, y 1.8 | inclinado 38° y 34° |
| Mirilla con ESP32 | x 0, y -2.37, z 1.55 | su cable va al banco |
| Rack | x 1.62, y 1.59, giro 8° | 0.70 × 0.60 × 1.22 |
| Escritorio | x -0.115, y 1.98 en la lámina; y 1.82 en el prototipo | cubierta a z 0.75; en la lámina se dibujó más atrás |
| Librero | x 2.18, y 0.165 en la lámina; x 2.135 en el prototipo | 2.05 de largo, 2 de alto |
| Almacenamiento roto | x 0.72, y -1.48 | en el piso |
| Trituradora y mochila | x 0.72, y -2.24; x -0.72, y -2.22 | a los lados de la puerta |

Las medidas de la tabla que hablan del banco son de la propuesta descartada. Las vigentes están en `../ENT-009_apagon/escena/datos.js`.

## Qué hay en cada zona
- **Banco:** cámara desarmada (pinza en la memoria, tres cables a la consola, luz roja que prende sin corriente), detector wifi (ESP32), imagen del pasillo que manda la mirilla, radio LoRa, tinta electrónica (Raspberry Pi Zero), lector de tarjetas (Arduino), USB que se hace pasar por teclado, cuatro antenas, el de bolsillo, el patito, cautín, lupa y cajonera.
- **Escritorio:** dos monitores de tubo (`tcpdump`, `arp-scan`), dos planos (`journalctl` y la lista de red con el equipo desconocido 10.0.0.99), portátil, lámpara, tres sobres con nombres distintos, teléfonos sin pila, bocina sin micrófono, libreta tachada y vaso de fideos.
- **Rack:** Raspberry Pi apiladas, panel etiquetado, discos, batería en uso durante el apagón y ventilador encima.
- **Piso:** disco taladrado, memoria partida y martillo.
- **Librero:** técnica y Alicia arriba, con el lomo del trueno; ingeniería social y psicología abajo, con la portada de frente.

Durante el apagón solo sigue vivo lo que tiene pila o batería, y la luz roja de la cámara.

## La recámara: cómo quedó (ronda 30)
- `escena/recamara.js`: los modelos del boceto (reemplaza a `aparatos.js`). `escena/pincel.js`: los convierte en mallas; ahora admite telas con sombreado suave, contornos con entrantes e imágenes.
- `escena/datos.js`: lugares y choques. `giro` = giro del boceto + 180.
- `js/apagon/vigia.js`: la pantallita enseña el pasillo de verdad, con ojo de pez de 132°, 10 veces por segundo y solo si está a la vista. La cámara va pegada a la hoja: con la puerta abierta, la imagen gira.
- La foto de la pantallita usa la misma salida de color que la pantalla principal; si no, los materiales del cuarto se compilan dos veces.
- Luces (ronda 31): bajas y con fuente visible. Buró con sombra, escritorio, monitores, ciudad y rendija; de relleno, solo un rebote cálido del buró. No volver a poner una luz general: a Joshua le pareció demasiado iluminado. La pantallita tiene batería: su brillo sigue en el apagón. A oscuras se conserva el ambiente azul.
- La puerta se abre hacia el lado contrario de donde estás, para no atorarte: desde adentro va al pasillo; desde afuera, al cuarto.
- Enfoque: `CLAVES` en `js/apagon/principal.js`.
- Portada: `node herramientas/portada.mjs` genera `texturas/portada_perro.png` desde `portada_joshua_v2.webp`.
- Prueba: `node herramientas/recorrer.mjs cuarto`.

## Código y binario: cómo quedó (ronda 33)
- `js/apagon/etapas.js`: dibuja las dos etapas en tres pasos: color del cuarto a media resolución, forma (hacia dónde mira cada píxel y de qué cosa es) y letras. La letra va pegada a la superficie y casi no cambia de tamaño en pantalla.
- `js/apagon/nombres.js`: nombre en inglés, tipo, descripción y programa de cada cosa. **Un objeto nuevo necesita su renglón aquí**; si falta, la carga se detiene y dice cuál.
- `js/apagon/interfaz.js`: pestaña, ficha y barra de estado. Solo en código.
- `escena/librero.js`: libros y aparatos. `k.pieza('book', { titulo }, ...)` hace que el libro diga su título en código.
- `js/reflejo.js`: reflejo de los monitores. La foto del cuarto se toma al cargar, después del primer dibujo; antes, la cara de la puerta sale negra. La intensidad es `g`.
- Cable de la mirilla: `armarCable` en `js/apagon/cuartos.js` lo rehace al girar la hoja. En `recamara.js` solo queda el tramo pegado a la puerta.
- Prueba: `node herramientas/recorrer.mjs etapas`. Revisa también que ningún píxel quede sin componer.

## El rack: cómo quedó (ronda 37)
- `escena/rack.js`: modelo por partes, `FOCOS` (lo que se prende y se apaga) y `pintarBateria` (su pantalla).
- `js/apagon/principal.js`: `MINUTOS` por etapa, `CADA` cuánto pita y `bateria(dt)`. El servidor sano aguanta 6 s (`E.corte`).
- `pantalla_bateria` es una cosa aparte en `datos.js`; el NAS ya no: va dentro del rack.
- La luz ámbar solo existe sin corriente. Router y pantalla no se apagan con `c.energia`.
- Prueba: `node herramientas/recorrer.mjs rack`.

## Las transiciones: cómo quedaron (rondas 38 a 40)
- **Retro** (ronda 40): el mismo cuarto a un tercio de la resolución; sustituye al 2.5D, que va en el capítulo 1. Un objeto nuevo ya no se hornea en píxeles.
- **Fundido** al entrar: `MEZCLA` en `principal.js` y `mez` en `etapas.js`.
- **El pasillo nunca cambia** (ronda 39): es uno solo para las tres pasadas y no pasa por `etapas.js`. El cuarto se compone primero, deja su profundidad en la pantalla y el pasillo se dibuja encima (`encimaPasillo` en `principal.js`).
- `js/apagon/etapas.js` escribe dos marcos: cuarto y hoja de la puerta. Las letras van pegadas a su marco, por eso el cuarto puede ir en espejo y la puerta girar.
- **Un objeto nuevo del pasillo** solo se agrega en `pasillo.js`; no necesita nombre. Del cuarto caben 253 cosas.
- Cascada: empieza con E en la laptop. `llega()` en `etapas.js` da el segundo en que el binario toca cada punto; `cascada.js` es el chorro; `DURA`, cuánto dura (5.5 s). Nada mueve la cámara.
- En código la luz sigue apagada: `LUZ_CODIGO` en `principal.js` (1 = como antes, con luz).
- Prueba: `node herramientas/recorrer.mjs cascada`.

## Qué se toca en el prototipo
Para las partes que faltan.
- `escena/datos.js`: `escritorio`.
- `escena/construir.js`: colores y brillos de esos nombres.
- `js/apagon/reloj.js`: el reloj. Cuánto se llena en cada pasada: `LLENO` en `js/apagon/principal.js`.

## Archivos de esta carpeta
- `cuarto_hacker.svg`: primera lámina, con los inventos y la planta (`node lamina.mjs`). Aún muestra la idea anterior.
- `cuarto_anonimo.svg`: segunda lámina, con el banco descartado. Sale junto con `portadas.svg` (`node lamina2.mjs`).
- `modelos.mjs`, `modelos2.mjs`, `trazo.mjs`: piezas y dibujado en 3D a SVG.
- `portada_joshua_v2.webp`: segunda imagen de Joshua, **la vigente**; su copia `.jpg` ya está en el librero de la lámina. `portada_joshua_v1.jpeg` es la anterior. `prompt_portada.md`: estilo y retoques.
- `portada_perro.svg` y `lomo_trueno.svg`: versiones hechas con código (`node tinta.mjs`). `_v1` es el dóberman y `_v2` el sabueso.
- El librero lee `portada_joshua_v2.jpg` y `lomo_trueno.jpg`. Para cambiar la portada se reemplaza el JPG (880 × 1276) y se corre `node lamina2.mjs`. Los PNG son capturas del SVG hechas con Edge.

## Correcciones a la portada de Joshua
La v2 resolvió la mano y las gotas. Quedan retoques opcionales:
1. El reloj marca cerca de las 11:53, sin manecilla de las horas, y la manecilla aún toca la cabeza: llevarla entre el XI y el XII (11:57) y agregar la otra.
2. La cinta del antifaz no se conecta con la tela: que salga del borde y pase bajo la oreja.
3. Quitar el punto negro suelto de la carátula, a la derecha de la oreja.

## Pendientes
- Medir los ms por cuadro con la máquina libre: el dato con la ciudad salió con ruido.
- Producción y QA verifica comandos, aparatos y conexiones.
- Avisar a Producción del cigarro, por la clasificación por edades.
- `capturas/` del prototipo y de la ciudad pesan unos 200 MB y no están en `.gitignore`: decidirlo antes del commit.

## Reglas
- Proponer primero e implementar tras el visto bueno, una propuesta a la vez.
- No modificar la demo original ni escribir en `canon/`. No hacer commit ni push sin mostrar antes el mensaje.
- El mural del ojo se compone según la etapa, como todo lo demás (ronda 34; antes no cambiaba). Se conserva su dibujo: es la pista. Sin lluvia de glifos: los números del reloj escurren despacio desde arriba.
- Inspiración, no copia: sin logos, personajes ni portadas de otras obras.
- Blanco frío para las empresas, ámbar para las personas.
- El cierre con el conmutador que enciende el nivel 1 sigue sin confirmar.
