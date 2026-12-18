---
name: pendientes
description: Lista lo enviado a departamentos que no se ha trabajado o aprobado: críticos primero, luego estancados y bloqueados. Úsala con /pendientes.
---

# Pendientes

## Pasos
1. Lee `01_oficina_principal/libro_de_ideas.md` y los tickets (campos Estado, Prioridad, Depende de y Última actividad).
2. Muestra, en este orden, solo lo que esté en "sin trabajar", "en pulido" o "lista para aprobar":
   - CRÍTICO: prioridad crítica, o que bloquea a 2 o más tickets.
   - +7 DÍAS: sin actividad desde hace más de 7 días.
   - BLOQUEADOS: dependen de un ticket que aún no es canon o de una decisión abierta. Indica de cuál.
   - RESTO.
3. Cada fila: ID de idea, ticket, resumen, estado y días sin actividad.
4. Muestra aparte las ideas nuevas sin ticket.
5. Termina con una línea: el ticket sugerido para `/pulir` (el que más desbloquea) y por qué.

## Formato
Tabla corta por grupo. Sin explicaciones largas. Al aprobar un ticket, quienes dependían de él dejan de aparecer como bloqueados.
