# Prompt para seguir en una sesión nueva

Copia todo lo que está debajo de la línea.

---

Seguimos con el cuarto del hacker del prólogo (ENT-009, ligado a ART-001). Responde siempre en español.

**Antes de hacer nada, lee en este orden:**
1. `05_entornos_y_ui/entregas/ENT-009_cuarto/ficha_cuarto.md` (decisiones, descartes, medidas, cómo está hecho).
2. Rondas 30 a 42 de `05_entornos_y_ui/tickets/ENT-009.md`.
3. `05_entornos_y_ui/entregas/ENT-009_apagon.md` (teclas, tiempos, qué necesita el motor).
4. Mira `05_entornos_y_ui/entregas/ENT-009_apagon/recorrido.jpg`.

**Qué hay:** un prototipo web caminable en `05_entornos_y_ui/entregas/ENT-009_apagon/` (se abre con `abrir.bat`). Teclas: 1 luz, 2 apagón, 3 pasillo, 4 código, 5 pasillo otra vez, 6 retro con luz, 7 pasillo por última vez, 8 cascada, 9 binario. Orden: luz, apagón, código (en espejo y a oscuras), retro con luz, cascada, binario, conmutador.

**Ya aprobado o pedido por mí; no lo cambies:**
- Luz baja y natural, con fuentes visibles. La puerta como abre hoy: vista desde adentro, bisagra a la izquierda y perilla a la derecha.
- **Todo se compone según su etapa:** en código, todo está hecho de código; en binario, todo de 0 y 1 en verde, con cascada ligera, sobre todo en la lluvia. Incluye mural, portada, pantallas y ciudad. El mural ya no conserva sus colores, solo su dibujo.
- En código, al mirar algo aparece su interfaz: pestaña, ficha y barra de estado. Cada libro dice su título.
- Los dos cómics: "Who watches the dog?" (dálmata con antifaz, tomo con volumen detrás de dos libros acostados) y el lomo "The last thunder returns".
- Monitores en arco hacia la silla, con reflejo real del cuarto. Cable de la mirilla que sigue a la puerta sin cortarse.
- Rincón con chips derretidos, taladro y SSD perforada, directo en el piso. Sudadera en gancho, tenis de lona, mirilla casera y pantallita en el banquito.
- Fuera: banco de trabajo, herramientas colgadas, corcho, pósteres, neón, audífonos, patineta, cajas de cartón apiladas, etiquetas en los aparatos, conejo (por el momento) y cinemática inicial.
- Aún así, nada es canon.

**Sigue, una parte a la vez y con propuesta o boceto antes de construir:**
1. ~~Rack~~: construido (ronda 37). Transiciones y reloj: construidos (rondas 38 y 39). El pasillo nunca cambia de gráficos; solo su reloj se llena de binario. Sigue el paso del binario al nivel 1: propuesta en `02_direccion_de_arte/entregas/ART-001_transiciones.md`.
2. Lo que falta del escritorio: sobres, bocina sin micrófono y comandos reales en las pantallas.

**Te debo respuesta en:** si el cierre con el conmutador que enciende el nivel 1 se confirma; el choque 11:57 contra 03:17; el nombre de la ciudad. El resto está en la ficha.

**Reglas de trabajo:**
- En arte y escenas, primero la propuesta; construir tras mi visto bueno. Si te pido corregir algo concreto, corrígelo directo.
- Marca [PROPUESTA] y [SUPUESTO]. No escribas en `canon/` ni modifiques la demo original. No reveles que Owl es Kómori.
- Inspiración, no copia: sin logos, personajes ni portadas de otras obras. Comandos y herramientas de hacking reales. Sin lluvia de glifos estilo Matrix. Blanco frío para empresas, ámbar para personas.
- Nada tiene commit todavía. Muéstrame el mensaje antes de cada commit (en español, con el ID del ticket, sin Co-Authored-By ni mención de Claude) y no hagas push sin que lo pida. Antes del primer commit, decidamos qué hacer con las carpetas `capturas/`, que pesan unos 200 MB.
- No cierres mis programas ni mi copia abierta del prototipo.

**Al construir:**
- Un objeto nuevo necesita su renglón en `escena/datos.js` y en `js/apagon/nombres.js`; si falta el segundo, la carga se detiene y dice cuál. El enfoque se agrega en `CLAVES`, en `js/apagon/principal.js`.
- Pruebas, desde la carpeta del prototipo: `node herramientas/recorrer.mjs recorrido | vistas | etapas | cuarto | puerta | suave | rack | cascada | real | medir`. De dos en dos como máximo; `real` y `medir` van solas y sin nada más usando la GPU. Con más a la vez se cortan por tiempo y parecen completas: cuenta los "bien" (recorrido 32, vistas 13, etapas 13, cuarto 23, puerta 19, suave 4, rack 11, cascada 6, real 14; 135 en total).
- Para tomar fotos: `node herramientas/recorrer.mjs js archivo.js` corre un archivo en la página; si devuelve `toDataURL`, la guarda en `capturas/js.jpg`. `node herramientas/hoja.mjs salida.png captura1 captura2` junta capturas en una hoja.
- Míralas tú antes de enseñármelas y mide los ms por cuadro. Referencia en mi laptop (Intel UHD, 1920 × 1080): con luz 26 ms, código 26, binario 28; jugando, de 20 a 50 según qué tan ocupada esté. Falta medir conectada a la corriente.
- Al terminar cada parte, registra la ronda en ENT-009 (y ART-001 si toca el arte) y actualiza la ficha.

Empieza por leer los archivos, dime en pocas líneas dónde vamos y sigue con el paso del binario al nivel 1.
