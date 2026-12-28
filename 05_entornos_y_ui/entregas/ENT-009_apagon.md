# Entrega ENT-009: El apagón y el pasillo, prototipo caminable
- Departamento: Entornos, personajes y UI
- Ticket: ENT-009 (relacionados: ART-001, NAR-047, JUE-031, NIV-016, TEC-009)
- Estado: en revisión

## Resumen
Prototipo web de la secuencia completa con 4 versiones del cuarto: actual (con luz y a oscuras), 2.5D de píxeles, código y binario. Nada es canon.

**Abrir:** doble clic en `ENT-009_apagon/abrir.bat`. Hojas de imágenes: `ENT-009_apagon/transiciones.png` y `ENT-009_apagon/cascada.png` (`recorrido.jpg` muestra el orden anterior).

| Tecla | Qué hace |
|---|---|
| WASD, ratón, Shift, E | Caminar, mirar, ir rápido, usar |
| E mirando la laptop, con luz | Secuencia: final del hackeo, mensaje de Owl y apagón |
| E frente a la ventana | Asomarse; A y D te mueven, E o S regresan |
| 1, 2 | Luces encendidas, apagón (L alterna) |
| 3 | Pasillo |
| 4, 5 | Cuarto de código, pasillo por segunda vez |
| 6, 7 | Cuarto retro con luz, pasillo por tercera vez |
| E mirando la laptop, en el retro | Empieza la cascada |
| 8, 9 | Cascada, cuarto binario |
| G, M, H | Reducir destellos, sonido, ocultar ayuda |

El rack (hoja: `ENT-009_apagon/rack.png`) sigue vivo en el apagón y su batería cuenta 3, 2, 1 y 0 minutos según la etapa.

## Contenido
### Recorrido (orden de Joshua, 2026-12-27)
**El pasillo nunca cambia:** en las tres pasadas es el mismo, con sus gráficos normales. Solo cambia su reloj.

1. **Con luz.** En la laptop, E termina el hackeo, aparece el mensaje de Owl y se va la luz. Misión: "busca por qué se fue la luz".
2. **Primer pasillo**, con luz, igual que los demás cuartos (se ve bajo sus puertas). El reloj marca 11:57 y ya tiene binario arriba. La salida da al propio cuarto.
3. **Código.** Al cerrarse la puerta, el cuarto se funde en 3 s hasta ser todo código, en espejo y a oscuras. La puerta abre: hay que salir otra vez. En el pasillo todo sigue normal; el reloj marca 11:58, más lleno.
4. **Retro con luz.** Al entrar de nuevo, el cuarto está al derecho, con un poco menos de resolución (un tercio) y la luz sube poco a poco. La batería del rack sigue contando: 1 min. Misión: "volvió la luz. Revisa la laptop".
5. **Pasillo, tercera vez.** Se puede salir, pero la salida está bloqueada. El reloj marca 11:59 y está lleno.
6. **Cascada.** Al usar otra vez la laptop (E), los 0 y 1 brotan de la pantalla y se comen el cuarto en tiempo real: 5.5 s, caminando y mirando a donde quieras.
7. **Binario.** El conmutador está junto al mural. Al subirlo, el nivel 1 se dibuja en píxeles [PROPUESTA].

### La cascada: cómo funciona
- Brota de la pantalla, corre por el escritorio, cae por la orilla, se riega en el piso, sube por muebles y muros y cierra el techo. El ojo del mural es lo último: la pupila cae al final.
- Es un solo frente con el filo encendido: arranca legible en el escritorio y acelera. Se quitaron los cuadritos que se adelantaban y parpadeaban.
- No es lluvia al azar: cada superficie se cambia por los bits de su propio nombre, en su lugar.
- La luz del cuarto baja mientras avanza. Nada te mueve la cámara ni te detiene.
- Con "reducir destellos" corre más lenta la letra y brilla menos.
- `js/apagon/etapas.js` (`llega`: en qué segundo toca cada punto) y `js/apagon/cascada.js` (el chorro).

### El reloj
- `js/apagon/reloj.js`, en su pared de siempre y de su tamaño (17 cm de radio). Lo que cambia en cada pasada es cuánto binario le ha escurrido. Si te detienes a mirarlo de cerca, la vista se cierra.
- Sus números escurren despacio. Leídos por columna dicen "TIME IS STRANGE HERE" [PROPUESTA], por la frase de Joshua "el tiempo es muy raro".

