# Entrega CON-001: Diseño de Owl
- Departamento: Arte conceptual
- Ticket: CON-001
- Estado: máscara aprobada el 2026-12-22 (abierta a pulir); capucha en borrador

## Resumen
Busto encapuchado con una máscara de búho blanca y simple, de silueta muy marcada, sobre un rostro de estática. Sin boca.

## Contenido
Máscara vigente en `CON-001/mascara/` (hoja de prueba: `mascara_hoja.png`):

| Archivo | Uso |
|---|---|
| mascara.svg / .png | Máscara detallada en grises, fondo negro |
| mascara_transparente.svg / .png | La misma sin fondo |
| mascara_dos_tonos.svg | Tinta sobre blanco, para iconos y retro |
| mascara_silueta.svg | Silueta, la prueba de reconocimiento |

La capucha está **pendiente de rediseño**. `CON-001/final/` (versión blanca) queda descartada.

| Capa | Diseño |
|---|---|
| Fondo | Negro, sin pistas de lugar |
| Capucha | [PROPUESTA] Negra, sencilla y ceñida: cae sobre los lados de la máscara y le da sombra arriba (`CON-001/capucha/busto_natural.png`) |
| Rostro | [PROPUESTA] Bajo la máscara solo hay sombra negra; falta decidir qué pasa con la estática, que es canon |
| Máscara | Hueso y grises, cubre unas tres cuartas partes del rostro; orejas en punta, ceño en V, cuencas negras vacías, pico largo, mentón en punta |
| Animación [PROPUESTA] | Solo se mueve la estática, al ritmo del texto; la máscara nunca gesticula |

Decisiones de Joshua: máscara sólida sobre rostro de estática, solo busto, sin boca, cuencas vacías, simplicidad y silueta marcada. Sobre el grabado que pidió antes: el diseño principal queda liso y el grabado pasa a las variantes.

**Variantes guardadas para más adelante** (`CON-001/combinaciones/refinado.png`): la 2 (V negra y cuchilla) y la 5 (grabado y cuchilla), junto con la 0 facetada.

## Lo que dicen las fuentes (consulta del 2026-12-22)
| Fuente | Dato | Uso en Owl [PROPUESTA] |
|---|---|---|
| Bauta veneciana (https://wp.geneseo.edu/masks/?p=92) | Casi uniforme, borra la identidad; ceño grueso, nariz prominente, sin boca | Ceño marcado y sin boca |
| Máscara de Guy Fawkes (https://en.wikipedia.org/wiki/Guy_Fawkes_mask) | Un gesto fijo que se volvió símbolo | Un solo gesto: el ceño |
| DedSec (https://www.avclub.com/watch-dogs-2s-embarrassing-hacker-fantasy) | Voz procesada, pantalla rayada, toma de transmisiones | Entrada como intrusión en la señal |
| Reaper (https://en.wikipedia.org/wiki/Reaper_(Overwatch)) | Máscara blanca de calavera bajo capucha negra, leída como lechuza | Riesgo de parecido: evitar la angulosa lisa |

No se encontró una explicación oficial del diseño de las máscaras de Mr. Robot ni de las animaciones de DedSec.

## Serie volto-búho (descartada)
Se perdía el aspecto puntiagudo. Queda en `CON-001/combinaciones/volto_combinaciones.png`.

## Prompts para el generador
Adjuntar `CON-001/mascara/mascara.png` como referencia de forma.
> Bust portrait of a hooded figure in a matte black robe against pure black. A rigid owl mask in aged bone white with deep grey shading with a very strong simple silhouette: two tall pointed ear tips, sharp V-shaped brow, large empty pure black eye holes, long pointed beak, pointed chin. The mask covers the upper three quarters of the face; below it there is only pure black shadow, no face and no skin. A simple plain hood in matte black cloth hugs the sides of the mask, sits low and casts shadow over its upper part, with very few natural creases, soft rounded shoulders. Frontal, perfectly symmetrical, single light from the upper left, cold, silent, monochrome. No mouth, no engraving, no ornaments, no text, no logos, no hands, no glowing eyes, no colour, gender-neutral.

## Supuestos [SUPUESTO]
- Blanco y negro; sin el goteo verde del boceto temprano.
- Los ojos del reflejo se deciden aparte.

## Riesgos y huecos detectados
- La Corte de los Búhos (cómics de Batman) es una sociedad secreta que vigila y usa máscaras blancas de búho. La nuestra difiere en forma (ceño en V, cuencas rasgadas, pico y mentón largos, grises), pero conviene evitar encapuchados en grupo, cuencas redondas y frases sobre una corte que observa.
- Las máscaras blancas bajo capucha negra son comunes (Reaper, de Overwatch, es el caso visto); revisar parecidos antes de publicar material.
- Los bocetos son vectoriales y conceptuales; el arte final y el sprite en pixeles quedan por hacer.

## Qué necesita aprobación
La capucha.
