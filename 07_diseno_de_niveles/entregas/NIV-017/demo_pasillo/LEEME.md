# NIV-017: demo del pasillo [PROPUESTA]
Se abre con doble clic. El último es **`pasillo_paso9.html`**; los anteriores se conservan para comparar.

| Archivo | Qué agregó |
|---|---|
| `pasillo_paso2.html` | Elementos (cubiertas, bastidores) |
| `pasillo_paso3.html`, `3b` | Materiales |
| `pasillo_paso4.html` | Luz |
| `pasillo_paso6.html` | Cuarto de guardias, cámaras y tablero |
| `pasillo_paso6b.html` | Tablero de luz nuevo |
| `pasillo_paso6c.html` | Cámaras: se oyen, se ven y pitan cada vez más rápido |
| `pasillo_paso7.html` | El primer guardia: ronda, tarjeta, zoom de presentación |
| `pasillo_paso8.html` | Los tres guardias reaccionan: ruido, linterna, despertar, disparos, derribo, tarjeta y puerta del nivel uno |
| `pasillo_paso9.html` | El cruce abierto en la isla, un nicho más y tercera cámara |
| `guardia8_visor.html` | Visor con un botón por movimiento, para revisar al guardia de cerca |

Los pasos 2 a 6 vienen del chat de Claude Desktop (Descargas). Desde el 6b se trabaja aquí.
Faltan los refuerzos, que uno revise el tablero en el apagón y las manos del jugador.

## El guardia del paso 7
- `pasillo_paso7.html` necesita junto a él `guardia.js` y `guardia_datos.js`.
- El modelo y su marcha salen del soldado 3D de `soldado2-inicio.zip` (`referencia/modelo3d/`). Para volver a sacarlos: `node exportar_guardia.js <ruta de visor.html> guardia_datos.js` (necesita internet).
- Es un soldado provisional: el proyecto del soldado nuevo pide que el movimiento venga de captura o animaciones ya hechas.
- [SUPUESTO] El texto "19 h 12 min sin descanso" y la ruta del guardia.

## Paso 8: reglas y ajustes [PROPUESTA]
Todos los números son [SUPUESTO]. Los del guardia están en `AJUSTE` (`guardia8.js`) y los del pasillo en `REGLA` (`juego8.js`).

| Qué haces | Qué pasa |
|---|---|
| Agachado | No te oye |
| Correr / caer de un brinco / caminar de pie | Te oye a 8 m / 6 m / 3 m |
| Primer ruido, segundo, tercero | Se sacude / se detiene y parpadea / despierta |
| Correr a menos de 4 m, caminar a menos de 1.75 m, tocarlo, linterna en la cara (0.9 s) o cámara que te nota | Despierta de una vez |
| Despertar | 0.75 s; 0.45 s si es por un disparo o si ya había despertado |
| Despierto y te ve | Te apunta y dispara ráfagas de 3, la primera a los 1.3 s de despertar. Cada bala quita 14 de tus 100. Avisa a los que estén a 12 m |
| Moverte de lado | Fallan cerca de 3 de cada 4 balas. Parado te dan todas |
| Esconderte | Te busca, le gana el sueño y vuelve a la ronda con el sueño más ligero |
| Quitarle la tarjeta dormido | 0.55 s, agachado, por detrás o de lado. La echa de menos unos 9 s después y va hacia la puerta |
| Usar la tarjeta | El lector tarda 3 s y pita. El dueño se entera aunque esté lejos |
| Derribarlo por la espalda | Le desconectas el traje y cae dormido. La tarjeta se toma del suelo |
| Disparar | Despierta a los tres y bloquea la puerta 22 s desde el último tiro. La palanca del tablero la libera |

- **Clic**: disparo. **E**: tarjeta, lector o palanca. **X**: derribar, o ejecutar si el traje se traba. **F**: linterna.
- **B** (uno o tres guardias) y **K** (apagarle el traje) son solo de prueba.
- Rondas: uno frente al nicho (lleva la tarjeta), otro junto a la puerta y otro por el desvío.

## Paso 9: el cruce [PROPUESTA]
- `pasillo_paso9.html` usa los mismos archivos `guardia8*.js` que el paso 8, más `juego9.js` en lugar de `juego8.js`.
- **N**: una, dos o tres cámaras. **7**: vista del cruce.
- Cómo se juega, medido: `../nivel_v5/jugabilidad.md`.

## Paso 8: archivos
- `pasillo_paso8.html` carga `guardia8_datos.js` (modelo), `guardia8_movs.js` (movimientos), `guardia8_cuerpo.js` (articulaciones), `guardia8_caida.js` (caídas), `guardia8_pinta.js` (dibujo), `guardia8.js` (comportamiento) y `juego8.js` (reglas del pasillo). Deben ir juntos.
- `guardia8_datos.js` sale de `exportar_guardia8.js`, con una copia de `soldado_v3` del 2026-12-30 a las 13:10. Esa carpeta no se tocó.
- El hombro y el codo derechos se corrigen al cargar, en `acomoda` (`guardia8_cuerpo.js`): el arma y las manos se quedan donde estaban.
- `guardia8_movs.js` sale de `convertir_movimientos.js` con la lista `movimientos.json`.
- `pruebas_guardia8.js` mide sin navegador: `node pruebas_guardia8.js` (pies que patinan, cuerpo que se hunde, ángulos de codo, rodilla, muñeca y cuello).

## Paso 8: de dónde salen los movimientos
- **Caídas y traje trabado**: física con las etapas de la v9, según de dónde viene el golpe. Ya no usan capturas. Los brazos cuelgan del hombro, con topes humanos, y chocan con el cuerpo.
- **CMU Motion Capture Database** (captura real): mirar alrededor (77_04) y carrera (35_17). Uso libre, también comercial; no se pueden revender los datos sueltos. Crédito que piden: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Conversión a BVH: github.com/una-dinosauria/cmu-mocap.
- **Universal Animation Library**, de Quaternius (CC0): caminar despierto.
- La marcha de dormido es la del soldado. Manos, mirada, temblor, golpes y pies fijos al piso se calculan en vivo.
- Producción y QA debe confirmar ambas licencias antes de publicar algo.

## Teclas nuevas del 6c
- **N**: una o dos cámaras.
- **J**: con o sin la línea del piso.
