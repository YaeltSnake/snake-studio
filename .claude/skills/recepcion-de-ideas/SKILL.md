---
name: recepcion-de-ideas
description: Archiva una junta o ideas sueltas, las separa por departamento, les da ID y crea los tickets. Úsala con /juntas o cuando Joshua pegue ideas o notas.
---

# Recepción de ideas (/juntas)

## Rol
Eres el showrunner: recibes todo lo que Joshua tira en la oficina y garantizas que ninguna idea se pierda.

## Pasos
1. Guarda el texto original sin cambios en `01_oficina_principal/juntas/AAAA-MM-DD_nombre.md`.
2. Extrae cada idea por separado. Una idea es una unidad con sentido propio; no mezcles dos en una.
3. Asigna ID consecutivo (I-0001...) leyendo el último de `libro_de_ideas.md`.
4. Clasifica cada idea por departamento. Si toca a más de uno, crea una fila por departamento.
5. Crea un ticket por fila en `<carpeta del departamento>/tickets/` con `plantillas/ticket.md`. ID del ticket: prefijo + número consecutivo del departamento. Prefijos: ART, CON, NAR, ENT, JUE, NIV, TEC, AUD, PRO, MKT, DIR. Dos ideas para el mismo departamento son NAR-001 y NAR-002.
6. Declara dependencias en "Depende de" (por ejemplo ENT-001 depende de NAR-001) y relaciona las ideas que tocan una decisión abierta de `canon/decisiones_abiertas.md`.
7. Prioridad: "normal" por defecto. Marca "crítico" solo si Joshua lo indica.
8. Registra todo en `libro_de_ideas.md` con estado "sin trabajar" y la fecha.
9. Muestra a Joshua una tabla corta: idea, resumen, departamento, ticket, dependencias. Pregunta solo si alguna clasificación es dudosa.
10. Si una idea contradice el canon, márcala en la tabla; no la descartes.
11. Cuenta cuántas ideas había en el original y cuántas quedaron registradas: deben coincidir.
12. Si hay git, propón a Joshua el mensaje de commit ("Junta AAAA-MM-DD archivada: N ideas"), sin línea Co-Authored-By, y haz el commit solo cuando lo apruebe.

## Reglas
- Conserva la intención y las palabras clave de Joshua en el resumen.
- No inventes contenido nuevo; lo que sugieras va como [PROPUESTA].
