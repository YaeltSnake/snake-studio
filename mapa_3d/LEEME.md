# Mapa 3D del estudio (Fase 1: solo lectura)

Una app local de Node que muestra las 11 oficinas en 3D conectadas al repositorio. No escribe nada: solo lee tickets y el libro de ideas.

## Cómo correrlo
Necesitas Node 18 o superior (sin dependencias que instalar) e internet para bajar Three.js.

```
cd mapa_3d
npm start
```
Abre http://localhost:8787. Solo escucha en tu máquina.

## Qué muestra
- Cada etiqueta lleva los puntos de etapa y, entre corchetes, los pendientes de esa oficina. Borde rojo: tiene algo crítico. Borde punteado: algo lleva más de 7 días sin moverse.
- Al hacer clic en una oficina aparecen sus tickets con estado, críticos, bloqueados y estancados. En la oficina principal también el resumen del libro de ideas.
- Se actualiza al recargar la página.

## Cómo se calculan las etapas
`etapas_base.json` guarda la etapa mínima de cada oficina por el avance previo al repositorio y las reglas: tickets en canon necesarios para pasar a la etapa 2, 3 y 4 (por defecto 1, 4 y 10). La etapa que se ve es la mayor entre la base y lo que dicen las reglas. Puedes ajustar ambos valores cuando quieras.

Los objetos de cada etapa ya están dibujados en `public/index.html`; al subir la etapa aparecen solos. Si una oficina necesita objetos nuevos, pídele a Claude Code que los agregue ahí.

## Si no hay servidor
Si abres `public/index.html` directamente, el mapa funciona con las etapas de `etapas_base.json` copiadas en el archivo, sin tickets ni insignias.

## Próximas fases
Formulario de juntas, y panel de pulido por rondas. Se agregan cuando el flujo de la terminal esté probado.
