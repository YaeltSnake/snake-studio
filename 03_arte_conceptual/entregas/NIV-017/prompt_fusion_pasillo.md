Vas a crear una demo jugable en UN SOLO archivo HTML, sin librerías externas ni descargas, que abra con doble clic. Responde en español, claro y breve.

OBJETIVO: fusionar dos cosas mías.
1) `guardia_v9.html`: el nivel jugable. De aquí salen el motor, el control, los guardias, las armas, la detección, las caídas, las ejecuciones y vulnerar trajes.
2) El cuarto del prólogo (capturas `prologo_*`, `descripcion_prologo.md` y sus .js): de aquí salen el acabado, la luz, el color y el nivel de detalle.
Los .js del prólogo usan Three.js y son solo referencia: tradúcelos al motor de v9, no los importes.
El resultado NO debe verse fotorrealista ni como v9 (base militar): debe sentirse boomer shooter 2.5D, con texturas en pixel finas, y con la luz y el detalle del prólogo. No pierdas detalle del prólogo.

NIVEL: sigue `pasillo_plano.png` y `pasillo_vistas.png` en lugar del mapa de v9.
- Pasillo principal de 36 x 3.2 m y 3.2 de alto. Desvío en U de 2.4 m de ancho y 2.8 de alto.
- Apareces en el nicho central (x 16 a 20), a salvo; G1 pasa enfrente.
- Dos nichos hundidos (x 8 a 12 y 23 a 27). Cubiertas bajas de 1.1 m: gabinetes de baterías y carretes de fibra, nada de cajas de munición.
- Extremo izquierdo: puerta cerrada y ventana a un cuarto de guardias vacío, casi a oscuras, con lámpara de escritorio, reflejo de pantallas y un cuadro apenas visible.
- Extremo derecho: puerta de acero al nivel uno.
- Cuatro guardias (G1 a G3 en rondín, G4 quieto) y dos cámaras en las aristas de muro y techo.
- Central de internet creíble, medio abandonada pero vigilada: charolas con cables en el techo, cables colgando, rectificadores, tableros, bastidores de fibra con luces turquesa y verdes en el desvío. Sin criaturas.
- Penumbra: pocas lámparas ámbar; destacan linternas y visores. El tablero de luz (amarillo, con lámpara propia) está en el desvío.

GUARDIA: según `guardia_canon.md` y `guardia_visor.png`: sin casco, abrigo grafito, exoesqueleto color hueso, visor transparente con línea blanca (dormido) o roja (despierto). Conserva las animaciones de v9.

REGLAS [PROPUESTA]:
- El ruido sacude a un guardia dormido sin despertarlo; a la tercera despierta.
- Te detecta dormido si su linterna (7 m, 40°) te da de lleno. Si te escondes a tiempo (2 s de parpadeo), sigue dormido.
- Cuando te nota dispara, y los disparos alertan a todos.
- Un guardia que encuentra a otro derribado lo despierta y le reactiva el traje.
- Al volver a dormirse queda más sensible y despierta más enojado.
- Puedes recoger y tirar objetos (máximo dos): sacuden y hacen voltear.
- Tablero: 8 s a oscuras sin cámaras, 3 s regresa la luz, 2 s de sobreluz y 5 s hasta la penumbra. Solo G3 despierta a revisar; a los 15 s vuelve a dormirse y su ronda pasa por el tablero.
- Vulnerar trajes como en v9; si se abusa, los parchan.

FORMA DE TRABAJAR: paso a paso, caja gris primero y arte después. Haz SOLO el paso en curso; lo de arriba es la meta final. Cada paso es un HTML nuevo (conserva el anterior) y esperas mi visto bueno.
0. Caminar en gris: piso, muros y techo del plano, sin nada más. Juzgo ancho, altura y distancias.
1. Arquitectura: nichos, desvío, puertas, marcos y hueco de la ventana. Aquí se congelan las medidas.
2. Elementos: cubiertas, gabinetes, bastidores, charolas y cables. En gris, con su choque.
3. Materiales: texturas en pixel finas, con el color del prólogo.
4. Iluminación: penumbra, lámparas ámbar, luces de equipos y sombras.
5. Interactivos sin enemigos: cámaras con su cono y tablero de luz con su apagón.
6. Ventana: cuarto de guardias tenue, con lámpara, pantallas y cuadro.
7. Un guardia: rondín, linterna y visor. Solo verlo pasar.
8. Detección: luz, ruido, objetos que se tiran y esconderse.
9. Los cuatro guardias y el combate: disparos, derribo, vulnerar trajes y ejecuciones de v9.

ARCHIVOS: en el paso 0 te adjunto `pasillo_plano.png`, `pasillo_vistas.png` y `guardia_v9.html`. Las capturas y los archivos del prólogo te los doy en el paso 3; el guardia y su visor, en el 7. Si te falta algo, pídelo.

PARA PASAR DE PASO: camino sin atorarme, va a 60 cuadros por segundo en gráficos integrados, lo nuevo no tapa rutas ni escondites y yo lo apruebo. Si las medidas cambian después del paso 1, primero se rehace el plano. Di siempre qué falta.

CUÁNDO MIGRAR DE CHAT:
- Si en 3 intentos [SUPUESTO] un mismo paso no llega a lo que quiero, deja de parchar y propón migrar a un chat con contexto limpio.
- Si la conversación se vuelve muy larga, avísame y propón migrar, aunque el paso vaya bien.
- Antes de migrar, entrégame un prompt de relevo que se entienda solo: objetivo, paso actual, última versión aprobada, medidas vigentes, decisiones, qué se intentó y por qué no funcionó, y qué archivos adjuntar.

Diseño original: sin logos, marcas ni personajes de otras obras.
Antes del paso 0 hazme de 3 a 5 preguntas; si no contesto, sigue marcando [SUPUESTO].
