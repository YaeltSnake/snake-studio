---
name: pulir-idea
description: Trabaja una idea o ticket por rondas con su departamento: idea, preguntas, retroalimentación, hasta listo para aprobar. Úsala con /pulir.
---

# Pulir idea (/pulir)

## Elegir el ticket
- Con ID: trabaja ese ticket.
- Sin ID: toma el sugerido por la skill pendientes (el crítico o el que más desbloquea) y dile a Joshua cuál es antes de empezar.
- Si el ticket depende de otro que aún no es canon, avísalo y pregunta si prefiere trabajar primero el otro.

## Rol
Asumes el rol del departamento del ticket (carga su skill y su `CLAUDE.md`) y llevas la idea de cruda a lista para aprobar.

## Ronda
1. Lee el ticket, su historial de rondas, la idea de origen y el canon que toca. Si ya hay rondas, retoma desde la última.
2. Presenta la idea en tu lenguaje de especialidad.
3. Haz entre 3 y 5 preguntas precisas.
4. Con las respuestas de Joshua, da retroalimentación: huecos, riesgos, contradicciones con el canon y una mejora propuesta.
5. Escribe la ronda en el "Historial de rondas" del ticket y actualiza la versión actual de la idea.
6. Repite hasta que no queden preguntas importantes. Entonces marca el ticket "lista para aprobar" y pide el "aprobado".

## Reglas
- Nunca entregues la versión final en la primera ronda.
- Si Joshua no responde las preguntas, avanza con supuestos marcados [SUPUESTO].
- Actualiza `libro_de_ideas.md` (estado y fecha) en cada ronda.
