# NIV-017: jugabilidad de los dos escenarios y fusión en el pasillo del prólogo [PROPUESTA]
2026-12-31. Lámina: `lamina.png`. Se mide con `node mide.js v10|pasillo|fusion` y se dibuja con `node dibuja.js`.
Alcance pedido por Joshua: **solo el pasillo del prólogo**. El plano v4 (`../nivel_v4/`, segunda zona) queda apartado.
Medido en el plano y con partidas simuladas, sin jugarlo a mano. Números de juego [SUPUESTO].

## Comparación
| Qué | v10 | Pasillo actual | Fusión |
|---|---|---|---|
| Piso | 289 m² | 171 m² | 193 m² |
| Hay otro camino para rodearte | 77 % | 35 % | 71 % |
| El guardia tiene cubierta a menos de 5 m | 83 % | 78 % | 86 % |
| Y puede asomarse por arriba | 83 % | 59 % | 80 % |
| Distancia para perderlo de vista, mitad de los casos | 1.6 m | 2.0 m | 1.8 m |
| Del inicio a la palanca | no tiene | 27.5 m | 11.1 m |
| Escondites | 2 | 3 | 4 |

"Rodearte": 150 parejas al azar de guardia y jugador que se ven de 4 a 15 m; se tapa el camino directo y se busca otro razonable.

## Qué aporta cada uno
| | En sigilo | A tiros |
|---|---|---|
| v10 | Poco: se cruza en 4 s y no hay nada que resolver | Lo mejor: columnas, rodeos, guardias que se cubren y empujan |
| Pasillo | Lo mejor: tarjeta, cámaras, oscuridad, ruido | Flojo: un solo anillo, el guardia no se cubre y tú tampoco tienes a dónde ir |

## La fusión
La mitad derecha de la isla central, hoy maciza, se abre como un cruce de 10.6 x 9.4 m entre el pasillo y el desvío. No se agrega ninguna zona y todo lo ya hecho se queda en su lugar.
- El inicio sigue angosto: ahí se presenta al guardia dormido.
- El cruce es donde se pelea o se escabulle: 3 cubiertas nuevas, 2 bastidores que tapan la vista y un escondite.
- La palanca queda a 11 m, así que ir por ella en plena pelea sí es una opción.

## Cámaras: cada una cuida una decisión
| Cámara | Qué cuida | Cómo se resuelve |
|---|---|---|
| C1, puerta | La salida. No hay camino sin pisar su barrido | Esperar el barrido o vulnerarla; se alcanza sin que te vea, lo más cerca a 8.5 m del inicio |
| C2, esquina del cruce | El atajo a la palanca | Ir por el pasillo de arriba, que queda libre, o vulnerarla |
| C3, fondo del desvío | Entrar al desvío por la izquierda | Usar los bastidores para taparte |

Ninguna ve el lugar donde apareces. Se probaron las esquinas de los tres mapas: las que más cruzan las rutas son la de la puerta y la del cruce.
En la v10 irían en la salida, en el lateral y en la esquina de la sala.
Riesgo conocido (ronda 66): demasiadas cámaras castigan el sigilo. Por eso C3 es la primera que se quitaría.

Límites al vulnerar: congelar 12 s o marcar guardias 10 s, recarga de 20 s. A la tercera vez un guardia va a revisar los monitores del cuarto de atrás; si llega, quedan parchadas.

## Los mismos lugares, dos formas
| Momento | Sigilo | Tiros |
|---|---|---|
| Tarjeta | Robarla o clonarla por detrás; clonarla no deja rastro | Tirar a G1 y tomarla del piso |
| Cruce | Escondite, bastidores, oscuridad | Cubiertas, rodear y que te rodeen |
| Puerta | Pasar C1; si hay alerta, esconderse hasta que se libere | Los tiros la bloquean: bajar la palanca |
| Refuerzos | No llegan | 2 por el cuarto de atrás y 3 por la puerta |

Se puede terminar sin tocar a nadie (confirmado por Joshua).

## Guardias
- Ya los tiene la v10 y se pasan al azul: cubrirse, rodear, recargar, empujar, cabecear del sueño y que el traje tome el mando.
- Faltan en los dos: ronda al azar dentro de su zona, seguir buscando después de los 28 s, y con poca vida esconderse y pedir ayuda por radio.
- Brutalidad completa con opción de volver al modo normal.
