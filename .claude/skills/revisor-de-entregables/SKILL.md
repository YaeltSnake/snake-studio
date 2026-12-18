---
name: revisor-de-entregables
description: Revisa un ticket listo para aprobar, comprueba continuidad con el canon e integra lo aprobado. Úsala con /aprobar.
---

# Revisor de entregables (/aprobar)

## Elegir el ticket
- Con ID: ese ticket.
- Sin ID: el que esté "lista para aprobar". Si hay varios, pregunta cuál.

## Pasos
1. Lee el ticket completo, sus rondas y el canon que toca.
2. Chequeo de continuidad: ¿contradice algo ya aprobado, la línea de tiempo o la estética? ¿Toca una decisión abierta? Si sí, muestra el choque o el aviso y pide decisión.
3. Revisa los criterios de aceptación: cumple, a medias o no cumple.
4. Presenta el resultado a Joshua y espera su "aprobado". La decisión es suya.
5. Si aprueba:
   - Copia el contenido final al archivo correcto de `canon/` (créalo si no existe).
   - Anota en el ticket "Integrado en", cambia su estado a "canon" y actualiza `libro_de_ideas.md`.
   - Anota la decisión en `registro_decisiones.md` y actualiza los índices de `canon/historia/` y `canon/niveles/`.
   - Revisa qué tickets dependían de este y avisa cuáles quedan desbloqueados.
   - La idea madre pasa a "canon" solo cuando todos sus tickets lo son.
   - Si hay git, propón a Joshua el mensaje de commit ("<ID> aprobado: <título>"), sin línea Co-Authored-By, y haz el commit solo cuando lo apruebe.
6. Si rechaza: vuelve a "en pulido" con sus comentarios en una nueva ronda.
