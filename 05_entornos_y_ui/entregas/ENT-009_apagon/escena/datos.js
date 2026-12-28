import { DATOS_CIUDAD } from './ciudad_datos.js';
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
  { nombre: 'crt_verde', clase: 'malla', x: -0.96, y: 2.07, z: 0.75, ancho: 0.47, largo: 0.42, alto: 0.40, giro: 30, fuente: 'boceto etapas.svg, aprobado (2026-12-27): en arco, mira a la silla; antes, final (calibración del escritorio): frente y giro; supuesto: fondo', nota: 'Pantalla verde' },
  { nombre: 'crt_ambar', clase: 'malla', x: -0.975, y: 2.10, z: 1.15, ancho: 0.34, largo: 0.30, alto: 0.26, giro: 27, fuente: 'boceto etapas.svg, aprobado (2026-12-27); antes, final (aprox.: queda arriba de los ojos y el rayo no lo corta)', nota: 'Encima del verde, corrido a la derecha' },
  { nombre: 'laptop', clase: 'piezas', x: -0.27, y: 1.80, z: 0.75, ancho: 0.34, largo: 0.24, alto: 0.22, giro: 4, fuente: 'boceto etapas.svg, aprobado (2026-12-27); antes, final (lugar); usuario: tamaño real (14 pulgadas)', nota: 'Base y tapa; calcomanía 0x1F' },
  { nombre: 'monitor_vertical', clase: 'malla', x: 0.80, y: 2.00, z: 0.75, ancho: 0.30, largo: 0.10, alto: 0.50, giro: -27, fuente: 'boceto etapas.svg, aprobado (2026-12-27); antes, final (calibración del escritorio)' },
  { nombre: 'monitor_ip', clase: 'malla', x: 0.34, y: 2.12, z: 0.75, ancho: 0.58, largo: 0.20, alto: 0.46, giro: -9, fuente: 'boceto etapas.svg, aprobado (2026-12-27); antes, usuario: reemplaza a la consola de radio; posición confirmada (2026-12-16)', nota: 'Segundo monitor, 24 pulgadas, con direcciones IP' },
  { nombre: 'lampara_escritorio', clase: 'piezas', x: 1.02, y: 1.80, z: 0.75, ancho: 0.15, largo: 0.15, alto: 0.55, fuente: 'final (calibración del escritorio)' },
  { nombre: 'vaso_ramen', clase: 'sprite', x: -0.63, y: 1.62, z: 0.75, ancho: 0.10, alto: 0.15, fuente: 'final (calibración del escritorio)' },
  { nombre: 'taza', clase: 'sprite', x: -0.54, y: 1.72, z: 0.75, ancho: 0.09, alto: 0.10, fuente: 'final (calibración del escritorio)' },
  { nombre: 'lata_1', clase: 'sprite', x: -1.30, y: 2.06, z: 0.75, ancho: 0.07, alto: 0.12, fuente: 'final (calibración del escritorio)' },
  { nombre: 'lata_2', clase: 'sprite', x: 0.98, y: 2.04, z: 0.75, ancho: 0.07, alto: 0.12, fuente: 'final (calibración del escritorio)' },
  { nombre: 'frasco_rosa', clase: 'sprite', x: -0.44, y: 2.14, z: 0.75, ancho: 0.05, alto: 0.10, fuente: 'final (calibración del escritorio)' },
  { nombre: 'patito', clase: 'malla', x: -1.02, y: 2.13, z: 1.41, ancho: 0.08, largo: 0.07, alto: 0.08, giro: 330, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'radio_lora', clase: 'malla', x: 0.72, y: 2.27, z: 1.2, ancho: 0.12, largo: 0.06, alto: 0.19, giro: 0, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'En la ventana, donde agarra señal; con pila' },
  { nombre: 'planta', clase: 'malla', x: 0.52, y: 2.27, z: 1.2, ancho: 0.2, largo: 0.15, alto: 0.17, giro: 0, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'libros_escritorio', clase: 'malla', x: 0.66, y: 1.68, z: 0.751, ancho: 0.24, largo: 0.3, alto: 0.035, giro: 10, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'libro_cerraduras', clase: 'malla', x: 0.68, y: 1.69, z: 0.786, ancho: 0.2, largo: 0.26, alto: 0.02, giro: 16, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'vaso_lapices', clase: 'malla', x: 0.93, y: 1.66, z: 0.751, ancho: 0.08, largo: 0.08, alto: 0.17, giro: 0, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Entre las plumas hay una memoria USB' },
  { nombre: 'libreta', clase: 'malla', x: 0.24, y: 1.62, z: 0.751, ancho: 0.13, largo: 0.19, alto: 0.018, giro: -10, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'torre_pc', clase: 'solido', x: 0.80, y: 1.80, ancho: 0.24, largo: 0.48, alto: 0.48, fuente: 'boceto recamara.svg: se movió bajo el escritorio (2026-12-27)', nota: 'Ventilador LED cian' },
  { nombre: 'bote_basura', clase: 'malla', x: -0.45, y: 1.70, ancho: 0.30, largo: 0.30, alto: 0.45, fuente: 'boceto recamara.svg: se movió bajo el escritorio (2026-12-27)' },
  { nombre: 'rollo_cable', clase: 'sprite', x: -0.02, y: 1.98, ancho: 0.35, alto: 0.12, fuente: 'boceto recamara.svg: se movió bajo el escritorio (2026-12-27)' },
  { nombre: 'radiador', clase: 'solido', x: 0, y: 2.33, z: 0.12, ancho: 1.0, largo: 0.12, alto: 0.55, fuente: 'final (existe); supuesto (medidas)' },

  // --- Esquina noreste
  { nombre: 'rack', clase: 'solido', x: 1.62, y: 1.59, ancho: 0.70, largo: 0.60, alto: 1.22, giro: 8, fuente: 'boceto rack.jpg, aprobado (2026-12-27)', nota: 'Lámina gris: batería, NAS y Raspberry Pi, servidores y conmutador de red. El NAS va adentro' },
  { nombre: 'router', clase: 'malla', x: 1.62, y: 1.59, z: 1.22, ancho: 0.30, largo: 0.18, alto: 0.05, giro: 8, fuente: 'final' },
  { nombre: 'antenas', clase: 'sprite', giro: 8, x: 1.62, y: 1.59, z: 1.27, ancho: 0.22, alto: 0.20, fuente: 'planta' },

  { nombre: 'estanteria', clase: 'solido', x: 2.18, y: 0.165, z: 0, ancho: 0.42, largo: 2.05, alto: 2, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Librero de madera; el cómic va al fondo, medio tapado' },
  { nombre: 'cuatro_antenas', clase: 'malla', x: 2.05, y: 0.46, z: 1.995, ancho: 0.09, largo: 0.24, alto: 0.19, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Solo se ven las puntas; con pila' },
  { nombre: 'caja_zapatos', clase: 'malla', x: 2.09, y: 0.76, z: 1.995, ancho: 0.21, largo: 0.35, alto: 0.145, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },

  // --- Centro
  { nombre: 'silla_root', clase: 'piezas', x: 0.67, y: 0.94, ancho: 0.60, largo: 0.60, alto: 1.25, giro: 25, fuente: 'final (calibración de entrada): base; el respaldo da 1.23 m, coincide', nota: 'Base de 5 patas, pistón, asiento y respaldo con «root»' },

  // --- Lado oeste: cama y buró. giro 180 = la misma orientación del boceto
  { nombre: 'cama', clase: 'solido', pisable: true, x: -1.865, y: -0.69, z: 0, ancho: 1.07, largo: 1.46, alto: 0.45, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Más baja que el escalón (0.5 m): se puede subir caminando' },
  { nombre: 'buro', clase: 'solido', x: -1.92, y: 0.31, z: 0, ancho: 0.9, largo: 0.44, alto: 0.5, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'lampara_buro', clase: 'malla', x: -2.2, y: 0.36, z: 0.501, ancho: 0.18, largo: 0.18, alto: 0.32, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Se apaga con la luz' },
  { nombre: 'taza_buro', clase: 'malla', x: -1.95, y: 0.2, z: 0.501, ancho: 0.1, largo: 0.08, alto: 0.09, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'telefono', clase: 'malla', x: -1.74, y: 0.17, z: 0.501, ancho: 0.075, largo: 0.15, alto: 0.009, giro: 260, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'libro_cama', clase: 'malla', x: -1.95, y: -0.85, z: 0.47, ancho: 0.2, largo: 0.28, alto: 0.02, giro: 200, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'THE POLITE INTRUDER' },
  { nombre: 'de_bolsillo', clase: 'malla', x: -1.52, y: -0.13, z: 0.392, ancho: 0.13, largo: 0.06, alto: 0.03, giro: 298, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Se asoma bajo la almohada; con pila' },

  // --- El rincón: así borra lo que no quiere que nadie encuentre
  { nombre: 'taladro', clase: 'malla', x: -1.93, y: 1.66, z: 0, ancho: 0.35, largo: 0.28, alto: 0.08, giro: 190, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'disco_perforado', clase: 'malla', x: -1.52, y: 1.72, z: 0, ancho: 0.14, largo: 0.1, alto: 0.016, giro: 10, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Enfoque automático' },
  { nombre: 'memoria_quemada', clase: 'malla', x: -1.8, y: 1.17, z: 0, ancho: 0.17, largo: 0.06, alto: 0.02, giro: 338, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'chip_quemado_1', clase: 'malla', x: -1.72, y: 1.42, z: 0, ancho: 0.14, largo: 0.10560000000000001, alto: 0.012, giro: 25, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'chip_quemado_2', clase: 'malla', x: -1.42, y: 1.47, z: 0, ancho: 0.2, largo: 0.0736, alto: 0.012, giro: -28, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'chip_quemado_3', clase: 'malla', x: -1.52, y: 1.22, z: 0, ancho: 0.128, largo: 0.096, alto: 0.012, giro: 70, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },

  // --- Pared sur: ropa, mochila y la mirilla casera
  { nombre: 'cesto_ropa', clase: 'solido', x: 2.05, y: -2.05, z: 0, ancho: 0.42, largo: 0.42, alto: 0.55, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'sudadera', clase: 'malla', x: 1.48, y: 0, z: 1.62, ancho: 0.7, largo: 0.1, alto: 0.95, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Cuelga de un gancho de madera' },
  { nombre: 'tenis_lona', clase: 'malla', x: -0.76, y: -2.2, z: 0, ancho: 0.27, largo: 0.33, alto: 0.19, giro: 185, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'mochila', clase: 'solido', x: -1.2, y: -2.2, z: 0, ancho: 0.36, largo: 0.24, alto: 0.5, giro: 188, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'detector_wifi', clase: 'malla', x: -1.26, y: -2.04, z: 0.12, ancho: 0.075, largo: 0.03, alto: 0.05, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Cuelga de la mochila; con pila' },
  { nombre: 'correa_detector', clase: 'malla', x: -1.26, y: -2.04, z: 0.12, ancho: 0.01, largo: 0.02, alto: 0.08, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: '' },
  { nombre: 'banquito', clase: 'solido', x: 0.92, y: -2.12, z: 0, ancho: 0.36, largo: 0.3, alto: 0.47, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Fuera de lo que barre la hoja' },
  { nombre: 'pantallita', clase: 'malla', x: 0.92, y: -2.14, z: 0.478, ancho: 0.26, largo: 0.1, alto: 0.2, giro: 186, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'El pasillo en vivo; con pila. Enfoque automático' },
  { nombre: 'placa_mirilla', clase: 'malla', x: 0.92, y: -2.12, z: 0.471, ancho: 0.32, largo: 0.2, alto: 0.06, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Computadora de placa y batería' },
  { nombre: 'cable_mirilla', clase: 'malla', forma: 'cables', x: 0, y: 0, z: 0, ancho: 0, largo: 0, alto: 0, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'De la bisagra al banquito' },



  // --- En el piso
  { nombre: 'tapete', clase: 'plano_piso', x: 0.10, y: -0.08, ancho: 2.4, largo: 2.25, fuente: 'final (calibración de entrada): esquina noroeste; supuesto: el resto' },
  { nombre: 'teclado_suelo', clase: 'plano_piso', x: -0.70, y: 0.86, ancho: 0.45, largo: 0.15, giro: 20, fuente: 'final (calibración de entrada)' },
  { nombre: 'pcb_1', clase: 'plano_piso', x: -0.52, y: 1.09, ancho: 0.30, largo: 0.20, giro: -15, fuente: 'final (calibración de entrada)' },
  { nombre: 'pcb_2', clase: 'plano_piso', x: 1.33, y: 0.86, ancho: 0.20, largo: 0.30, giro: 20, fuente: 'final (calibración de entrada)' },
  { nombre: 'pcb_3', clase: 'plano_piso', x: -1.07, y: 0.16, ancho: 0.30, largo: 0.20, giro: 30, fuente: 'final (calibración de entrada)' },

  // --- Puerta (usuario: centrada en el sur, detrás del jugador, solo decoración)
  { nombre: 'puerta', clase: 'plano_pared', pared: 'sur', u0: -0.45, u1: 0.45, z0: 0, z1: 2.1, fuente: 'usuario (lugar); medida estándar 0.9 × 2.1 m', nota: 'No se abre' },
  { nombre: 'cerrojos', clase: 'malla', giro: 180, x: -0.36, y: -2.37, z: 0.95, ancho: 0.06, largo: 0.05, alto: 0.45, fuente: 'usuario', nota: 'Varios cerrojos, uno sobre otro' },
  { nombre: 'mirilla', clase: 'malla', forma: 'puerta', x: 0, y: -2.372, z: 0, ancho: 0.9, largo: 0.05, alto: 0.6, giro: 180, fuente: 'boceto recamara.svg, aprobado (2026-12-27)', nota: 'Cámara casera pegada al ojo de la puerta; gira con la hoja' },
  { nombre: 'luz_bajo_puerta', clase: 'plano_piso', x: 0, y: -2.30, ancho: 0.9, largo: 0.20, fuente: 'usuario', nota: 'Luz del pasillo que se cuela por abajo (fase de luz)' },

  // --- En las paredes
  { nombre: 'mural_ojo', clase: 'plano_pared', pared: 'oeste', u0: -1.5, u1: 2.08, z0: 0.28, z1: 2.03, fuente: 'final (calibración de entrada): fin norte y alturas; supuesto: inicio sur (sale de la imagen)', nota: 'En V2 aquí había un póster de calavera' },

  // --- Gadgets (usuario 2026-12-15: que se distingan; posiciones sin referencia, confirmadas el 2026-12-16)
  { nombre: 'pantalla_bateria', clase: 'malla', x: 1.5014, y: 1.3086, z: 0.1331, ancho: 0.1638, largo: 0.001, alto: 0.1026, giro: 8, fuente: 'boceto rack.jpg, aprobado (2026-12-27)', nota: 'En la batería del rack; cuenta 3, 2, 1 y 0 minutos según la etapa' },
  { nombre: 'usb_1', clase: 'malla', x: -0.02, y: 1.52, z: 0.75, ancho: 0.055, largo: 0.02, alto: 0.009, giro: 40, fuente: 'usuario: USB regadas', nota: '' },
  { nombre: 'usb_2', clase: 'malla', x: 0.42, y: 1.49, z: 0.75, ancho: 0.05, largo: 0.018, alto: 0.008, giro: -65, fuente: 'usuario: USB regadas', nota: '' },
  { nombre: 'usb_3', clase: 'malla', x: -0.30, y: 0.62, z: 0, ancho: 0.055, largo: 0.02, alto: 0.009, giro: 10, fuente: 'usuario: USB regadas', nota: 'En el suelo' },
  { nombre: 'cds', clase: 'malla', x: -0.45, y: 1.55, z: 0.75, ancho: 0.125, largo: 0.125, alto: 0.06, giro: 5, fuente: 'usuario: CDs', nota: 'Torre de discos con uno suelto' },
  { nombre: 'cd_suelo', clase: 'malla', x: 0.95, y: 0.35, z: 0, ancho: 0.12, largo: 0.12, alto: 0.002, fuente: 'usuario: CDs', nota: '' },
  { nombre: 'cables', clase: 'malla', forma: 'cables', x: 0, y: 0, z: 0, ancho: 0, largo: 0, alto: 0, fuente: 'usuario: cables regados', nota: 'Tubos de la orilla del escritorio al suelo, a la torre y al rack' },

  // --- Lo que brilla (la luz de cada uno se pone en js/luces.js)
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

// La ciudad del prototipo usa siete planos en lugar de los cuatro de la demo (los escribe herramientas/ciudad.mjs)
CIUDAD.capas = DATOS_CIUDAD.planos;
