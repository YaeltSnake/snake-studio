# Proceso para crear un enemigo [PROPUESTA]

Es el camino seguido con la Troncal (CON-002) y el latiguillo (NIV-017). Cada paso se entrega para probar, Joshua responde y la ronda queda escrita en el ticket. No se pasa al siguiente sin su visto bueno.

## Pasos
1. **Idea.** Qué objeto real es y qué parte del cuerpo hace cada pieza (conector = cabeza, contactos = colmillos). Se describe antes de modelar.
2. **Papel en el juego.** Qué le exige al jugador y cómo se le gana jugando a lo loco y con estrategia.
3. **Modelo.** Cubitos generados en código. Se corrigen silueta, cabeza y tamaño hasta que Joshua elija una versión. Las versiones anteriores se conservan. Cada material (funda, goma, plástico duro, metal) lleva su propia luz, para que se note de qué está hecho.
4. **Cuartos de prueba.** Son dos y comparten el mismo código de movimiento. El **cuarto vacío** tiene un botón por forma, animación, estado e integración. La **sala en gris** muestra si es pequeño, lento o difícil de apuntar. Lo nuevo se prueba primero en el vacío.
5. **Movimientos y colisiones.** Piso, escaleras, trepar, bordes, otros enemigos y el jugador.
6. **Estados.** Salir, buscar, perseguir, avisar, atacar, fallar, recibir daño y morir. Cada ataque avisa antes y deja una oportunidad después.
7. **Tres formas.** Vóxel, plana y relieve. Van al final porque los dibujos salen del modelo ya animado. El dibujo se renueva al ritmo de la pantalla: a 12 por segundo se vio lento.
8. **Equilibrio.** Partidas simuladas con varios estilos y después la prueba de Joshua, que decide si es divertido.
9. **Cierre.** Sonido (Audio), revisión de realismo (Producción y QA) y `/aprobar`.

## En cada ronda
- Proponer antes de integrar algo nuevo. Una falla reportada se corrige directo.
- Buscar la causa y medirla en la versión anterior; corregir y repetir la misma medida.
- Mirar fotos de los momentos difíciles, además de los números.
- Entregar: ruta completa, qué cambió, qué probar, límites y una pregunta.

## Revisión de movimiento
Se mide con el jugador en cada altura de la sala.

| Qué se revisa | Meta |
|---|---|
| Brincos: una parte del cuerpo a más de 16 m/s [SUPUESTO] | 0 |
| Cuerpo metido en paredes, muebles o escalones | 0 % |
| Cuerpo dentro del jugador | 0 % |
| Cabezas encimadas | menos de 1 % |
| Cuerpos cruzados | menos de 6 % |
| Alcanza al jugador en cualquier altura | todos |
| Cuadros por segundo con el máximo de enemigos | 60 |

## Errores ya vividos
- **Teletransporte:** la altura se ajustaba de golpe al pisar un borde. La altura debe cambiar a velocidad limitada y el salto debe partir de donde se ve la cabeza.
- **Suelo invisible:** la lógica usaba una rampa y el dibujo escalones. El cuerpo debe seguir lo que se ve.
- **Enemigo escurridizo:** zigzagueaba al acercarse y el primer tiro lo lanzaba lejos. Mejor que se plante, avise y quede expuesto si falla.
- **Demasiado fácil al corregir:** cada mejora para el jugador obliga a repetir la prueba de dificultad.
- **Se amontonan:** todos seguían la misma ruta y caían de un disparo. Van en grupitos de hasta tres, que da gusto eliminar juntos, y cada grupito llega por otro lado; se prueba con un jugador plantado en cada esquina.
- **Se siente robótico:** faltaban pausas, dudas y reacción al daño, no más velocidad.
