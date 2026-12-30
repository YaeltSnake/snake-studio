# NIV-017: objetivo del pasillo y cámaras [PROPUESTA]
2026-12-30. Base: `../demo_pasillo/pasillo_paso6.html`, que todavía no tiene guardias.
Función del nivel: enseñar al guardia dormido y el par sigilo / tiros, antes del nivel 1 del capítulo.

## Por qué las cámaras causan ruido (medido en la demo)
Mapa: `camaras_paso6.png`.
- No se ven desde donde apareces. La cámara 1 mide unos 10 px a 18 m y 18 px a 9 m (pantalla de 1280 x 720).
- Castigan el sigilo. En línea recta y sin esperar el barrido, por arriba te notan 9 de 36 veces agachado y 4 de 36 caminando. Pegado al muro sur: 15 contra 0. Agachado vas a 2.4 m/s y caminando a 5.4.
- Que te noten no tiene consecuencia: te sigue, suena y sale un aviso (leído en el código).
- Son una segunda amenaza nueva al mismo tiempo que el guardia.
- Cubren el 20.6 % del piso, junto a la puerta y al final del desvío.

## Decidido por Joshua (2026-12-30, sin pasar a canon)
- El guardia es un enemigo vivo con estados; él ya vigila. Se descarta "cámaras como ojos del guardia".
- Cámara clásica. Gusta el sonido que sube hasta que te nota.
- A lo loco: los 3 que están y llegan más, 8 en total.
- Se puede disparar antes de que termine la presentación.
- La tarjeta del guardia de la presentación se ve en su pantalón, sin énfasis, antes de que se voltee. A tiros también se le puede quitar a un caído.

## Cámara: oír, ver, ser notado (hecho en el paso 6c) [PROPUESTA]
| Distancia | Qué recibe el jugador |
|---|---|
| 16 m | Motor continuo, del lado correcto; sube de volumen y de tono, se apaga cuando la cámara se detiene |
| 12 m | Cabeza 1.5 veces más grande, piloto con más brillo y la orilla de su alcance marcada en el piso |
| 9 m | Pitidos que se aceleran hasta que te nota |

Tiempo para notarte: agachado 3 s (antes 2), caminando 0.8 (antes 1.3), corriendo 0.5 (antes 0.7) [SUPUESTO].
De 36 momentos del barrido, cruzando sin esperar (agachado / caminando): arriba 5 / 14, muro sur 0 / 17, muro norte 7 / 17, desvío 0 / 26. Corriendo, 36.
Al notarte: despierta a los guardias cercanos (hoy solo sale el aviso, faltan los guardias); los refuerzos salen solo con disparos.
Una o dos cámaras: se decide jugando con todo puesto (tecla N).

## La tarjeta [PROPUESTA]
- El abrigo llega a medio muslo (canon), así que va en el bolsillo lateral del muslo, bajo el faldón. Agachado queda casi a la altura de tus ojos.
- Tomarla: rápido, pero al llegar a la puerta nota que le falta y despierta.
- Clonarla: tarda más y no deja rastro.
- También: colarte detrás de él, derribarlo o quitársela a un caído.

## Refuerzos [PROPUESTA]
3 en rondín, 2 por el cuarto de guardias (se ven encender por la ventana) y 3 por la puerta del nivel uno, que al abrirse es la salida.
Riesgo: con 8 guardias, ir a lo loco probablemente pase de los 30 a 45 s pedidos.

## Faltan en la demo del paso 6
Plano: `plano.svg` / `plano.png`.
- Guardias y linternas (pasos 7 a 9, sin empezar).
- Placa floja que suena y objetos para tirar.
- Malla en el desvío.
- Cuadro de reconocimiento: el de la demo es un paisaje.
- Pantalla de horas, recibo tirado y aviso "Gracias. Continúe su ronda".
- Zumbido y ventiladores de ambiente.
- Atajo: ducto del nicho al desvío, que se abre desde el desvío (nuevo).

## Presentación del guardia (sin voz, como en la ronda 43)
1. Apareces agachado. Primero se oyen botas y respiración.
2. Cruza frente al nicho, de espaldas, a unos 2.4 m. Se ve la tarjeta.
3. Se voltea a unos 6 m. Acercamiento al visor: línea blanca, ojos cerrados. Aviso con sus horas de turno.
4. Regresa, pasa frente a ti sin verte y quedas libre.
Desde el nicho se le ve entre x 12 y 24 aproximadamente (calculado, sin probar con el modelo).

## Canon y verificación
- El canon dice que se puede pasar sin tocar a los guardias: clonar y colarte lo respetan.
- Clonar tarjetas y colarse (tailgating) son técnicas reales. Falta que Producción y QA fije herramienta y distancia.

## Fuentes
- Empezar en un escondite, oír antes de ver: https://www.gamedeveloper.com/design/the-anatomy-of-a-stealth-encounter
- Alarma y refuerzos según el estilo: https://primagames.com/eguides/far-cry-4-eguide/enemy-bases/outposts
- Clonado de tarjetas: https://www.blackhillsinfosec.com/rfid-proximity-cloning-attacks/
- Alcance corto de la antena del Proxmark3 (mensaje de foro): https://seclists.org/pauldotcom/2012/q2/156

## Tablero de luz (paso 6b)
`../demo_pasillo/pasillo_paso6b.html`. Captura: `tablero_6b.png`. Visto bueno de Joshua el 2026-12-30.
Seccionador con palanca lateral que gira, gabinete con tres filas de interruptores, dos voltímetros cuyas agujas caen al cortar, tubos, barra de tierra, tapa recargada en el muro y tapete aislante.
Los datos del rótulo (220/127 V, 400 A) son [SUPUESTO].
