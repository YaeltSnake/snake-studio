# Entrega NIV-017: prompts del guardia "Turno Dormido", trazado maduro
- Departamento: 03 Arte conceptual
- Ticket: NIV-017
- Estado: borrador

## Resumen
Descripción del guardia del boceto (`guardia_v1/boceto_guardia.jpeg`) y prompts para generar uno nuevo con el mismo diseño y un dibujo más maduro. Cambia el trazado, no la ropa ni el exoesqueleto.

## Contenido

### Descripción del soldado del boceto
- **Figura:** hombre adulto de complexión atlética y media, unas 7.5 cabezas de alto, derecho, brazos a los lados, pies separados al ancho de la cadera.
- **Cabeza:** pelo castaño oscuro, corto, peinado hacia atrás con raya a un lado. Afeitado, mandíbula cuadrada, cejas rectas, ojos cerrados.
- **Sienes y frente:** dos electrodos redondos, pequeños y grises, en lo alto de la frente.
- **Lentes:** visor transparente de una pieza, sin armazón, con patillas grises planas hasta detrás de la oreja.
- **Abrigo:** negro azulado, ajustado, hasta medio muslo. Cuello alto y rígido con solapa de dos broches. Cierre central cubierto. Paneles superpuestos en los hombros. Costuras verticales y abertura abajo al frente y atrás.
- **Pecho:** una sola luz redonda blanca, en el pecho derecho del guardia.
- **Cinturón:** negro, hebilla de plástico, una bolsa a cada lado de la cadera.
- **Manos:** guantes negros con nudillos reforzados.
- **Piernas:** pantalón del mismo tono, metido en botas militares negras, altas, con agujetas y suela gruesa.
- **Exoesqueleto, color hueso claro:**
  - Brazos: dos correas con hebilla (arriba del codo y en la muñeca), varillas por fuera y disco de articulación en el codo.
  - Piernas: varillas por fuera de la cadera al tobillo, discos en rodilla y tobillo, correas del cinturón al muslo.
  - Espalda: placa en la parte alta con dos discos de anclaje, columna de vértebras hasta un bloque en el cinturón y correas en diagonal a la cadera.

### Prompt 1: el soldado nuevo
Se arma con la base, un trazado (A, B o C) y lo que se evita.

**Base**
```
Full body character concept of an adult male night-shift security guard, three-quarter front view, about 7.5 heads tall, athletic medium build. Short dark brown hair combed back with a side part, clean shaven, square jaw, straight heavy brows, eyes closed as if asleep on his feet. Two small round grey electrodes high on the forehead. One-piece rimless clear visor glasses with flat grey temple arms. Fitted blue-black coat to mid thigh with a tall stiff stand-up collar with a two-snap tab, covered front closure, layered shoulder panels, long vertical seams, vents at the hem. A single small round white light on his right chest. Black utility belt with one pouch on each hip. Black gloves with reinforced knuckles. Same colour trousers tucked into tall black laced combat boots with thick soles. A bone white industrial exoskeleton: buckled straps above the elbows and at the wrists, outer side rods with round joint discs at elbows, knees and ankles, thigh straps running from the belt. Standing at military attention but relaxed by sleep, weight slightly on one leg, head lowered a little, chin in, gap of negative space between arms and torso. Plain neutral grey studio background.
```

**Trazado A, firme**
```
Mature graphic novel linework, anatomically grounded shapes, muscle masses that swell at deltoid, forearm and calf and pinch hard at wrists, knees and ankles, one side of each limb curved and the other nearly straight, sloping trapezius joining neck to shoulders, defined fingers and knuckles, boots with clear toe cap and sole, painted shading with a single strong key light from above.
```

**Trazado B, áspero**
```
Gritty late 1990s first person shooter concept art, hand painted, angular planar construction, straight segments and sharp breaks at shoulders, jaw, knees and boots, asymmetric tension in the silhouette, deep black shadows cut in hard shapes, narrow highlights on edges, muted desaturated palette, serious and weary mood.
```

**Trazado C, brutal**
```
Heavy inked adult comic style, bold angular silhouette, strong tapering from wide upper masses to tight joints, large forearms, hands and boots, hard chiseled face with sunken eye sockets, big flat black shadow shapes covering half of the figure, high contrast, rough brush texture, menacing stillness.
```

**Evitar (en los tres)**
```
cartoon, anime, chibi, cel shaded mobile game look, plastic toy, clay, smooth rounded tubes, perfectly symmetrical pose, soft friendly face, big eyes, clean vector outline, glossy 3D render, pastel colours, text, logos, watermark
```

### Prompt 2: hoja 2D para modelar
Se usa adjuntando la imagen elegida del prompt 1.
```
Character turnaround model sheet of exactly the same guard as the reference image, same face, clothing, exoskeleton, proportions and drawing style. Three full body views side by side at the same scale and on the same ground line: strict front view, strict left profile, strict back view. Orthographic, no perspective, neutral standing pose with arms slightly away from the body so the silhouette of each arm and leg reads clearly, feet flat. The back view shows a bone white upper back plate with two anchor discs, a segmented mechanical spine running down to a lumbar block on the belt, and diagonal straps to the hips. Flat even lighting with clear form shading, plain neutral grey background, 16:9, high resolution, no text, no logos.
```

## Supuestos [SUPUESTO]
- El generador acepta una imagen de referencia; si no, se pega la base del prompt 1 antes del prompt 2.
- Los prompts van en inglés porque los generadores suelen responder mejor.

## Propuestas [PROPUESTA]
- Mismo diseño en los tres trazados, para comparar solo el dibujo.
- La pose ya no es del todo simétrica: peso en una pierna y cabeza algo baja.

## Riesgos y huecos detectados
- El generador puede cambiar detalles del exoesqueleto: revisarlos contra la lista.
- Las sombras pintadas fuertes (B y C) no pasan solas al 3D; hay que pintarlas en la textura.

## Qué necesita aprobación
- El trazado elegido, antes de modelar.
