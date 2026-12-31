# NIV-017: programas de prueba
Juegan y miden la demo del pasillo solos. La demo no los necesita. Piden Node 22 o más nuevo, Chrome y Git Bash.

1. En una terminal, desde esta carpeta: `bash navegadores.sh`
2. En otra, también desde esta carpeta, por ejemplo: `CDP=9445 node p9/jugadores.js 9 paciente 5 v`

El 9 es el paso de la demo. `CDP` elige el navegador; una prueba por navegador, o se estorban.

| Programa | Qué hace |
|---|---|
| `p9/jugadores.js paso estilo veces v` | Partidas completas: `paciente`, `impaciente`, `cubierto`, `frenetico` |
| `p9/escapa.js paso veces semilla` | Huir ya descubierto |
| `p9/var.sh puerto variante estilo veces 0` | Reglas distintas sin tocar la demo: `base`, `lento`, `clon`, `lejos`, `lejoslento`, `lejosclon` |
| `p9/opciones.js` | Escondites cerca de cada punto (sin navegador) |
| `p9/ve.js 9 letras prefijo` | Capturas de distintos lugares, en `p9/` |
| `p9/rutas.js`, `p9/sigilo.js` | Rondas, cámaras y rutas agachado |
| `p9/fps.js 9` | Velocidad |
| `p9/cierra.js` | Cierra pestañas de pruebas cortadas a medias |
| `h/pares.js 0` a `3` | Parejas de botones del visor |
| `h/sube.js`, `h/muchas.js`, `h/rafaga.js`, `h/tiembla.js` | Caídas, ráfagas y temblor |

- `p9/arma.js` creó el paso 9 a partir del 8 y **lo sobrescribe** si se ejecuta. No usarlo si el paso 9 ya se editó.
- `h/bot.js` y `h/bot2.js` son los jugadores del paso 8; solo funciona su opción `nuevo`.