### Qué cambia en cada vuelta, además del aspecto
- **Código:** cuarto en espejo, silla girada hacia la puerta. Cada cosa está escrita con su propio programa; al mirarla aparece su ficha.
- **Retro:** el mismo cuarto con menos resolución. El 2.5D se guarda para el capítulo 1.
- **Binario:** todo verde, incluida la ciudad.
- **El mural se compone según la etapa** y su dibujo no se voltea en el espejo. Las pantallas y el número del cuarto tampoco.
- **Puertas del pasillo** (ronda 42): el cuarto es el 402. Con E, la 401 dice `401: Unauthorized`, la 403 `403: Forbidden` y la 404 `404: Not Found`. Si tocaste la 404, en la vuelta siguiente ya no existe.

### La ciudad de la ventana [PROPUESTA] (integrada 2026-12-26)
Nueva York antigua, 10 a 15 años adelante. Blanco frío = empresa; ámbar = gente.
- Avenida hacia la torre de Noctodes, peatones de 12 cuadros, autos 3D, `SERVICE PAUSED`, biblioteca pública tapiada y antenas caseras.
- **Enfoque automático:** al girar y al quedarte mirando algo clave, la vista se cierra sola. Le gustó a Joshua.
- **Anuncios que contestan** (3 s de mirada): hamburguesa `STILL HUNGRY?` y `Your noodles are cold.`; celular a las 3:17, `Power out?`, `We can help.`; cuando contestaron los dos, `THANK YOU.` y se apagan las ventanas.
- **Biblioteca** (3 s): la persona del paraguas voltea hacia ti.
- **Cuándo se usa** (ronda 41): solo al principio y en el cuarto retro. En código y binario no se puede asomar y la ciudad queda quieta.
- **En el retro, los mensajes siguen:** `YOU DIDN'T LOOK.` si no te asomaste, y luego el que te perdiste; si faltó uno, aparece pronto; `WELCOME BACK.` si viste todo.
- Se detiene si la ventana no está a la vista. Se pinta y se prueba con `herramientas/ciudad.mjs`.

### Indicios del conejo (fuera por ahora, Joshua 2026-12-26)
Apagados en el prototipo con `CONEJO = false` en `js/apagon/principal.js`. Así eran: Dos sombras cruzan la rendija de la puerta, una sombra con orejas dobla la esquina hacia la salida y algo pasa detrás de la puerta final. Nunca se ve el cuerpo. El piso de ajedrez es el guiño a Alicia.

### Medidas
- Cuerpo: radio 0.3 m, ojos a 1.6 m. Se puede subir a la cama.
- Pasillo en L [PROPUESTA]: 2.6 m de ancho, 2.7 m de alto, tramos de 12 m y 8.9 m.

### Pruebas (`node herramientas/recorrer.mjs recorrido | cascada | vistas | etapas | cuarto | suave | puerta | rack | real | medir | js archivo.js`)
- Recorrido completo caminando con choques reales, de la apertura al final.
- Mural medido de frente y comparado por bloques con el original: el dibujo se conserva en píxeles (0.997), código (0.979) y binario (0.994; 1 = idéntico).
- Puerta: abre desde 11 posiciones y se queda abierta; antes retrocedía y volvía a abrir en cada cuadro.
- Binario leído desde los píxeles: 156 524 caracteres, ninguno equivocado. Desde ocho vistas, el nombre completo se lee en 32 de 168 cosas; las demás son chicas, delgadas o curvas y se identifican con la ficha.
- Todo compuesto: en diez vistas por etapa, ningún píxel sin letra o número.
- Cascada: entre dos momentos cambia el 2.7 % de los píxeles de la ventana y el 1.0 % del resto.
- Cascada: desde un punto fijo el binario solo crece; ninguna subida y bajada de brillo mayor de 10 %, ni normal ni reducida.
- Destellos reducidos: el apagón baja parejo, sin ninguna subida de brillo. Normal: una subida.

Tiempo por cuadro a 1920 × 1080, en gráficos integrados Intel UHD:

| Parte | Mediana | p95 |
|---|---|---|
| Cuarto con luz | 25.8 ms | 46.9 ms |
| Cuarto a oscuras | 17.8 ms | 32.1 ms |
| Pasillo | 7.5 ms | 8.5 ms |
| Cuarto de píxeles | 9.5 ms | 23.9 ms |
| Pasillo de píxeles | 7.1 ms | 8.0 ms |
| Código | 23.0 ms | 38.2 ms |
| Binario | 28.1 ms | 49.6 ms |

Medido el 2026-12-27, ya con la ciudad, la recámara y las etapas de código y binario. La misma prueba salió al doble con la máquina ocupada. Dato anterior, del 2026-12-26, con otro programa usando la máquina (sirve para comparar, no como valor final): cuarto a oscuras 47.3 y 31.3 ms de mediana en dos corridas, contra 34.3 ms de la versión anterior en una. Alternando con y sin ciudad en la misma sesión: 14.4 a 15.3 ms contra 13.1 a 17.8 ms. Falta medir con la máquina libre.

