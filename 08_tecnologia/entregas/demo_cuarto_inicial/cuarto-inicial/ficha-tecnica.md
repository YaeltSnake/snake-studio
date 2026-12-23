# Ficha técnica: cuarto inicial

**Se genera** con `node herramientas/ficha.mjs` desde `escena/datos.js`. No se edita a mano:
se cambian los datos y se vuelve a generar.

Coordenadas del motor: x al este, y al norte, z hacia arriba, en metros; el centro del
cuarto es (0, 0). Marcas como en la guía: **[firme]**, **[por aprobar]**, **[sin probar]** y
**[del juego]**.

## 1. Sectores

| nombre | planta | piso_z / techo_z | gravedad | líquido | notas |
|---|---|---|---|---|---|
| cuarto_inicial | 0 | 0.00 / 2.50 | normal | no | Cuarto del jugador, donde empieza; sin sigilo. 4.8 × 4.8 m, 8 muros de 2.4 m. Techo: planta (4.8 × 4.8 m); calco de la final (techo: la tira LED de arriba cae entre 2.37 y 2.53 m; usuario: cuarto normal, 2.5 m) |

## 2. Portales

Ninguno.

- **Ventana** (x -0.92 a 0.88, z 1.2 a 2.12): afuera no hay nada. La ciudad de noche
  con lluvia es un truco: varias capas de PNG detrás de la persiana de tablillas con volumen
  (decisión del usuario).
- **Puerta:** centrada en la pared sur, detrás del jugador. Solo decoración: no se abre
  ni lleva a ningún lado (decisión del usuario).

## 3. Espejos

Ninguno.

## 4. Sólidos y lo que se mueve

| nombre | clase | centro (x, y) | ancho × largo × alto | z base | giro | se mueve |
|---|---|---|---|---|---|---|
| escritorio | sólido [por aprobar] | -0.12, 1.82 | 2.45 × 0.78 × 0.75 | 0.00 | 0° | no |
| laptop | piezas [por aprobar] | -0.21, 1.72 | 0.34 × 0.24 × 0.22 | 0.75 | 0° | no |
| lampara_escritorio | piezas [por aprobar] | 0.96, 1.88 | 0.15 × 0.15 × 0.55 | 0.75 | 0° | no |
| radiador | sólido [por aprobar] | 0.00, 2.33 | 1.00 × 0.12 × 0.55 | 0.12 | 0° | no |
| rack | sólido [por aprobar] | 1.62, 1.59 | 0.70 × 0.60 × 1.22 | 0.00 | 8° | no |
| estanteria | sólido [por aprobar] | 2.13, 0.17 | 0.45 × 2.05 × 2.00 | 0.00 | 0° | no |
| silla_root | piezas [por aprobar] | 0.67, 0.94 | 0.60 × 0.60 × 1.25 | 0.00 | 25° | gira y rueda (por decidir) |
| cama | sólido [por aprobar] | -1.86, -0.69 | 1.07 × 1.46 × 0.45 | 0.00 | 0° | no |
| cabecera_caja | sólido [por aprobar] | -1.86, 0.31 | 1.07 × 0.48 × 0.55 | 0.00 | 0° | no |
| caja_radio | sólido [por aprobar] | -1.12, 0.38 | 0.42 × 0.42 × 0.35 | 0.00 | 25° | no |
| torre_pc | sólido [por aprobar] | -1.72, 1.31 | 0.24 × 0.48 × 0.48 | 0.00 | -25° | no |
| cajas_sureste | sólido [por aprobar] | 1.79, -1.33 | 0.60 × 0.55 × 0.50 | 0.00 | 15° | no |
| viga_norte | sólido [por aprobar] | 0.00, 0.90 | 4.80 × 0.15 × 0.22 | 2.28 | 0° | no |
| viga_sur | sólido [por aprobar] | 0.00, -0.90 | 4.80 × 0.15 × 0.22 | 2.28 | 0° | no |
| ducto | sólido [por aprobar] | 2.18, 0.00 | 0.35 × 4.80 × 0.30 | 2.20 | 0° | no |
| ventilador | piezas [por aprobar] | 0.00, 0.00 | 0.90 × 0.90 × 0.35 | 2.15 | 0° | gira (cosmético) |

## 5. Cables y dispositivos

