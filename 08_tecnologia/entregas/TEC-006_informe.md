# Entrega TEC-006: la demo del cuarto contra el motor
- Departamento: Tecnología
- Ticket: TEC-006
- Estado: borrador

## Resumen
El cuarto puede pasar al motor sin rediseñarlo, pero rehaciendo arte y código. El motor aún no tiene código: nada está «listo». Lectura del 2026-12-24 (motor en a72ba8d, con cambios de otro agente sin confirmar; demo en b384815). Sin ejecutar nada.

## Contenido
| Situación | Elementos y efectos |
|---|---|
| Cabe en los contratos (por aprobar) | Sector y muros, muebles como cajas, materiales PBR, texturas de pantallas, lluvia |
| Sin probar | Toda la luz y sombras, neón, sólidos girados, relieve en tarjeta, cámara a textura, piezas y sprites |
| No soportado como está | Ventana «sin nada detrás», suavizado de bordes, tonos ACES y exposición, penumbra del foco, cables y mallas desde archivo (solo .vox), muebles bajos no pisables, reflejo en vidrio |

- Límites: 4 grupos de luz por superficie (la ficha propone 8 o más); 4 niveles de portal y 64 vistas; sólidos solo giran en planta; radio 0.3, alto 1.7, escalón 0.5.
- Secuencias a pantalla completa: las programa el juego. En 2D no hay desenfoque ni mezcla aditiva.
- Monitores con imagen en vivo: previstos, sin probar. Espejos: solo paredes, pisos y techos.

### Reflejo en la pantalla negra
El espejo del motor no sirve. [PROPUESTA] Ahora: capas planas (fondo borroso, silueta, ojos, polvo), como la prueba 4. Con motor: cambiar solo el fondo por una toma del cuarto a baja resolución, si se puede suavizar. Prueba mínima: toma de 96 x 54 en E2, comparada con la prueba 4.

## Supuestos [SUPUESTO]
- La ventana puede resolverse con un sector exterior de techo cielo detrás de un portal.
- El rendimiento de la toma a textura sería bajo en un cuarto de un sector; no hay medición.

## Riesgos y huecos detectados
- La luz es lo más incierto; el color es el mayor riesgo de que no se vea igual.
- Canon dice capítulo 1 muy retro; el motor dice que el juego empieza en el cuarto muy realista. Falta decidir si el cuarto es del prólogo.
- Falta en el repo la carpeta `referencias/` de la demo (mural).

## Qué necesita aprobación
El veredicto y la recomendación del reflejo.
