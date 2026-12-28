# Entrega ART-001: Del cuarto pulido al mundo digital
- Departamento: Dirección de arte
- Ticket: ART-001 (relacionados: NAR-024, ENT-005, TEC-001, TEC-003, NIV-002)
- Estado: borrador

## Resumen
Análisis de la demo del cuarto y 5 propuestas para pasar del cuarto pulido al nivel 1 retro. Nada es canon.

## Contenido
### Qué hay en la demo (`08_tecnologia/entregas/demo_cuarto_inicial/cuarto-inicial/`)
- Cuarto de 4.8 x 4.8 x 2.5 m en Three.js. Datos en `escena/datos.js`, armado en `escena/construir.js`, luces en `js/luces.js`.
- Tres estilos que ya se cambian en vivo con T: realista, pintado y gris (sin materiales).
- Cada objeto lleva su nombre en `userData.nombre`: se puede convertir uno por uno.
- El mural del ojo ya está hecho de caracteres ASCII.
- La puerta sur no se abre ni lleva a ningún lado.
- La fase 5 de `plan.md`, "modo código", está prevista y sin hacer. Referencia: cuadros t098s a t104s de `02-hoja-cinematica.jpg`.

### Qué falta
- Cámara libre: no hay caminar con choques.
- Los pósteres y el corcho son planos de color.
- La carpeta `referencias/` no está en el repo; está en `C:\snake-bocetos\cuarto-inicial\referencias`. Sin ella no carga el mural.
- La cinemática ENT-002 termina en la estática; el mensaje de Owl va entre ella y esta transición.

### Motor
- La visión del motor pide lo mismo: cuarto realista, primeros niveles retro y regreso a lo realista.
- El estilo cambia durante la partida y dos estilos se pueden mezclar [por aprobar], pero es de toda la pantalla. Una ola que avanza por el cuarto necesita un efecto por zona: pregunta para la arquitectura.
- Cada material elige textura pixelada o suave, y hay portales especiales y puertas redirigibles [por aprobar].

## Propuestas [PROPUESTA]
1. **La ola.** Sale de la laptop y avanza por distancia: escritorio, piso, muros, techo. Cada superficie cambia su color por caracteres que siguen su forma.
2. **El cuarto se descompila.** Pierde capas en orden: luz, materiales, volumen. Usa los estilos que ya existen (realista, pintado, gris), luego binario, y se rearma en píxeles.
3. **La puerta que nunca abrió.** En el cuarto binario el jugador recupera el control y ahora la puerta sur abre. Detrás hay el mismo cuarto, más antiguo, y otro aún más. Caminar es retroceder en la historia de las gráficas hasta el nivel 1.
4. **El ojo se abre.** El mural es lo único que no cambia, porque siempre fue código. La pupila se vuelve el paso al nivel 1.
5. **Lo que tocas se rompe.** El jugador intenta detenerlo: desconecta cables, apaga el rack. Cada objeto que toca se vuelve código y baja la resolución.

Recomendación: 1 + 2 para transformar el cuarto y 3 para viajar. El mural de la 4 queda como pista: no cambia.

Sello propio: los ceros y unos no son al azar; al decodificarlos (ASCII) dan el nombre del objeto que forman.

## Versión 2: el apagón y el pasillo (dirección elegida por Joshua, 2026-12-26)
Sustituye a la recomendación anterior. El binario pasa de ser lo primero a ser lo último.

Lo que pidió Joshua: termina el hackeo, sale el error, cinemática, mensaje de Owl, se apaga la pantalla y se va la luz solo en el cuarto. La ciudad sigue bien. Una referencia al conejo guía. La misión es encender el conmutador. El pasillo devuelve al mismo cuarto, cada vez más antiguo, hasta el binario.

### Vueltas [PROPUESTA]
| Vuelta | Aspecto | Qué cambia además |
|---|---|---|
| 0 | Cuarto actual, a oscuras | La puerta abre por primera vez; el conejo cruza al fondo |
| 1 | 3D antiguo: pocos polígonos, texturas borrosas | La silla está girada hacia la puerta |
| 2 | 2.5D de píxeles, objetos planos | Las pantallas muestran el pasillo donde estabas |
| 3 | Líneas y texto, sin materiales | La ventana ya no tiene ciudad |
| 4 | Binario puro | Solo el mural sigue igual; ahí está el conmutador |

### Cierre [PROPUESTA]
El jugador sube el conmutador y la misión se cumple: se enciende la luz, pero lo que se enciende es el nivel 1, que se dibuja en píxeles alrededor. "Conmutador" también es el nombre en español del switch de red.

### Ventaja técnica
Cada vuelta puede ser un cuarto aparte con sus propios materiales, unido por portales. Ya no hace falta la ola por zona. Duda: por la puerta abierta se verían dos estilos a la vez, y el estilo es de toda la pantalla. Salida simple: la puerta se cierra o el pasillo queda a oscuras al cambiar.

### Cuidados
- Los pasillos que se repiten ya existen en juegos de terror: el sello propio es el retroceso de las gráficas.
- "Follow the white rabbit" también se usa en The Matrix: no usar la frase textual; que el conejo sea el usuario del foro.
- Choque: la demo dice que la puerta no abre y I-0005 pide un departamento explorable. Hay que decidir si el jugador ve el pasillo antes.

## Supuestos [SUPUESTO]
- Duración: unos 10 s de transformación y 60 a 90 s jugables hasta el nivel 1.

## Riesgos y huecos detectados
- Parecido con Matrix: evitar la lluvia de glifos y dejar que el código siga la forma de los objetos.
- Fotosensibilidad: opción para reducir destellos.
- Legibilidad: orillas y piso siempre distinguibles.
- TEC-006 sigue sin evaluar: no se sabe si la demo pasa al motor sin rehacerse.

## Qué necesita aprobación
- Qué propuesta o combinación se prototipa.
