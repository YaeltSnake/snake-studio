Continúa NIV-017 en C:\snake-studio. Responde en español, claro y breve.

LEE: CLAUDE.md, 07_diseno_de_niveles/CLAUDE.md, el ticket NIV-017 (rondas 50 a 65),
canon/personajes/guardia_turno_dormido.md y 07_diseno_de_niveles/entregas/NIV-017/pasillo_v2/
(plano.png, vistas.png, arquitectura.md). No releas las rondas viejas salvo que haga falta.

DÓNDE VAMOS (2026-12-29)
- El pasillo es el prólogo de ESTE capítulo (sin número), antes de su nivel 1. No es el prólogo del juego, que es el cuarto.
- Plano v2 pasado como primer borrador (36 x 3.2 m, desvío en U, 4 guardias, 2 cámaras). Nada en canon.
- Me gustan las vistas SVG como boceto, con el nicho hundido. Me gusta la arquitectura: medio abandonado pero vigilado, parece una central normal.
- Ventana: cuarto de guardias casi a oscuras, porque están fuera. Cámaras en las aristas. Pendiente: lámpara propia para el tablero.
- Las láminas del generador de imágenes salieron demasiado realistas: descartadas.
- Demo: la trabajo en un chat de Claude Desktop, por pasos 0 a 9 (caja gris primero, guardias al final), fusionando
  guardia_v9 con el estilo del cuarto. Paquete en Descargas/paquete_fusion_pasillo; prompt en
  03_arte_conceptual/entregas/NIV-017/prompt_fusion_pasillo.md. Falta empezar el paso 0.
- El estilo de cómic de guardia_v12 es inspiración de texturas (ART-010), sin tocar el modelo.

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
1. Seguir puliendo las propuestas del pasillo: estética congruente y mecánicas (NIV-017, NIV-020).
2. Demo y probar las mecánicas.
3. Simular la llegada a la sede (ENT-013) y el vigilante al darse cuenta (ENT-014).
4. Formas de pasar el nivel, de la más sigilosa a la más brutal (NIV-021).
5. Dónde entran marañas, latiguillos y troncales, y la boss fight (NIV-019, NIV-022).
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

PRIMER PASO: dime en pocas líneas dónde vamos, revisa si hay commit pendiente (git status) y hazme tus preguntas sobre el punto 1.
