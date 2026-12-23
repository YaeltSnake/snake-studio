# Guía de diseño de niveles para `snake-engine`

**Versión 0.2, 2026-12-15.** Reescribe la 0.1 (`gu_a_maestra_de_dise_o_de_niveles.md`)
después de compararla con los documentos del motor.

**Para qué sirve:** dar contexto a Claude Code y a Claude Design (`/design`) para bocetar
cuartos y niveles mientras el motor se construye, de modo que el boceto se pueda pasar a
limpio sin rehacerlo.

**De dónde sale:** `C:\Dev-game\snake-engine\docs\`, en el estado del 2026-12-14:

- `arquitectura.md` v1.0 y `diseno.md` v0.4, las dos **por aprobar**;
- `vision.md`, que manda sobre todo;
- los contratos `mundo`, `cuerpos`, `simulacion`, `visibilidad`, `geometria`, `salida`,
  `recursos` y `arranque`;
- las tareas C4, F1, F2, F3 y G1.

Si esos documentos cambian, esta guía se revisa. Si choca con ellos, mandan ellos.

---

## 0. Cómo leer las marcas

Cada pieza lleva una marca que dice qué tan firme es. Un boceto puede usar cualquiera,
pero la marca debe quedar anotada en su ficha técnica.

| Marca | Significa | En un boceto |
|---|---|---|
| **[firme]** | Está en el diseño y ya se probó con el comprobador | Úsala con confianza |
| **[por aprobar]** | Está escrita, pero el usuario no la ha aprobado | Úsala y anótala: puede cambiar |
| **[sin probar]** | Está aprobada o propuesta, pero nadie ha visto que funcione | Úsala sin depender solo de ella |
| **[del juego]** | El motor no la trae: la arma el juego con piezas del motor | Dibújala, pero no es trabajo del motor |

**Toda la arquitectura 1.0 está por aprobar.** «Firme» quiere decir «probado en
números», no «aprobado».

---

## 1. Qué es el motor, en corto

Un motor 2.5D: el mundo son **sectores** (cuartos vistos desde arriba, con piso y techo)
unidos por **portales** (aberturas). Se siente 3D: la cámara mira arriba y abajo sin
deformar, hay luz de color, objetos con volumen y cuartos que reaccionan.

- **Reglas y presentación van separadas.** Las reglas deciden qué pasa y no saben que
  existe una pantalla. La presentación arma la imagen.
- **Una sola regla de cruce [firme].** Lo que ves por un portal es exactamente por
  donde pasan disparos, cuerpos, ruido y luz.
- **El nivel no cambia al jugar.** Puertas, alturas, paredes que se mueven, portales
  redirigidos y cables viven en el **estado**, que es lo que se guarda en la partida.
- El mundo avanza 120 **pasos** por segundo. La imagen se dibuja tan rápido como pueda
  el equipo, a medio camino entre dos pasos.

---

## 2. El espacio

### Medidas y ejes [firme]

- 1 unidad = 1 metro. `x` al este, `y` al norte, `z` hacia arriba.
- En el archivo, los vértices caen en múltiplos de 1/1024 m. En el boceto basta con
  1 cuadro = 1 m, con medios metros donde haga falta.
- Nada se ubica solo con `(x, y)`, porque puede haber varias plantas encimadas. Todo
  lleva `(x, y, z)` **y su sector**. En el boceto, el sector se dice por su nombre fijo.

### Medidas del jugador y los enemigos [por aprobar]

Son los valores de partida del contrato `cuerpos`. Cada cuerpo puede tener los suyos.

| Medida | Valor | Para diseñar |
|---|---|---|
| Radio | 0.3 m | Un pasillo de menos de 0.6 m no se puede cruzar |
| Alto | 1.7 m | Un techo más bajo obliga a agacharse. Para ponerse de pie hace falta altura libre |
| Escalón | 0.5 m | Se sube sin saltar hasta 0.5 m. Más alto pide salto, rampa o elevador |

Un cuerpo es un cilindro que se mide desde la **rodilla** (pies + escalón): lo de abajo
cuenta como piso y lo de arriba como techo o pared. La altura del salto y la del cuerpo
agachado todavía no están escritas.

### Sectores [firme]

- Pueden tener cualquier forma: en L, en U, con pilares o huecos adentro. No hace falta
  partirlos en piezas convexas.
- Visto desde arriba, el interior queda a la **izquierda** de cada pared (de `a` a `b`).
  Los huecos de adentro van al revés.
- El techo nunca queda por debajo del piso. Cerrado del todo, con altura 0, sí se vale.
- Cada sector tiene su gravedad (ver sección 2, «Gravedad»).

### Rampas [firme]

- Pisos y techos son planos que se pueden inclinar.
- Los vecinos comparten **exactamente** las mismas coordenadas en la orilla común.
- Donde se cruzan dos rampas, el motor agrega un corte por su cuenta. El boceto no
  tiene que hacer nada especial.

### Cielo [firme]

Entre dos techos marcados como `cielo` no se dibuja la pared de arriba. Sirve para
patios y azoteas.

### Gravedad [por aprobar; sin probar]

Por sector: cambiar su **fuerza**, quitarla (cero) o invertirla. Hacia una pared, nunca.
Cuerpos con gravedad invertida y agua se prueban en M5.

### Líquidos [por aprobar; sin probar]

Un sector puede tener líquido a cierta altura, y esa altura puede subir y bajar con un
dispositivo. Dentro se nada. La visión pide agua completa: ondas, reflejo y la imagen
de estar bajo el agua.

---

## 3. Portales

Un portal es una abertura (en una pared, un piso o un techo) **emparejada** con otra.
El paso de un lado al otro (cuánto mueve y cuánto gira) **no se configura**: el motor lo
deduce de las dos aberturas cada vez. Nunca cambia el tamaño.

Cada portal tiene:

- **Nombre fijo**, si algo lo usa: un dispositivo, un ajuste o una redirección.
- **Umbral:** la altura sobre su piso que se alinea con el otro lado.
- **Permisos independientes:** `cuerpo`, `disparo`, `vista`, `sonido`, `luz`. Por
  ejemplo, una reja deja pasar vista, disparo, sonido y luz, pero no cuerpos.
- **Tapado:** se dibuja cerrado. Así funcionan las paredes rompibles.

### Dos clases de portal

| Clase | Qué es | Costo |
|---|---|---|
| **Estructural** [firme] | Vecinos que comparten la orilla, o un piso y un techo encimados que comparten el mismo plano. No hay nada que transformar | Barato: cada sector se dibuja una vez |
| **Especial** [firme] | Las dos bocas están en lugares distintos: puerta redirigida, pasillo infinito, ventana imposible, ventana de vagón | Cada uno es otra vista dibujada dentro de la abertura. Se usan poco |

### Espejos [firme]

Un espejo **no es un portal**. Es una pared marcada como espejo: se dibuja como una
abertura hacia el mismo cuarto, con la mirada reflejada. No lleva pareja.

### Límite de vistas [firme]

Portales especiales y espejos crean vistas. Hay dos límites:

- hasta **4 niveles**, una vista dentro de otra;
- hasta **64 vistas** en total en un cuadro.

Un cuarto con dos espejos enfrentados o varios pasillos infinitos a la vista choca con
estos límites. Si un boceto se acerca, se anota.

### Puertas redirigibles [por aprobar]

- Hackear a dónde lleva una puerta está aprobado en `vision.md`.
- Solo en puertas **marcadas**, y solo hacia **destinos elegidos por el diseñador**,
  para que no permitan saltarse el nivel.
- El dispositivo `redireccion` espera a que la abertura esté libre por los dos lados.
- Cómo se guarda la lista de destinos todavía no está escrito en el contrato. El
  boceto la escribe igual, en su ficha técnica.

---

## 4. Lo que se mueve

### Sólidos [por aprobar]

Cajas: un rectángulo visto desde arriba (ancho y largo), con altura y giro. Sirven para
muebles, puertas corredizas y plataformas. Un elevador hecho con un sólido puede cruzar
de una planta encimada a otra con quien lleve encima.

- Hoy el contrato solo admite **cajas rectangulares**, no cualquier contorno. Una forma
  rara se arma con varias cajas o con un sector.
- Cada sólido dice qué detiene. Por ejemplo, un vidrio detiene cuerpos pero no la vista.

### Paredes que se mueven [firme en números]

Los vértices pueden moverse: muros que aplastan, puertas que giran.

- **Tren en marcha:** el vagón es un cuarto quieto. Lo que se mueve es su hueco en el
  túnel, y las ventanas del vagón se emparejan con ese hueco. Adentro se camina normal;
  afuera se ve pasar.
- **Límite de velocidad:** ninguna pared ni sólido avanza más de medio radio por paso,
  unos 18 m/s. El validador avisa si un dispositivo pide más.

### Los cambios se proponen [firme en números]

Subir un piso o cerrar una puerta es una **propuesta**. Si todos caben, se aplica y los
acomoda. Si alguien no cabe, no cambia nada, y el dispositivo decide si **para**,
**regresa** o **aplasta**.

---

## 5. Lo que el motor no hace

Ningún boceto debe pedirlo:

- terreno 3D libre (arcos, puentes y espirales se arman con sólidos y plantas
  encimadas);
- caminar por paredes o gravedad hacia una pared;
- destrucción libre: solo se rompe lo marcado (la destrucción por etapas no entra en la
  versión 0.1);
- portales que cambian el tamaño;
- multijugador.

---

## 6. Dispositivos y cables

Para el motor, una puerta, una luz, un elevador o una pared rompible son lo mismo: algo
con **estado** que lee y escribe **cables**. Un cable es un canal con un valor, como una
celda compartida: uno escribe y los demás leen en el paso siguiente.

### Los nueve dispositivos del motor [por aprobar]

| Dispositivo | Hace |
|---|---|
| `movedor` | Lleva un piso, un techo o un sólido de un valor a otro. Al topar: para, regresa o aplasta |
| `riel` | Lleva un hueco o un sólido por una ruta: vagones, plataformas |
| `zona` | Avisa si hay alguien en un sector |
| `compuerta` | Combina cables: y, o, no, interruptor con memoria |
| `temporizador` | Mantiene una señal cierto tiempo |
| `redireccion` | Cambia a dónde lleva una puerta, solo con la abertura libre |
| `grupo_luz` | Enciende, apaga o cambia de color un grupo de luz |
| `rompible` | Abre un portal tapado cuando se enciende su cable |
| `secuencia` | Escribe cables en momentos dados: derrumbes, escenas |

### Lo que pone el juego [del juego]

Cámaras, torretas, alarmas, guardias y terminales **no** son dispositivos del motor. El
juego los arma con lo que el motor ofrece:

- **ver y oír:** `ver_a` usa la misma línea que un disparo; `oir` dice por qué abertura
  llega un ruido;
- **rutas:** por dónde llegar a un lugar;
- **cables** para conectarlos con lo demás.

Cuánto daño aguanta una pared rompible, qué te delata y las reglas del hackeo también
son del juego.

### Hackear

- **Hackear es forzar un cable:** su valor manda sobre todo lo que escriban los demás.
  Cortar la corriente es lo mismo.
- **Tiempo lento** es otra cosa, aparte. El motor tiene dos relojes: el **tic** (tu
  reloj) y el **paso** (el del mundo). Con el mundo lento, el mundo da un paso cada diez
  tics, pero tu teclado, tu mira y el contador siguen en tiempo real. El juego decide si
  hackear pone el mundo lento.
- El motor puede listar qué está conectado con qué. De ahí saldrán los comandos que
  escribe el jugador.

### Diseñar cadenas, no guiones

Ejemplo: `camara_01` [del juego] ve al jugador → escribe `alarma_a = 1` → una
`compuerta` la une con el botón de pánico → las puertas y los guardias leen el
resultado. Romper la cámara, cortar la corriente o forzar el cable rompen la cadena en
lugares distintos. Las soluciones salen de ahí sin escribirlas una por una.

### Paredes rompibles [firme el hueco; sin probar la luz]

- Son un portal **tapado**, abierto por el dispositivo `rompible`.
- Rompible es un **estado** del portal, no una clase aparte: un portal estructural puede
  ser rompible.
- Llevan su propio **grupo de luz**, apagado al principio. Al romperse se enciende y la
  luz entra por el hueco.
- Evitar varias paredes rompibles que iluminen el mismo lugar: cada una gasta memoria y
  cálculo, y sumadas dan una aproximación.

---

## 7. Luz, sigilo y objetos

### Tres clases de luz [sin probar]

La luz es **la parte más incierta del motor**: se decide en M8, E3 y F3.

1. **Precalculada, por grupos.** Es la base del cuarto. Cada lámpara fija (`LuzFija`)
   pertenece a un grupo (`GrupoLuz`), y un grupo se puede apagar o cambiar de color al
   jugar. Se guarda en **mapas de luz** (paredes, pisos y techos) y en **sondas**
   (puntos en el aire, para lo que se mueve).
2. **Dinámica:** disparos, explosiones, alarmas y linternas. Se reparte por portales y
   no atraviesa muros. La visión pide que también proyecte sombra.
3. **Superficies que brillan:** neón, pantallas, letreros.

### Sigilo [por aprobar]

- Cuánto te ilumina un sector (`claridad`) se calcula al abrir el nivel con las
  **lámparas fijas** y sus grupos. Nunca sale del archivo `.luz`, que es desechable.
- Por eso, toda sombra que importe para el sigilo debe venir de lámparas fijas reales,
  no de una textura oscura.
- La claridad es **por sector**: un sector no tiene zonas de sombra adentro. Para una
  sombra útil, se dibuja otro sector.
- Cómo se calcula está «por afinar en M8», y qué te delata lo define el juego.

### Cómo se ve un objeto [por aprobar]

Cuatro maneras, todas con la misma luz, los mismos choques y los mismos portales:

1. sprite que mira a la cámara (humo, chispas, enemigos);
2. plano fijo de pared o de piso (carteles, papeles, cajas armadas con planos);
3. voxel (`.vox`) convertido a malla;
4. conjunto de piezas que giran por separado (drones, torretas).

Para las reglas, un guardia es `"guardia"` en la pose `"disparar"`. Si es sprite, voxel
o piezas lo dice su **figura**, otro archivo. El formato de la figura está «por afinar
en D3». En el motor, pixelado o más definido se decide **viendo las dos técnicas**
(E0c). **Para los bocetos, el usuario eligió el estilo definido** (2026-12-15).

### Material y estilo [por aprobar]

- **Material:** color, metal, rugosidad, relieve y brillo propio. Cada material elige si
  su textura se ve pixelada o suave.
- **Estilo:** niebla, tinte, resplandor, contraste, saturación, tramado y otros efectos
  de pantalla. Dos estilos se pueden mezclar durante la partida, por ejemplo de retro a
  moderno.

---

## 8. Cómo se pasa a limpio

Cada dato tiene un solo dueño. Los archivos se unen por **nombres fijos** (de sectores y
de portales), nunca por número de sector, que cambia al editar.

| Dónde | Qué vive ahí | Marca |
|---|---|---|
| **Ultimate Doom Builder (UDB)**, formato UDMF | Forma: cuartos, alturas, rampas, nombres fijos, portales especiales, gravedad, paredes rompibles, canales de cables | Que UDB conserve los campos propios (`user_...`) **está sin confirmar**. Se prueba con el primer mapa (F2). Plan B: etiquetas y comentarios |
| **Ajustes del sandbox** (`ajustes/<nivel>.txt`) | Color e intensidad de las luces, materiales, brillo, posición fina de objetos, dispositivos y destinos de puertas redirigidas | [por aprobar] |
| **Contenido** (`fichas/`, `plantillas/`) | Fichas (daño, velocidad) y plantillas (de qué está hecho un guardia) | [por aprobar] |
| **Fuente de arte** | Texturas, figuras (sprite, voxel o piezas) y sonidos | [por aprobar] |
| **Se rehacen** | `.nivel` (lo escribe `herramientas/convertidor`) y `.luz` (lo escribe `herramientas/luz`) | Se pueden borrar |

Convertir otra vez la forma no borra los ajustes. Si un ajuste se queda sin su cuarto,
el validador avisa y no lo borra.

---

## 9. Cómo bocetar

### A. Qué dibujar en `/design`

1. **Un plano por planta** (Planta 0, Planta 1…), con 1 cuadro = 1 m y la altura de piso
   y techo (`z`) de cada sector. Las rampas, con flecha y alturas en los extremos.
2. **Colores o capas** para distinguir:
   - sectores, con su nombre fijo (`vestibulo`, `ducto_sur`);
   - portales estructurales, portales especiales y paredes rompibles; los espejos, como
     paredes con su propia marca;
   - sólidos (muebles, puertas corredizas, elevadores);
   - lámparas fijas por grupo de luz, y sectores de sombra para el sigilo;
   - cables (`quien escribe → cable → quien lee`) y los conos de visión de cámaras y
     torretas.
3. Si el boceto es HTML interactivo: botones para mostrar u ocultar *Plantas*,
   *Portales*, *Cables* y *Luz/sigilo*.
4. Lo que es [del juego] o [por aprobar], con un estilo visible distinto (por ejemplo,
   línea punteada).

### B. Ficha técnica del nivel

Al terminar un boceto se escribe una ficha en Markdown con estas seis tablas:

1. **Sectores:** `nombre | planta | piso_z / techo_z | gravedad | líquido | notas (rampa, cielo)`
2. **Portales:** `nombre | clase (estructural / especial) | une (A ↔ B) | umbral | permisos | tapado / rompible | destinos si es redirigible`
3. **Espejos:** `pared | sector | qué se ve en él | vistas que suma`
4. **Sólidos y lo que se mueve:** `nombre | tipo (mueble / puerta / elevador / tren / muro) | sectores que cruza | dispositivo (movedor / riel) | al topar (para / regresa / aplasta)`
5. **Cables y dispositivos:** `dispositivo | motor o juego | sector | lee | escribe | qué pasa si se fuerza su cable`
6. **Luz y sigilo:** `grupo de luz | lámparas | sectores | encendido al empezar | pared rompible ligada | para qué (sigilo / ambiente / alerta)`

Al final de la ficha, una lista de **lo que el boceto usa y no está firme**.

### C. Revisión antes de cerrar un boceto

- [ ] ¿Cada sector y cada portal que algo usa tienen nombre fijo único?
- [ ] ¿Nada pide lo de la sección 5?
- [ ] ¿Las vistas a la vez no pasan de 4 niveles ni de 64 en total?
- [ ] ¿Las puertas redirigibles están marcadas y tienen sus destinos escritos?
- [ ] ¿Los pasillos miden al menos 0.6 m, los escalones sin salto como máximo 0.5 m y
      los techos dejan pasar 1.7 m donde hay que caminar de pie?
- [ ] ¿Las sombras del sigilo salen de lámparas fijas, y cada sombra útil es su propio
      sector?
- [ ] ¿Cámaras, torretas, guardias y alarmas están marcadas como [del juego]?
- [ ] ¿Ninguna pared ni sólido se mueve a más de 18 m/s?
- [ ] ¿La ficha lista lo que está por aprobar o sin probar?

### D. Reglas de diseño del juego (no del motor)

No salen de los documentos del motor. Son propuestas para el juego, y se pueden cambiar:

- Cada cuarto importante ofrece al menos dos maneras de resolverse: cables, sigilo,
  paredes rompibles o rutas. La visión habla de tres estilos de juego por cuarto, y el
  diseño avisa que eso es mucho diseño de niveles.
- Habrá niveles pensados para sigilo total, pero el sigilo no es obligatorio siempre
  (`vision.md`).

---

## Qué cambió de la 0.1 a la 0.2

- Marcas de firmeza: casi todo está por aprobar, y la luz está sin probar.
- Los campos `user_` de UDB están sin confirmar y hay plan B.
- Cámaras, torretas y guardias son del juego. Se listan los nueve dispositivos del
  motor.
- El espejo es una pared marcada, no un portal. Rompible es un estado, no una clase.
- Al límite de 4 niveles se suman las 64 vistas en total.
- Gravedad: la fuerza se puede cambiar, no es solo normal, cero o invertida.
- Hackear (forzar un cable) y el tiempo lento son dos cosas.
- Pixelado o suave lo elige cada material, no el estilo.
- Los sólidos son cajas rectangulares.
- Se agregan las medidas del cuerpo, el límite de 18 m/s, el umbral de los portales, la
  claridad por sector y la tabla de espejos.
- La regla de «dos soluciones por cuarto» pasa a reglas del juego.