**Con las transiciones (2026-12-27):** alternando con la versión anterior y sin corriente, código cuesta de 1 a 5 ms más por cuadro y binario de 5 a 8 más; con luz y a oscuras no cambia. La cascada (35 a 44 ms) no cuesta más que el binario. Varias corridas se descartaron por picos de la máquina. La tabla es anterior. Falta medir con corriente.

Incluye esperar a la GPU en cada cuadro. Jugando, la mediana entre cuadros es de unos 17 ms en los pasillos y 17 a 20 en píxeles; con luz varió de 18 a 50 ms, y código y binario de 38 a 54, en la misma laptop con batería y otros programas abiertos. Conectada a la corriente (2026-12-27, ya con el rack) dio 47.5 ms con luz, 56.1 en código y 44.3 en binario: no mejoró. Los picos coinciden con la lluvia del vidrio, que se vuelve a pintar 20 veces por segundo.

### Qué necesitaría el motor (para TEC-009)
1. **Dos estilos por una puerta abierta: aquí no hace falta.** El cuarto que se ve al abrir la salida tiene el mismo estilo que el pasillo; el cambio ocurre con la puerta ya cerrada. Basta con el estilo de toda la pantalla.
2. **El mural ya no es excepción:** baja a píxeles con todo lo demás, así que no hacen falta dos estilos a la vez. Solo hay que evitar que el espejo lo voltee.
3. **Puerta redirigible:** el destino cambia cuando la puerta está cerrada y fuera de vista (al doblar la esquina). El prototipo mueve el cuarto; en el motor sería cambiar el destino del portal.
4. **Sector en espejo:** dibujo, choques y sprites reflejados, con superficies que se puedan excluir (mural y número de la puerta).
5. **Cambio de época en un cuadro:** los cuartos cargados de antemano. Aquí, compilar luces nuevas a medio apagón causaba tirones de casi 2 s; se resolvió preparándolo todo al cargar.
6. **Luces por sector:** la luz del pasillo no debe atravesar el muro del cuarto.
7. **Código y binario:** un filtro de pantalla con tres datos por píxel: color, profundidad y normal con el número del objeto. Además, una textura con el texto de cada objeto. El color basta a media resolución.
8. **Sprites de 8 vistas** sacados de los modelos 3D: evita redibujar el cuarto a mano.
9. **Ciudad:** el cielo del motor es un solo color, así que los planos lejanos irían como letreros; sprites con varias vistas y cuadros; modelos repetidos con color propio; los reflejos pintados de los autos pasarían a material.
10. **Mirada:** saber qué tiene el jugador en el centro de la vista y cambiar el ángulo de la cámara poco a poco.
11. **Pantallita de la mirilla:** dibujar otra vista del nivel (el pasillo, con ojo de pez) sobre una superficie, unas 10 veces por segundo y solo si está a la vista. Si el motor no puede, queda una imagen fija.
12. **Reflejo de los monitores:** una sonda fija por cuarto, con corrección de caja, en dos versiones: con luz y a oscuras.
13. **Aparatos con batería:** luces que no dependen del grupo que se apaga, y una pantalla chica cuyo texto cambia.
14. **Cascada:** los dos estilos a la vez, elegidos por píxel según un tiempo de llegada, más unas 3000 letras sueltas.
15. **Puerta que gira en código:** las letras van pegadas a la hoja, no al cuarto.
16. **Dos estilos por la misma puerta:** el cuarto se compone primero y deja su profundidad; el pasillo normal se dibuja encima. Son sectores vecinos con estilo distinto.

## Supuestos [SUPUESTO]
- El espejo se alterna: código sale volteado y el retro regresa a su orientación. Que haya espejo ya lo confirmó Joshua.
- El pasillo tiene las gráficas del cuarto del que sales. Joshua pidió gráficas buenas en el pasillo; se aplicó a la primera salida.
- El jugador no conoce el pasillo antes del apagón.
- El pasillo tiene luz: el apagón es solo del cuarto.
- Los comandos del error son un ejemplo (`sudo less` y `!/bin/sh`, técnica conocida, y un corte de ssh). Producción y QA debe verificarlos.

## Propuestas [PROPUESTA]
- Diseño del pasillo, letrero del tablero en planta baja y puertas 31.
- Lugar del conmutador y cierre con el nivel 1.
- Textos de las misiones y secuencia de la laptop: es provisional y usa el texto de Owl vigente en canon, sin su figura.

## Riesgos y huecos detectados
- El cuarto realista es de las partes más pesadas, por los modelos detallados y las luces.
- Los sonidos son provisionales, hechos por código. 
- No se ha probado con jugadores: falta saber si se entiende la misión y si se nota el mural.

## Qué necesita aprobación
- Si el cierre con el nivel 1 se confirma.
- Si el código a oscuras gusta más que con luz.
