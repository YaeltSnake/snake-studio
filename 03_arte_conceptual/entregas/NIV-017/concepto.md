# Entrega NIV-017: concepto del viaje digital y la Nave
- Departamento: Arte conceptual
- Ticket: NIV-017 (relacionados: NIV-006, NIV-007, NAR-024, ART-001)
- Estado: borrador

## Resumen
Bocetos hechos con código para juzgar el ambiente, y prompts para el generador de imágenes. Nada es canon.
- `concepto_v1/viaje_digital.html`: ocho láminas animadas. Imágenes en `concepto_v1/laminas/`.
- `concepto_v2/viaje_fibra.html`: el viaje por la fibra como transición de carga. Capturas en `concepto_v2/capturas/`.

- `concepto_v3/viaje_cable.html`: la misma transición con cable según el destino, espacio abierto y vidrio. Es la versión vigente.

## Contenido
### Reglas visuales [PROPUESTA]
- En lo digital no hay lámparas: solo hay luz donde pasa un dato. Manda la oscuridad.
- Ámbar: datos de la gente. Blanco frío: datos de empresas. Entre más cerca de Noctodes, más frío.
- Verde: solo el rastro que sigues. Rojo: solo lo que te vigila.
- Los ceros y unos no son al azar: en las láminas 1A y 1C forman NOCTODES en ASCII.

### El viaje por la fibra (elegido por Joshua: base 1B, como transición de carga)
1. Entrada, 0.75 s: la cámara se mete en el puerto oscuro.
2. Viaje: dura lo que tarde la carga, con un mínimo de 2.4 s. Las fibras forran la pared torcidas, con abrazaderas, ráfagas de datos y paquetes que rebasas.
3. Llegada, 1.8 s: aparece la rejilla del gabinete, frenas y se abre al nivel.
- El color pasa de ámbar a blanco frío según avanza la carga: es la barra de progreso, sin barra.

### Cables por destino (concepto_v3) [PROPUESTA]
- **Red de casa, cobre:** pares torcidos de forro gastado, cobre pelado y chispas. Pixelado.
- **Central, fibra:** vidrio, datos de la gente en ámbar que se enfrían al avanzar.
- **Noctodes, fibra fría:** sin torcer, todo blanco, datos en espiral perfecta. Demasiado ordenado.

### Paleta
Negro azulado #06080B · grafito #22262D · ámbar #FFB347 · blanco frío #D6EAF7 · verde rastro #6BFFB3 · rojo #FF2A1A

### Prompts
Estilo común, va al final de cada uno: `dark industrial sci-fi concept art, first-person game view, 16:9, deep blacks, high contrast, only the data emits light, amber and cold white palette, subtle film grain`
Evitar en todos: `text, logos, watermark, neon grid floor, falling green code, light cycles, cartoon, clean white office, lens flare`

- **Viaje por la fibra:** `flying at extreme speed inside a thick data cable, walls lined with dozens of twisted glass optical fibers in a helix, short bursts of amber and cold white light racing along the strands, metal clamp rings rushing past, small glowing rectangular data packets, tunnel curving away into darkness`
- **VPN:** `inside a translucent encrypted tunnel within a larger dark tunnel, wall made of shifting frosted blocks, a huge armored cable-like serpent sliding along the outside, two faint red eyes blurred behind the wall, thin green line of light on the floor`
- **El salto que no contesta:** `colossal dark spherical chamber covered in thousands of round fiber ports glowing amber and cold white, beams of light crossing the void, one enormous black port ringed by cables that swallows a thin green trail, tiny hooded figure on a ledge`
- **Monitor eléctrico:** `black void with a giant electrical single-line diagram glowing amber on the floor, monolithic circuit breakers, one of them open and dead, hooded figure beside it, faint outline of a tall cabinet in the distance`
- **El cruce:** `grainy black and white security camera view of a narrow concrete corridor lined with electrical cabinets, one door open with pale light, a hooded figure crawling out with the legs still made of binary digits, two tiny red eyes far down the dark corridor`
- **La Nave:** `vast underground industrial hall, raw concrete and steel, a gigantic column of thousands of braided cables rising through a metal grate floor, black cables hanging from every wall into it, single cold shaft of light from above, wet floor reflections, glowing blue water under the grate, amber wall lamps, elevated catwalk and a small lit control booth, tiny hooded figure, oppressive and silent`

## Supuestos [SUPUESTO]
- Silueta con capucha: neutra, no es el diseño del protagonista.
- Tiempos y velocidad del viaje.

## Riesgos y huecos detectados
- El motor debe cargar el nivel en segundo plano. Si no puede, la animación se congela. Lo confirma Tecnología.
- Repetida muchas veces puede cansar: conviene variar curvas y colores, y usarla solo entre zonas grandes o niveles.
- Mareo: con "reducir movimiento" activado baja la velocidad y quita el balanceo. En el juego haría falta esa opción.
- La luz real de la fibra es infrarroja e invisible: el color es licencia artística.
- Lámina de la Nave: la cabina quedó tapada por la columna. Lámina del cruce: el cuerpo se ve tosco.
- Producción y QA debe verificar la salida de `traceroute`; las direcciones son de las reservadas para documentación.

## Qué necesita aprobación
- El cable de cada destino y el orden en que aparecen. Joshua ya decidió usar la transición en todo el juego.
