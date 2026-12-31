# NIV-017: pasillo y nave, plano v4 [PROPUESTA]
2026-12-31. Plano: `plano_v4.svg` / `plano_v4.png`. Se dibuja con `node dibuja_v4.js` y se mide con `node plano_v4.js`.
Todos los números son [SUPUESTO] hasta jugarlos. Duración buscada: unos 5 min en sigilo y 2 a lo loco.

## Decidido por Joshua (2026-12-31, sin pasar a canon)
- Primero el pasillo, como introducción: sorprende que los guardias trabajen dormidos. Después la nave.
- Se puede ir en sigilo o "a saco", frenético.
- Las cámaras se evaden o se vulneran. Hay que conseguir la tarjeta.
- En alerta la puerta se bloquea: te escondes y te escabulles hasta que se libere.
- A tiros la salida se bloquea y hay que bajar la palanca mientras llegan refuerzos.
- Guardia con poca vida: se esconde y pide ayuda por radio; callarlo a tiempo evita los refuerzos. Si te pierden, uno queda despierto rondando.
- Brutalidad completa en el guardia azul, siempre con la opción de volver al modo normal.
- La demo lleva solo pistola.
- Vulnerar una cámara: congelar su imagen o marcar guardias. Con tiempo de recarga; abusar levanta sospecha, mandan revisar y lo parchan.
- Prioridad: el escenario y su jugabilidad.

## Cómo se juega cada parte
| Lugar | En sigilo | A lo loco |
|---|---|---|
| Pasillo | Ver a G1 dormido, quitarle la tarjeta, pasar C1 | Tirarlo y tomar la tarjeta del suelo |
| Nave | Con C3 y C4 activas ningún camino está libre: esperas el barrido o vulneras una | Columnas, cajas y segundo nivel; los guardias se cubren y te rodean |
| Reja y lateral | Atajo de regreso; se abre desde la nave | Camino a la palanca y vuelta a la nave por otro lado |
| Codo de salida | La puerta no se ve hasta doblar | De ahí salen los 3 refuerzos |

## Guardias: 8 en total, como estaba acordado
- G1 a G3 en el pasillo, G4 y G5 en la nave, 3 refuerzos. Los 2 que entraban por el cuarto de atrás pasan a ser G4 y G5.
- Rondas: cada uno tiene su zona y elige al azar el siguiente punto, sin repetir los dos últimos. Nunca sale de su zona si no hay alarma.

## Cámaras vulneradas
| Uso | Efecto |
|---|---|
| Congelar la imagen | 12 s sin verte |
| Marcar guardias | 10 s viendo a los de esa cámara a través de los muros |
| Recarga | 20 s, compartida |
| 1.ª y 2.ª vez | Nada |
| 3.ª vez | Un guardia va a la caja de cámaras del lateral. Abre la reja al pasar |
| Si termina de revisar | Parchadas el resto del nivel |

Que Producción y QA confirme la técnica: repetir un tramo grabado de una cámara de red es un ataque conocido.

## Medido en el plano
- Todo el piso es alcanzable y sin tarjeta no se llega a la nave.
- Desde la puerta con tarjeta no se ve la salida.
- De la puerta a la salida: 24 m, 10 s agachado. Sin C4 ese camino queda fuera de cámara; sin C3 hay otro de 27 m.
- Del centro de la nave a la palanca: 32 m, 3.7 s corriendo. De la palanca a la salida: 41.5 m, 4.8 s.
- En la nave la cubierta más cercana está a 1 m en la mitad de los lugares y a 5 m en el peor. El escondite, a 3.9 y 7.5 m.
- Ningún punto de la nave ve más del 67 % de ella: no hay un lugar que lo domine todo.
Sin comprobar: si divierte, la dificultad y la duración. Eso solo sale jugándolo.

## Orden de trabajo
1. Nave, lateral y codo en gris dentro de la demo, con colisión, luz básica y rutas.
2. Guardias que se cubren, rondan al azar en su zona, te buscan y reaccionan a la poca vida.
3. Alarma, palanca, refuerzos y cámaras vulnerables. Aquí Joshua juega y decide si repite.
4. Brutalidad en el guardia azul, con opción de apagarla.
5. Detalle: materiales, cables, objetos y sonido.