Ninguno todavía. En la fase 4 se proponen los grupos de luz y quién los enciende. La
cinemática y los avisos `[E]` y `[WASD]` son **[del juego]**.

## 6. Luz y sigilo

Sin sigilo en este cuarto (decisión del usuario). La luz es de ambiente y se define en su
fase. Grupos candidatos, vistos en la imagen final: tira magenta del escritorio, monitores
(verde, ámbar, IP), neón azul del techo, tubo cálido de la pared oeste, lámpara articulada,
mural, luz bajo la puerta y el rayo de la tormenta. **[sin probar]**

## 7. Todo lo demás

| nombre | clase | dónde | medidas | fuente |
|---|---|---|---|---|
| crt_verde | malla | -0.97, 2.15, z 0.75 | 0.47 × 0.42 × 0.40 | final (calibración del escritorio): frente y giro; supuesto: fondo |
| crt_ambar | malla | -0.85, 2.17, z 1.15 | 0.34 × 0.30 × 0.26 | final (aprox.: queda arriba de los ojos y el rayo no lo corta) |
| monitor_vertical | malla | 0.64, 2.10, z 0.75 | 0.30 × 0.10 × 0.50 | final (calibración del escritorio) |
| monitor_ip | malla | 0.22, 2.05, z 0.75 | 0.54 × 0.20 × 0.45 | usuario: reemplaza a la consola de radio; posición confirmada (2026-12-16) |
| vaso_ramen | sprite | -0.63, 1.62, z 0.75 | 0.10 × 0.15 | final (calibración del escritorio) |
| taza | sprite | -0.54, 1.72, z 0.75 | 0.09 × 0.10 | final (calibración del escritorio) |
| lata_1 | sprite | -1.30, 2.06, z 0.75 | 0.07 × 0.12 | final (calibración del escritorio) |
| lata_2 | sprite | 0.98, 2.04, z 0.75 | 0.07 × 0.12 | final (calibración del escritorio) |
| frasco_rosa | sprite | -0.52, 2.20, z 0.75 | 0.05 × 0.10 | final (calibración del escritorio) |
| pcb_escritorio_1 | plano_piso | -0.68, 1.58, z 0.75 | 0.32 × 0.20 | final (calibración del escritorio) |
| pcb_escritorio_2 | plano_piso | 0.67, 1.58, z 0.75 | 0.25 × 0.18 | final (calibración del escritorio) |
| router | malla | 1.62, 1.59, z 1.22 | 0.30 × 0.18 × 0.05 | final |
| antenas | sprite | 1.62, 1.59, z 1.27 | 0.22 × 0.20 | planta |
| bote_basura | malla | -1.51, 1.60 | 0.30 × 0.30 × 0.45 | final (calibración de entrada) |
| rollo_cable | sprite | -1.88, 1.04 | 0.35 × 0.12 | planta |
| tapete | plano_piso | 0.10, -0.08 | 2.40 × 2.25 | final (calibración de entrada): esquina noroeste; supuesto: el resto |
| teclado_suelo | plano_piso | -0.70, 0.86 | 0.45 × 0.15 | final (calibración de entrada) |
| pcb_1 | plano_piso | -0.52, 1.09 | 0.30 × 0.20 | final (calibración de entrada) |
| pcb_2 | plano_piso | 1.33, 0.86 | 0.20 × 0.30 | final (calibración de entrada) |
| pcb_3 | plano_piso | -1.07, 0.16 | 0.30 × 0.20 | final (calibración de entrada) |
| puerta | plano_pared | pared sur, -0.45 a 0.45 | z 0 a 2.1 | usuario (lugar); medida estándar 0.9 × 2.1 m |
| cerrojos | malla | 0.36, -2.37, z 0.95 | 0.06 × 0.05 × 0.45 | usuario |
| mirilla | malla | 0.00, -2.38, z 1.55 | 0.04 × 0.03 × 0.04 | usuario |
| luz_bajo_puerta | plano_piso | 0.00, -2.30 | 0.90 × 0.20 | usuario |
| mural_ojo | plano_pared | pared oeste, -1.5 a 2.08 | z 0.28 a 2.03 | final (calibración de entrada): fin norte y alturas; supuesto: inicio sur (sale de la imagen) |
| poster_ouroboros | plano_pared | pared norte, -2.01 a -1.25 | z 0.89 a 1.93 | final (calibración de entrada) |
| poster_calavera | plano_pared | pared norte, 1.31 a 2.31 | z 1.02 a 2.1 | final (calibración de entrada) |
| corcho | plano_pared | pared este, 1.3 a 2.25 | z 1.1 a 1.9 | planta |
| multiherramienta | malla | 0.12, 1.56, z 0.75 | 0.10 × 0.04 × 0.03 | usuario: gadget de hacking de bolsillo |
| sdr_antena | malla | 0.42, 1.66, z 0.75 | 0.10 × 0.04 × 0.38 | usuario: gadgets con antenas |
| wifi_antena | malla | -0.48, 1.95, z 0.75 | 0.08 × 0.06 × 0.24 | usuario: gadgets con antenas |
| nas | malla | 1.60, 1.50, z 0.46 | 0.22 × 0.24 × 0.20 | usuario: el NAS |
| usb_1 | malla | -0.02, 1.52, z 0.75 | 0.06 × 0.02 × 0.01 | usuario: USB regadas |
| usb_2 | malla | 0.30, 1.50, z 0.75 | 0.05 × 0.02 × 0.01 | usuario: USB regadas |
| usb_3 | malla | -0.30, 0.62 | 0.06 × 0.02 × 0.01 | usuario: USB regadas |
| cds | malla | -0.45, 1.55, z 0.75 | 0.13 × 0.13 × 0.06 | usuario: CDs |
| cd_suelo | malla | 0.95, 0.35 | 0.12 × 0.12 × 0.00 | usuario: CDs |
| cables | malla | 0.00, 0.00 | 0.00 × 0.00 | usuario: cables regados |
| tira_escritorio | malla | -0.12, 1.43, z 0.70 | 2.45 × 0.02 × 0.02 | final |
| neon_techo | malla | 0.00, 2.37, z 2.42 | 4.60 × 0.03 × 0.03 | final |
| tubo_oeste | malla | -2.37, 0.30, z 2.30 | 0.03 × 3.60 × 0.03 | final |
| persiana | malla | -0.02, 2.36, z 1.20 | 1.80 × 0.05 × 0.92 | usuario: tablillas con volumen; medidas de la ventana; usuario (2026-12-16): más abierta |
| lampara_techo | malla | -1.20, 0.00, z 2.44 | 0.15 × 1.20 × 0.06 | final (existe); supuesto (lugar) |

