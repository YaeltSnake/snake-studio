Continúa NIV-017 en C:\snake-studio. Responde en español, claro y breve.

LEE: CLAUDE.md, 07_diseno_de_niveles/CLAUDE.md, el ticket NIV-017 (rondas 66 a 77),
canon/personajes/guardia_turno_dormido.md, entregas/NIV-017/demo_pasillo/LEEME.md, entregas/NIV-017/nivel_v5/jugabilidad.md y
entregas/NIV-017/pasillo_v3_objetivo/objetivo_y_camaras.md. No releas las rondas viejas salvo que haga falta.

DÓNDE VAMOS (2026-12-31)
- El pasillo es el prólogo de ESTE capítulo (sin número), antes de su nivel 1. No es el prólogo del juego, que es el cuarto.
- Demo al día: demo_pasillo/pasillo_paso9.html (cruce abierto y tercera cámara). Son tres guardias: oyen, despiertan, disparan, te buscan, vuelven a dormir,
  se les derriba, y uno lleva la tarjeta que pide la puerta. Disparar bloquea la puerta 22 s o hasta bajar la palanca.
- Para revisar al guardia de cerca: demo_pasillo/guardia8_visor.html, un botón por movimiento.
- El código va por piezas: guardia8.js (comportamiento, números en AJUSTE), guardia8_cuerpo.js (articulaciones),
  guardia8_caida.js (caídas con física, etapas de la v9), guardia8_pinta.js (dibujo), juego9.js (reglas del pasillo, números en REGLA).
- El modelo es una copia de soldado_v3 del 2026-12-30 a las 13:10, sin aprobar. Movimientos de CMU y Quaternius, caídas de la v9 (LEEME).
- Cómo revisar: ejecutar en Chrome sin ventana y sacar capturas, comparando con la v9. No basta leer el código.
- Las carpetas 03_arte_conceptual/entregas/NIV-017/soldado_v1, v2 y v3 son de otra sesión: no tocarlas. Revisa si ya hay un soldado más nuevo antes del paso 9.

REGLAS DE JUEGO ACORDADAS [PROPUESTA]
- Apareces a salvo en el nicho central; si te descubren se enteran los cercanos, con disparos todos.
- El ruido sacude sin despertar; varias veces sí (sugerido: la tercera). Silenciador: sugerido conseguirlo después.
- Dormido te detecta si la linterna te da de lleno o haces ruido. Al volver a dormirse queda más sensible y despierta más enojado.
- Guardia derribado: otro lo despierta y le reactiva el traje. Abuso de vulnerar: parchan los trajes.
- Objetos del lugar para tirar (sugerido: máximo dos).
- Tablero: apagón con cámaras fuera, regreso gradual, sobreluz y vuelta a la penumbra; solo un guardia revisa,
  vuelve a dormirse y su ronda pasa por el tablero.
- Referencias: sigilo de Metal Gear, Watch Dogs, Assassin's Creed, Skyrim; acción de Doom actual y Dusk; finishers tipo Mortal Kombat.
- Duración: 2 a 3 min en sigilo, 30 a 45 s a lo loco. Sensaciones: alivio, curiosidad y ganas de rejugar.

SIGUE, EN ESTE ORDEN
1. Veredicto de Joshua al paso 9 y decidir: empezar en el extremo izquierdo y clonar la tarjeta (ronda 77).
2. Cámaras que se vulneran con límites (ronda 75).
3. Guardias: cubrirse, rondas al azar en su zona, buscar más tiempo, esconderse con poca vida y pedir ayuda por radio.
4. Refuerzos hasta 8 en total, que uno revise el tablero en el apagón, brutalidad con opción de volver al modo normal,
   cuarto de atrás y manos del jugador en primera persona.
5. Detalles del borrador que faltan en el mapa (losa suelta, objetos para tirar, rejilla del desvío, retrato,
   pantalla de horas, sonido ambiente, atajo por ducto).
6. Después: llegada a la sede (ENT-013), formas de pasar (NIV-021), marañas y boss (NIV-019, NIV-022).

DECIDIDO EL 2026-12-30 [PROPUESTA]
- Cámaras clásicas (una o dos, se decide al tener todo). Si te notan, despiertan los guardias cercanos.
- 3 guardias de ronda; refuerzos solo con disparos, 8 en total. La tarjeta se puede tomar de un guardia caído.
- La marca roja del piso es una opción que el jugador prende o apaga.
- Sin decidir: el guardia aprobado lleva linterna y pistola y abrigo grafito; este lleva subfusil y azul marino.
Faltan más ideas mías: regístralas con /juntas y, si algo no queda claro, lo pulimos.

IDEAS NUEVAS SIN TRABAJAR: ART-010, JUE-036 (modo frenético), JUE-037 y ENT-012 (minimapa), JUE-038 (ejecuciones con gadgets),
NAR-048 (el bug entre lo digital y lo real), NIV-019 a NIV-022, ENT-013, ENT-014.
MÁS IDEAS (junta 2026-12-29_maquina_virtual): ART-011 (transiciones digital a real), ART-012 (estética de máquina virtual sin que se note),
NIV-023 (capítulo uno, primera prueba, boomer shooter), TEC-012 (cuarta pared: motor a medio hacer). Las referencias están en la junta.
Se cruzan con NIV-018. Respondido: es raycasting; las fallas empiezan justo después de la animación en binario; las capturas de las
referencias se ven en la otra PC. El pasillo sigue en 3D; los sprites (solo referencia rápida) empiezan en el nivel 1.
Además: ART-013 (referencias del capítulo 1) y NIV-024 (capítulo 1, nivel 1, en 2.5D como
03_arte_conceptual/entregas/NIV-017/guardia_sprites_v1/guardia_sprites_v1.html).

DUDAS ABIERTAS
- La estética del capítulo: en canon el capítulo 1 es retro y solo se ve moderno en nueva partida. Falta el número de este capítulo.
- El bug: ¿quién puso las pruebas? (sugerido: el guardia no sabe qué cuida).

REGLAS DE TRABAJO: marcar [PROPUESTA] y [SUPUESTO]; anotar cada ronda en el ticket; no escribir en canon/ sin aprobación.
Commits en inglés, sin mencionar a Claude; sin commit ni push sin mi visto bueno.

RECUÉRDAME AL EMPEZAR (pedido del 2026-12-29): seguir con el diseño del capítulo de la central de internet,
el prólogo completo y un pequeño avance del capítulo 1, episodio 1.

PRIMER PASO: dime en pocas líneas dónde vamos, revisa si hay commit pendiente (git status), pregúntame cómo veo el paso 9
y empieza lo que siga.
