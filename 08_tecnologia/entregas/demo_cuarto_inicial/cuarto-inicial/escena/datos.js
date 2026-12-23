// Datos del cuarto inicial. Es la ÚNICA fuente: de aquí salen la escena, la
// mini-planta y la ficha técnica.
//
// Coordenadas del motor: x al este, y al norte, z hacia arriba, en metros.
// El centro del cuarto es (0, 0). Los ángulos (giro) van en grados, contra el reloj
// visto desde arriba, como en matemáticas.
//
// fuente: de dónde sale cada dato.
//   planta   = mini-planta de 05-lineas-y-planta.jpg (celda = 2.4 m)
//   final    = 03-entrada-final.jpg o 04-escritorio-final.jpg
//   supuesto = no se ve en ninguna referencia; se ajusta con el calco y se anota
//
// Decisión del usuario (2026-12-15): si la planta y la final chocan, manda la final.
// Las medidas de la final salen de calibracion/ (cámara fija + rayo a un plano).

export const CUARTO = {
  nombre: 'cuarto_inicial',
  mitad: 2.4,            // de -2.4 a 2.4 en x y en y
  piso: 0,
  techo: 2.5,
  fuente: 'planta (4.8 × 4.8 m); calco de la final (techo: la tira LED de arriba cae entre 2.37 y 2.53 m; usuario: cuarto normal, 2.5 m)',
};

// Hueco en la pared norte. En el motor sería un portal hacia un sector de afuera, o
// una pared con textura: está en la lista de preguntas.
export const VENTANA = {
  pared: 'norte', u0: -0.92, u1: 0.88, z0: 1.2, z1: 2.12,
  fuente: 'final: ancho y arriba (calibración de entrada); abajo (calibración del escritorio: 1.2; desde la entrada salía 1.0, sospecha: tapado por los monitores)',
};

// La ciudad que se ve por la ventana: planos con PNG a distintas distancias detrás de
// la pared norte (el truco de sprites que pidió el usuario, sin portal). Al moverse,
// cada capa se desplaza distinto (paralaje). Los PNG se generan con
// «node herramientas/capturar.mjs ciudad» y se pueden cambiar por arte hecho a mano.
// d = metros detrás de la ventana; z0..z1 = alto que cubre, con el piso del cuarto en 0;
// ancho = metros a lo ancho; px = ancho del PNG.
export const CIUDAD = {
  calle: -13,  // el cuarto está en un quinto piso (usuario 2026-12-16: confirmado)
  fuente: 'usuario: ciudad de noche con lluvia, varias capas PNG; letreros en inglés, publicidad, neón y casas (2026-12-16); referencia de ambiente 03 y 04',
  capas: [
    { nombre: 'cielo', d: 600, ancho: 2700, z0: -260, z1: 420, px: 2048 },
    { nombre: 'lejanos', d: 220, ancho: 980, z0: -100, z1: 75, px: 4096 },
    { nombre: 'medios', d: 70, ancho: 320, z0: -34, z1: 32, px: 4096 },
    { nombre: 'cercanos', d: 22, ancho: 104, z0: -13, z1: 14, px: 4096 },
  ],
};

// Lluvia (js/lluvia.js). Usuario (2026-12-16): lluvia constante, que se note sin tapar la
// ciudad. Las medidas son propuesta. Afuera, capas planas de hilos como las de la ciudad:
// d = metros detrás de la ventana; cuadro = metros que mide un cuadro de la textura;
// largo = metros de cada hilo (la lluvia cae a unos 9 m/s y se ve como raya);
// alfa y grosor (px del cuadro de 512) = qué tanto se nota.
// En el vidrio: radio de las gotas en metros, cuántas quietas y cuántas escurren.
export const LLUVIA = {
  fuente: 'usuario: lluvia constante (2026-12-16); medidas propuestas',
  viento: 8,  // grados que se ladea la lluvia
  capas: [
    { nombre: 'lejos', d: 20, cuadro: 8, hilos: 140, largo: [1.2, 2.4], velocidad: 9, alfa: 0.22, grosor: 1.2 },
    { nombre: 'cerca', d: 4, cuadro: 2, hilos: 60, largo: [0.35, 0.7], velocidad: 9, alfa: 0.32, grosor: 1.6 },
  ],
  vidrio: { separacion: 0.03, px: 1024, tinte: 0.10, quietas: 420, escurren: 16, radio: [0.002, 0.005], rastro: [0.08, 0.3] },
};

