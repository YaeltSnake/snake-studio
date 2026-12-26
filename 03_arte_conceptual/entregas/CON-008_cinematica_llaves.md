# Entrega CON-008: Cinemática "Las llaves"
- Departamento: Arte conceptual
- Ticket: CON-008
- Estado: borrador

## Resumen
Cinemática animada de 60 a 75 segundos en 8 planos para el DLC. Alterna el jardín imaginado con los cuartos reales donde ambos escriben. Prompts para Higgsfield, en inglés, sin probar todavía.

## Contenido
### Cómo usarlos
1. Generar primero las dos hojas de personaje y elegir una de cada una.
2. Generar la imagen fija de cada plano con: bloque de estilo + prompt del plano, y la hoja elegida como referencia.
3. Animar solo las imágenes aprobadas, con el prompt de movimiento.
4. Los textos del chat se agregan en edición, no en el generador.

### Bloque de estilo: jardín
```
Hand-painted 2D anime film look, original character design, lush greens against amber and rose sunset, soft volumetric light, technology woven into nature, fine circuit details, gentle film grain, melancholic and tender mood, 16:9
```
### Bloque de estilo: vida real
```
Hand-drawn 2D animation, muted desaturated palette, cold monitor light, realistic proportions, cluttered small room, quiet lonely mood, gentle film grain, 16:9
```
### Qué evitar en todos
```
readable text, logos, watermarks, extra fingers, existing characters, orange hair, price tag on hat, blue dress with white apron, striped cat, gore, neon overload
```

### Hoja del sombrerero
```
Character sheet, front, side and back view, adult master hatter and hacker, tall thin silhouette, one asymmetrical hat built from three stacked brims in white, grey and black, long dark green tailor's coat, fiber-optic measuring tape around the neck, pins and small tools on the lapel, fingerless gloves, tired kind eyes, plain background
```
### Hoja del fundador
```
Character sheet, front, side and back view, adult in a plain dark hooded jacket, face always lost in shadow, simple calm silhouette, a thin cable wrapped around one wrist like a bracelet, plain background
```

### Planos
#### 1. Mensaje privado
Cuarto oscuro del protagonista. Manos escribiendo, luz del monitor, lluvia afuera. No se ve su cara.
- Estilo: vida real

Imagen:
```
Night interior, close-up of two hands typing on a mechanical keyboard, cold monitor light, tangled cables and small home servers, rain on the window behind, the person's face stays out of frame
```
Movimiento:
```
Slow push-in toward the keyboard, screen light flickers softly, rain runs down the glass
```

#### 2. La pantalla florece
El cursor parpadea, le brota una hoja verde y la luz del monitor se vuelve atardecer.
- Estilo: vida real

Imagen:
```
Extreme close-up of a dark terminal screen, a glowing cursor sprouting a tiny green leaf made of circuit traces, warm sunset light leaking out of the screen
```
Movimiento:
```
The leaf grows and unfolds, warm light spreads until it fills the frame
```

#### 3. El jardín
Plano general. Árboles repositorio con ramas de luz, relojes servidor, una mesa larga y dos sillas ocupadas.
- Estilo: jardín

Imagen:
```
Wide shot, vast lush green garden at golden sunset, giant trees whose trunks are woven cables and whose branches split like version-control graphs with glowing nodes as fruit, server racks overgrown with moss and shaped like old clocks, one very long tea table with only two people seated face to face, tiny in the landscape
```
Movimiento:
```
Slow crane shot descending toward the table, leaves of light drift in the wind
```

#### 4. Frente a frente
El sombrerero sirve té; del pico sale un hilo de luz con caracteres.
- Estilo: jardín

Imagen:
```
Medium two-shot across a tea table, the hatter pours tea from a porcelain teapot with fine circuit patterns, the liquid is a thin stream of glowing characters, the hooded founder sits opposite with the face hidden in shadow
```
Movimiento:
```
Tea flows and glows, steam curls upward, the hatter tilts the head with a warm smile
```

#### 5. El otro cuarto
Corte a la vida real del sombrerero: cuarto pequeño, sombreros en la pared, sonrisa ante la pantalla.
- Estilo: vida real

Imagen:
```
Small cramped real-life bedroom at night, a lone adult seen from behind at an old computer, many different hats hanging on the wall, a cold cup of tea on the desk, muted realistic colors
```
Movimiento:
```
Almost still, slight breathing movement, monitor light changes as a message arrives
```

#### 6. Las llaves
La mano del fundador deja una llave de luz sobre el mantel. El sombrerero duda antes de tomarla.
- Estilo: jardín

Imagen:
```
Close-up of a hooded person's hand placing an ornate key made of translucent green light and engraved circuitry on a white tablecloth, the hatter's gloved hand hesitating above it, sunset rim light
```
Movimiento:
```
The key is set down and pulses once, the gloved hand slowly closes around it
```

#### 7. La silla vacía
El fundador ya no está. El sombrerero sostiene la llave, solo ante la mesa enorme.
- Estilo: jardín

Imagen:
```
Wide shot, the hatter alone at one end of an endless tea table holding a small glowing key, the opposite chair is empty, the sun almost gone, long shadows across the grass
```
Movimiento:
```
The empty chair dissolves into fine particles of light, slow pull-back
```

#### 8. La sonrisa
En una rama se enciende un punto verde; luego, una sonrisa delgada. Nadie la ve.
- Estilo: jardín

Imagen:
```
Dark branch of a cable tree at dusk, a single small green status light glowing among the leaves, below it a thin crescent smile made of faint static, no cat body visible
```
Movimiento:
```
The green light blinks on, the smile fades in slowly and vanishes, cut to black
```

### Diálogo por chat
> **fundador:** voy a estar fuera un tiempo.
> **sombrerero:** ¿cuánto es un tiempo?
> **fundador:** lo que tarde en terminarla.
> **sombrerero:** siempre es "lo que tarde".
> **fundador:** te dejo las llaves.
> **sombrerero:** ¿y si no vuelves?
> **fundador:** guárdame una silla.
> *este mensaje se eliminará en 10 s*

### La llave es real
Un sitio .onion depende de un archivo de clave privada (en Tor, `hs_ed25519_secret_key`). Quien lo tiene controla la dirección y puede hacerse pasar por el sitio.

## Supuestos [SUPUESTO]
- El protagonista nunca muestra la cara: en canon no tiene nombre y el jugador lo investiga.
- Animación 2D de aspecto pintado, 16:9.

## Propuestas [PROPUESTA]
- La silla vacía se repite en las fiestas del té: siempre hay una reservada.
- La sonrisa es solo un punto verde y estática, sin cuerpo de gato, para enlazar con el rostro de estática de Owl.

## Riesgos y huecos detectados
- La cara y la ropa pueden variar entre planos; por eso las hojas van primero.
- Revisar la licencia comercial del plan de Higgsfield y declarar el uso de IA donde la tienda lo pida.
- No usar nombres de estudios, artistas u obras en los prompts.

## Qué necesita aprobación
- Diseño del sombrerero, diálogo y orden de los planos.
