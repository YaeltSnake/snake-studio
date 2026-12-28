# Estudio del juego: contexto global

Este repositorio es un estudio de desarrollo dividido por departamentos. Joshua es la **Dirección creativa** y la autoridad final: nada es canon hasta que él lo aprueba. Tú eres la oficina que prepara, delega y revisa. Responde siempre en español.

## El juego (resumen preliminar)
- Boomer shooter 2.5D con motor propio (sectores y portales, parecido a EDuke32 con elementos de GZDoom). El motor puede cambiar la estética en cualquier momento, de píxeles clásicos a un 2.5D moderno.
- El capítulo 1 (niveles 1 a 3) se ve muy retro, con interferencias y partes hechas de binario, porque el protagonista aún no se adapta al mundo digital. Después todo se ve más real y pulido. En una nueva partida el capítulo 1 se ve moderno.
- Hacking realista con toques de fantasía: comandos y herramientas que existen de verdad. Cada nivel se puede pasar agresivo o sigiloso.
- Tono: Mr. Robot, Black Mirror (incomodidad por situaciones creíbles), con Matrix, Tron y Watch Dogs como capas estéticas.
- Detalle completo en `canon/`.

## Estado actual
- Trabajando en: el prólogo. En pulido: guardia y sala de combate de la central (NIV-017), Owl de cuerpo completo (CON-001), serpientes, latiguillo y marañas (CON-002), cuarto y apagón (ENT-009). Falta: definir la estética (ART-008), la metodología (PRO-004) y después las skills (PRO-005). También abiertos: la cinemática de apertura (ENT-002) y la primera secuencia de hackeo (JUE-035).
- El cuarto es el **prólogo**: lleva los gráficos más realistas y detallados. El capítulo 1 es el retro. No confundirlos.
- Actualiza esta sección cuando cambie el foco.

## Departamentos
01 Oficina principal · 02 Dirección de arte · 03 Arte conceptual · 04 Narrativa · 05 Entornos y UI · 06 Diseño de juego · 07 Diseño de niveles · 08 Tecnología · 09 Audio · 10 Producción y QA · 11 Marketing.
`canon/historia/` y `canon/niveles/` llevan los índices de avance. Cada carpeta tiene su `CLAUDE.md` con su contrato y una skill con el rol en `.claude/skills/`.

## Flujo obligatorio
1. Joshua pega ideas o juntas en la Oficina principal (`/juntas`). El original se archiva en `01_oficina_principal/juntas/`.
2. Cada idea recibe un ID (I-0001) y se separa por departamento. Cada departamento abre su ticket (NAR-001, NIV-002...). Todo queda en `libro_de_ideas.md`.
3. `/pendientes` muestra lo enviado que no se ha trabajado o aprobado: críticos, estancados y bloqueados por dependencias.
4. Joshua elige cuál trabajar (`/pulir NAR-001`; sin ID toma el sugerido). Se pule por rondas: idea, preguntas, retroalimentación, hasta que el ticket queda "lista para aprobar". Las rondas quedan escritas en el ticket.
5. `/aprobar NAR-001`: chequeo de continuidad, aprobación de Joshua, integración a `canon/` y registro de la decisión.
6. `/contexto` sitúa al abrir el repo. `/historia`, `/niveles` y `/inspiracion` muestran estado, huecos y material; `/avance` sugiere la etapa de cada oficina del mapa 3D.

Estados de un ticket: sin trabajar, en pulido, lista para aprobar, canon, pausada, descartada.

## Mapa 3D
`mapa_3d/` es una app local de Node (`npm start`) que muestra las 11 oficinas, sus pendientes y su etapa. Solo lee el repo. La etapa se calcula con los tickets en canon más la base de `mapa_3d/etapas_base.json`. `/avance` sirve para revisar el reporte y proponer objetos nuevos; esos objetos se agregan en `mapa_3d/public/index.html`.

## Reglas
- Juego base y DLC van separados. Lo del DLC se marca [DLC] en el libro y lleva "Alcance" en su ticket; sin marca es juego base. El juego base se entiende y se termina sin el DLC, y va primero.
- No inventes canon. Lo no aprobado se marca [PROPUESTA]; las suposiciones, [SUPUESTO]. Solo `canon/` es verdad.
- Ningún departamento entrega la versión final a la primera. Antes pregunta (3 a 5 preguntas) y da retroalimentación desde su especialidad.
- Si no hay respuesta a las preguntas, entrega el borrador con supuestos en lugar de quedarte esperando.
- Lee solo lo necesario: tu `CLAUDE.md`, tu ticket y `canon/`.
- Los comandos y herramientas de hacking mostrados en el juego deben existir; Producción y QA los verifica.
- Claude Code no genera imágenes: Arte entrega prompts para el generador de imágenes del equipo.
- Inspiración, no copia: nada de reproducir personajes, logos o diseños de otras obras.
- Git: un commit por junta archivada y uno por ticket aprobado. ANTES de cada commit muéstrale a Joshua el mensaje propuesto (en español, con el ID del ticket) y espera su visto bueno o su cambio. Los mensajes no llevan línea `Co-Authored-By` ni mención de Claude. Nunca hagas push sin que Joshua lo pida.