## 8. Revisión de medidas

Cuerpo de partida (contrato `cuerpos`, **[por aprobar]**): radio 0.3 m, alto 1.7 m,
escalón 0.5 m. Estorba lo que está en el piso y pasa del escalón. Desde la entrada
(0, -1.9), el paso más angosto hasta cada lugar:

| hasta | paso más angosto | ¿cabe? (≥ 0.6 m) |
|---|---|---|
| silla del escritorio (frente a la laptop) | 0.64 m | sí |
| frente al mural | 0.70 m | sí |
| frente a la estantería | 0.72 m | sí |
| frente al rack | 0.68 m | sí |
| esquina sureste (cajas) | 0.70 m | sí |

- Se calcula de dos maneras, el camino más ancho y una búsqueda por radio con relleno simple: **coinciden** en todos los casos.
- Control: con un muro que cierra el cuarto por la mitad, la revisión debe decir que no cabe (`node herramientas/ficha.mjs --control`).
- Rejilla de 2 cm: el ancho puede variar ±4 cm.
- **Se puede subir** (decisión del usuario): cama (0.45 m).
- **Bajos pero no pisables** (miden hasta 0.5 m; en el motor hará falta marcarlos para que no se suban): caja_radio (0.35 m), torre_pc (0.48 m), cajas_sureste (0.50 m).
- Las mallas (CRT, bote de basura, router) no cuentan como estorbo: según la guía no hace falta que choquen. Si el bote debe estorbar, pasa a sólido.

## 9. Lo que no está firme

- **Todo** lo del motor que usa este cuarto está por aprobar: sólidos, piezas, planos, figuras.
- La luz está sin probar.
- Datos con supuestos o aproximados (14): crt_verde, crt_ambar, radiador, rack, estanteria, cama, caja_radio, tapete, mural_ojo, viga_norte, viga_sur, ducto, ventilador, lampara_techo.
- La imagen final no coincide con la mini-planta V2. Manda la final (decisión del usuario, 2026-12-15); las diferencias están en las notas de `escena/datos.js`.
