# NIV-017: jugabilidad del paso 9 [PROPUESTA]
2026-12-31. Medido con un programa que juega la demo solo. Dice qué se puede hacer y cuánto cuesta; no dice si divierte. Ese programa sabe siempre dónde están los guardias, así que una persona lo tendrá más difícil.

## Resultado por forma de jugar
| Forma | Pasa | Tiempo | Qué ocurre |
|---|---|---|---|
| Sigilo con prisa | 40 de 60 | 11 s cuando sale bien | Roba la tarjeta y va directo a la puerta. Casi siempre que gana, sale sin daño |
| Sigilo con paciencia | 3 de 27 | muere hacia los 50 s | Esperar deja que el dueño note el robo y despierten todos |
| A tiros, avanzando | 7 de 8 | 23 s | Baja la palanca en todas las que gana |
| A tiros, cubriéndose | 5 de 8 | 23 s | Las derrotas llegan en los primeros 8 s |

Los tiempos son aproximados. La primera tanda de sigilo con prisa dio 11 de 12; con más partidas bajó. Las cifras con 8 a 10 partidas pueden moverse igual. La meta del nivel era de 2 a 3 min en sigilo y de 30 a 45 s a lo loco.

## Lo que ya funciona
- **Huir.** Descubierto a entre 4 y 10 m de un guardia y sin disparar, mueres 3 de 24 veces; en el paso 8, 10 de 24. Suelen perderte a los 35 s.
- **Opciones.** Con un guardia mirándote, el 78 % de los puntos tiene dos o más escondites distintos cerca. Antes del cruce era el 39 %. Sin ninguno: 7 %, antes 10 %.
- **Rutas.** El sigilo usa dos caminos a la puerta: el pasillo de arriba y el cruce.

## Lo que falla
1. **El sigilo premia la prisa.** La tarjeta está a 2 s del inicio y la puerta a unos 9 s más.
2. **Un tercio del nivel sobra en sigilo.** Nadie necesita pasar por el lado izquierdo ni por la palanca. La cámara 3 vigila un lugar sin motivo para ir.
3. **Hay poco con qué jugar.** Se usan tarjeta, lector, palanca, linterna y nichos. Las cámaras solo se esquivan; las cosas tiradas, los cables y el cuarto de atrás son decorado.
4. **Te atrapan por perseguirte, no por encerrarte.** Los guardias despiertos no se cubren, no se reparten y no cortan salidas.

## Arreglos probados, sin aplicar a la demo
| Cambio | Paciente | Con prisa |
|---|---|---|
| Como está | 3 de 27 | 40 de 60 |
| Empezar en el extremo izquierdo | sin probar | 3 de 10 |
| Clonar: el dueño no nota nada | 10 de 10, 19 s | sin probar |
| Las dos cosas | 10 de 10, 24 s | 2 de 10 |
| Empezar lejos y que tarde 30 s en notarlo | 4 de 10 | sin probar |

Las dos cosas juntas premian planear. Quedan fáciles para el paciente, y ahí entran las cámaras que se vulneran y las rondas al azar.

## Orden sugerido
1. Empezar en el extremo izquierdo y clonar la tarjeta. Robarla sigue siendo la opción rápida y se nota, como ya decidió Joshua.
2. Vulnerar cámaras con sus límites.
3. Guardias que se cubren, rondan al azar en su zona y cortan salidas.
4. Refuerzos y poca vida con radio.
5. Objetos para tirar y cuarto de atrás, que le dan sentido al lado izquierdo.