// Rayo (js/rayo.js). Usuario: «en algún momento cae un rayo» (2026-12-16); cae con una tecla,
// para probarlo (2026-12-17). Los tiempos y las medidas son propuesta.
// destellos = [segundo desde que cae, fuerza de 0 a 1]: un rayo de verdad parpadea de 2 a 4
// veces en menos de un segundo. Cada destello sube en 'sube' segundos y se apaga con 'apaga'.
// cielo: la nube se queda encendida un poco más que el rayo.
// silueta: dónde se ve el rayo, en metros, como la ciudad (d = detrás de la ventana). El
// primero cae en x; los siguientes, al azar dentro de 'azar'.
// luz: el foco frío que entra por la ventana. desde = de dónde viene (este, norte, arriba);
// distancia = metros desde el centro de la ventana; abertura en grados; no se apaga con la
// distancia (viene de lejos). relleno = la luz que rebota en el marco, sin sombra.
export const RAYO = {
  fuente: 'usuario: un rayo en algún momento (2026-12-16), con tecla para probar (2026-12-17); tiempos y medidas propuestos',
  tecla: ' ',
  destellos: [[0, 1], [0.11, 0.45], [0.19, 0.85], [0.42, 0.3]],
  sube: 0.015, apaga: 0.06,
  cielo: { fuerza: 0.35, apaga: 0.4 },
  silueta: { d: 400, x: 40, ancho: 140, z0: -15, z1: 280, azar: [-120, 140] },
  luz: { color: '#c8d2ff', intensidad: 30, desde: [0.12, 1, 0.5], distancia: 25, abertura: 6, penumbra: 0.3, relleno: 3 },
};

// pisable: true = el jugador puede subirse caminando (usuario: solo la cama).
// clase: cómo sería en el motor.
//   solido      caja que choca (contorno rectangular + altura)
//   piezas      partes que giran por separado
//   malla       voxel o malla pequeña; no hace falta que choque
//   plano_pared plano fijo sobre una pared (pared, u0..u1 a lo largo, z0..z1)
//   plano_piso  plano fijo sobre el piso
//   sprite      mira a la cámara
// techo: true = cuelga del techo; la vista de planta lo oculta.
export const COSAS = [
  // --- Escritorio y lo de encima
  { nombre: 'escritorio', clase: 'solido', x: -0.115, y: 1.82, ancho: 2.45, largo: 0.78, alto: 0.75, fuente: 'final (calibración de entrada): lado izq; planta: lado der (tapado por la silla) y fondo', nota: 'Tablero. Patas, cajonera y tira LED en fase 2' },
  { nombre: 'crt_verde', clase: 'malla', x: -0.97, y: 2.15, z: 0.75, ancho: 0.47, largo: 0.42, alto: 0.40, giro: -14, fuente: 'final (calibración del escritorio): frente y giro; supuesto: fondo', nota: 'Pantalla verde' },
  { nombre: 'crt_ambar', clase: 'malla', x: -0.85, y: 2.17, z: 1.15, ancho: 0.34, largo: 0.30, alto: 0.26, giro: -14, fuente: 'final (aprox.: queda arriba de los ojos y el rayo no lo corta)', nota: 'Encima del verde, corrido a la derecha' },
  { nombre: 'laptop', clase: 'piezas', x: -0.21, y: 1.72, z: 0.75, ancho: 0.34, largo: 0.24, alto: 0.22, fuente: 'final (lugar); usuario: tamaño real (14 pulgadas)', nota: 'Base y tapa; calcomanía 0x1F' },
  { nombre: 'monitor_vertical', clase: 'malla', x: 0.64, y: 2.10, z: 0.75, ancho: 0.30, largo: 0.10, alto: 0.50, giro: 10, fuente: 'final (calibración del escritorio)' },
  { nombre: 'monitor_ip', clase: 'malla', x: 0.22, y: 2.05, z: 0.75, ancho: 0.54, largo: 0.20, alto: 0.45, giro: -6, fuente: 'usuario: reemplaza a la consola de radio; posición confirmada (2026-12-16)', nota: 'Segundo monitor, 24 pulgadas, con direcciones IP' },
  { nombre: 'lampara_escritorio', clase: 'piezas', x: 0.96, y: 1.88, z: 0.75, ancho: 0.15, largo: 0.15, alto: 0.55, fuente: 'final (calibración del escritorio)' },
  { nombre: 'vaso_ramen', clase: 'sprite', x: -0.63, y: 1.62, z: 0.75, ancho: 0.10, alto: 0.15, fuente: 'final (calibración del escritorio)' },
  { nombre: 'taza', clase: 'sprite', x: -0.54, y: 1.72, z: 0.75, ancho: 0.09, alto: 0.10, fuente: 'final (calibración del escritorio)' },
  { nombre: 'lata_1', clase: 'sprite', x: -1.30, y: 2.06, z: 0.75, ancho: 0.07, alto: 0.12, fuente: 'final (calibración del escritorio)' },
  { nombre: 'lata_2', clase: 'sprite', x: 0.98, y: 2.04, z: 0.75, ancho: 0.07, alto: 0.12, fuente: 'final (calibración del escritorio)' },
  { nombre: 'frasco_rosa', clase: 'sprite', x: -0.52, y: 2.20, z: 0.75, ancho: 0.05, alto: 0.10, fuente: 'final (calibración del escritorio)' },
  { nombre: 'pcb_escritorio_1', clase: 'plano_piso', x: -0.68, y: 1.58, z: 0.75, ancho: 0.32, largo: 0.20, giro: 15, fuente: 'final (calibración del escritorio)', nota: 'Placa verde sobre el escritorio' },
  { nombre: 'pcb_escritorio_2', clase: 'plano_piso', x: 0.67, y: 1.58, z: 0.75, ancho: 0.25, largo: 0.18, giro: -20, fuente: 'final (calibración del escritorio)', nota: 'Placa verde sobre el escritorio' },
  { nombre: 'radiador', clase: 'solido', x: 0, y: 2.33, z: 0.12, ancho: 1.0, largo: 0.12, alto: 0.55, fuente: 'final (existe); supuesto (medidas)' },

  // --- Esquina noreste
  { nombre: 'rack', clase: 'solido', x: 1.62, y: 1.59, ancho: 0.70, largo: 0.60, alto: 1.22, giro: 8, fuente: 'final (calibración de entrada): frente y alto; supuesto: fondo', nota: 'Unas 8 bahías con LED. En la planta medía 1.65 m de alto' },
  { nombre: 'router', clase: 'malla', x: 1.62, y: 1.59, z: 1.22, ancho: 0.30, largo: 0.18, alto: 0.05, giro: 8, fuente: 'final' },
  { nombre: 'antenas', clase: 'sprite', giro: 8, x: 1.62, y: 1.59, z: 1.27, ancho: 0.22, alto: 0.20, fuente: 'planta' },
  { nombre: 'estanteria', clase: 'solido', x: 2.135, y: 0.165, ancho: 0.45, largo: 2.05, alto: 2.0, fuente: 'planta (contorno); supuesto (alto)', nota: '4 niveles; módulos con LED y libros' },

  // --- Centro
  { nombre: 'silla_root', clase: 'piezas', x: 0.67, y: 0.94, ancho: 0.60, largo: 0.60, alto: 1.25, giro: 25, fuente: 'final (calibración de entrada): base; el respaldo da 1.23 m, coincide', nota: 'Base de 5 patas, pistón, asiento y respaldo con «root»' },

  // --- Lado oeste
  { nombre: 'cama', clase: 'solido', pisable: true, x: -1.865, y: -0.69, ancho: 1.07, largo: 1.46, alto: 0.45, fuente: 'planta (contorno); supuesto (alto)', nota: 'Más baja que el escalón (0.5 m): se puede subir caminando' },
  { nombre: 'cabecera_caja', clase: 'solido', x: -1.865, y: 0.31, ancho: 1.07, largo: 0.48, alto: 0.55, fuente: 'planta', nota: 'Rectángulo al norte de la cama; qué es exactamente no se ve (sospecha: cabecera o caja)' },
  { nombre: 'caja_radio', clase: 'solido', x: -1.12, y: 0.38, ancho: 0.42, largo: 0.42, alto: 0.35, giro: 25, fuente: 'final (calibración de entrada) (aprox.: se corrió 0.2 m para no chocar con la cama)', nota: 'Caja con un radio encima. En la planta estaba al sur, junto a la cama' },
  { nombre: 'torre_pc', clase: 'solido', x: -1.72, y: 1.31, ancho: 0.24, largo: 0.48, alto: 0.48, giro: -25, fuente: 'final (calibración de entrada)', nota: 'Ventilador LED cian. En la planta estaba 0.56 m más al norte' },
  { nombre: 'bote_basura', clase: 'malla', x: -1.51, y: 1.60, ancho: 0.30, largo: 0.30, alto: 0.45, fuente: 'final (calibración de entrada)' },
  { nombre: 'rollo_cable', clase: 'sprite', x: -1.88, y: 1.04, ancho: 0.35, alto: 0.12, fuente: 'planta' },

  // --- Esquina sureste
  { nombre: 'cajas_sureste', clase: 'solido', x: 1.79, y: -1.335, ancho: 0.60, largo: 0.55, alto: 0.50, giro: 15, fuente: 'planta', nota: 'No aparece en las vistas 3D' },

  // --- En el piso
  { nombre: 'tapete', clase: 'plano_piso', x: 0.10, y: -0.08, ancho: 2.4, largo: 2.25, fuente: 'final (calibración de entrada): esquina noroeste; supuesto: el resto' },
  { nombre: 'teclado_suelo', clase: 'plano_piso', x: -0.70, y: 0.86, ancho: 0.45, largo: 0.15, giro: 20, fuente: 'final (calibración de entrada)' },
  { nombre: 'pcb_1', clase: 'plano_piso', x: -0.52, y: 1.09, ancho: 0.30, largo: 0.20, giro: -15, fuente: 'final (calibración de entrada)' },
  { nombre: 'pcb_2', clase: 'plano_piso', x: 1.33, y: 0.86, ancho: 0.20, largo: 0.30, giro: 20, fuente: 'final (calibración de entrada)' },
  { nombre: 'pcb_3', clase: 'plano_piso', x: -1.07, y: 0.16, ancho: 0.30, largo: 0.20, giro: 30, fuente: 'final (calibración de entrada)' },

  // --- Puerta (usuario: centrada en el sur, detrás del jugador, solo decoración)
  { nombre: 'puerta', clase: 'plano_pared', pared: 'sur', u0: -0.45, u1: 0.45, z0: 0, z1: 2.1, fuente: 'usuario (lugar); medida estándar 0.9 × 2.1 m', nota: 'No se abre' },
  { nombre: 'cerrojos', clase: 'malla', giro: 180, x: 0.36, y: -2.37, z: 0.95, ancho: 0.06, largo: 0.05, alto: 0.45, fuente: 'usuario', nota: 'Varios cerrojos, uno sobre otro' },
  { nombre: 'mirilla', clase: 'malla', giro: 180, x: 0, y: -2.38, z: 1.55, ancho: 0.04, largo: 0.03, alto: 0.04, fuente: 'usuario' },
  { nombre: 'luz_bajo_puerta', clase: 'plano_piso', x: 0, y: -2.30, ancho: 0.9, largo: 0.20, fuente: 'usuario', nota: 'Luz del pasillo que se cuela por abajo (fase de luz)' },

  // --- En las paredes
  { nombre: 'mural_ojo', clase: 'plano_pared', pared: 'oeste', u0: -1.5, u1: 2.08, z0: 0.28, z1: 2.03, fuente: 'final (calibración de entrada): fin norte y alturas; supuesto: inicio sur (sale de la imagen)', nota: 'En V2 aquí había un póster de calavera' },
  { nombre: 'poster_ouroboros', clase: 'plano_pared', pared: 'norte', u0: -2.01, u1: -1.25, z0: 0.89, z1: 1.93, fuente: 'final (calibración de entrada)' },
  { nombre: 'poster_calavera', clase: 'plano_pared', pared: 'norte', u0: 1.31, u1: 2.31, z0: 1.02, z1: 2.10, fuente: 'final (calibración de entrada)', nota: '«MEMENTO»; el rack lo tapa en parte' },
  { nombre: 'corcho', clase: 'plano_pared', pared: 'este', u0: 1.30, u1: 2.25, z0: 1.1, z1: 1.9, fuente: 'planta' },

  // --- Gadgets (usuario 2026-12-15: que se distingan; posiciones sin referencia, confirmadas el 2026-12-16)
  { nombre: 'multiherramienta', clase: 'malla', x: 0.12, y: 1.56, z: 0.75, ancho: 0.10, largo: 0.045, alto: 0.025, giro: 22, fuente: 'usuario: gadget de hacking de bolsillo', nota: 'Diseño original: carcasa blanca, pantalla naranja, cruceta' },
  { nombre: 'sdr_antena', clase: 'malla', x: 0.42, y: 1.66, z: 0.75, ancho: 0.10, largo: 0.04, alto: 0.38, giro: -10, fuente: 'usuario: gadgets con antenas', nota: 'Receptor de radio por USB con antena telescópica' },
  { nombre: 'wifi_antena', clase: 'malla', x: -0.48, y: 1.95, z: 0.75, ancho: 0.08, largo: 0.06, alto: 0.24, giro: 15, fuente: 'usuario: gadgets con antenas', nota: 'Adaptador wifi con antena grande' },
  { nombre: 'nas', clase: 'malla', x: 1.60, y: 1.50, z: 0.455, ancho: 0.22, largo: 0.24, alto: 0.20, giro: 8, fuente: 'usuario: el NAS', nota: 'Dentro del rack, en la repisa de en medio; 4 bahías con luces' },
  { nombre: 'usb_1', clase: 'malla', x: -0.02, y: 1.52, z: 0.75, ancho: 0.055, largo: 0.02, alto: 0.009, giro: 40, fuente: 'usuario: USB regadas', nota: '' },
  { nombre: 'usb_2', clase: 'malla', x: 0.30, y: 1.50, z: 0.75, ancho: 0.05, largo: 0.018, alto: 0.008, giro: -65, fuente: 'usuario: USB regadas', nota: '' },
  { nombre: 'usb_3', clase: 'malla', x: -0.30, y: 0.62, z: 0, ancho: 0.055, largo: 0.02, alto: 0.009, giro: 10, fuente: 'usuario: USB regadas', nota: 'En el suelo' },
  { nombre: 'cds', clase: 'malla', x: -0.45, y: 1.55, z: 0.75, ancho: 0.125, largo: 0.125, alto: 0.06, giro: 5, fuente: 'usuario: CDs', nota: 'Torre de discos con uno suelto' },
  { nombre: 'cd_suelo', clase: 'malla', x: 0.95, y: 0.35, z: 0, ancho: 0.12, largo: 0.12, alto: 0.002, fuente: 'usuario: CDs', nota: '' },
  { nombre: 'cables', clase: 'malla', forma: 'cables', x: 0, y: 0, z: 0, ancho: 0, largo: 0, alto: 0, fuente: 'usuario: cables regados', nota: 'Tubos de la orilla del escritorio al suelo, a la torre y al rack' },

  // --- Lo que brilla (la luz de cada uno se pone en js/luces.js)
  { nombre: 'tira_escritorio', clase: 'malla', brilla: '#ff2ad4', x: -0.115, y: 1.425, z: 0.70, ancho: 2.45, largo: 0.02, alto: 0.02, fuente: 'final', nota: 'Tira LED magenta en el borde de abajo del frente' },
  { nombre: 'neon_techo', clase: 'malla', brilla: '#4a5bff', techo: true, x: 0, y: 2.37, z: 2.42, ancho: 4.6, largo: 0.03, alto: 0.03, fuente: 'final', nota: 'Tira azul arriba de la pared norte' },
  { nombre: 'tubo_oeste', clase: 'malla', brilla: '#ff4a3a', techo: true, x: -2.37, y: 0.3, z: 2.30, ancho: 0.03, largo: 3.6, alto: 0.03, fuente: 'final', nota: 'Tubo rojo-cálido arriba del mural' },
  { nombre: 'persiana', clase: 'malla', forma: 'persiana', x: -0.02, y: 2.36, z: 1.2, ancho: 1.80, largo: 0.05, alto: 0.92, inclinacion: 12, fuente: 'usuario: tablillas con volumen; medidas de la ventana; usuario (2026-12-16): más abierta', nota: 'Tablillas de 4.5 cm. inclinacion = grados que gira cada tablilla (antes 30): menos es más abierta' },

  // --- Techo
  { nombre: 'viga_norte', clase: 'solido', techo: true, x: 0, y: 0.9, z: 2.28, ancho: 4.8, largo: 0.15, alto: 0.22, fuente: 'final (existe); supuesto (lugar)' },
  { nombre: 'viga_sur', clase: 'solido', techo: true, x: 0, y: -0.9, z: 2.28, ancho: 4.8, largo: 0.15, alto: 0.22, fuente: 'final (existe); supuesto (lugar)' },
  { nombre: 'ducto', clase: 'solido', techo: true, x: 2.18, y: 0, z: 2.20, ancho: 0.35, largo: 4.8, alto: 0.30, fuente: 'final (existe); supuesto (lugar)' },
  { nombre: 'ventilador', clase: 'piezas', techo: true, x: 0, y: 0, z: 2.15, ancho: 0.9, largo: 0.9, alto: 0.35, fuente: 'final (existe); supuesto (medidas)' },
  { nombre: 'lampara_techo', clase: 'malla', techo: true, x: -1.2, y: 0, z: 2.44, ancho: 0.15, largo: 1.2, alto: 0.06, fuente: 'final (existe); supuesto (lugar)', nota: 'Fluorescente' },
];

// Medidas de partida de un cuerpo, del contrato `cuerpos` (por aprobar).
export const CUERPO = { radio: 0.3, alto: 1.7, escalon: 0.5, ojos: 1.6 };
