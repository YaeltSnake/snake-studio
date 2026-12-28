// Medidas del recorrido, choques y vueltas. Coordenadas del motor: x este, y norte, z arriba.
import { COSAS, CUERPO } from '../../escena/datos.js';
import { GRADOS } from '../unidades.js';

// Pasillo en L [PROPUESTA]: 2.6 m de ancho. La puerta A es la del cuarto; la B, la "salida".
// Al doblar la esquina ya no se ve la A: ahí el cuarto se muda detrás de la B.
export const PASILLO = {
  grueso: 0.12, alto: 2.7,
  x0: -1.6, x1: 10.4, yN: -2.52, yS: -5.12,  // tramo 1, de oeste a este
  xo: 7.8, yB: -14,                          // tramo 2, hacia el sur
  bx: 9.1,                                   // centro de la puerta B
};
const P = PASILLO;
export const RELOJ = { x: 3.0, y: PASILLO.yN - 0.015, z: 2.0 };  // en la pared, frente a quien pasa
// Centro del cuarto cuando está detrás de la puerta B (girado 180 grados)
export const FIN = { x: P.bx, y: P.yB - 2.52 };

// De mundo a cuarto y de regreso. lugar: 'inicio' | 'fin'; espejo: 1 | -1
export function aCuarto([x, y], lugar, espejo) {
  if (lugar === 'fin') { x = FIN.x - x; y = FIN.y - y; }
  return [x * espejo, y];
}

const EN_CUARTO = COSAS.filter((c) => ['solido', 'piezas', 'malla'].includes(c.clase) && !c.techo && !c.forma
  && (c.z ?? 0) < 0.5 && c.alto > 0.12 && c.ancho > 0.15);
const CAJAS_CUARTO = EN_CUARTO.map((c) => ({ x: c.x, y: c.y, a: c.ancho / 2, l: c.largo / 2, g: (c.giro ?? 0) * GRADOS, alto: (c.z ?? 0) + c.alto, pisable: !!c.pisable, nombre: c.nombre }));
const caja = (x0, y0, x1, y1, nombre = 'muro') => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, a: Math.abs(x1 - x0) / 2, l: Math.abs(y1 - y0) / 2, g: 0, alto: 3, nombre });
const MUROS_CUARTO = [
  caja(-2.8, 2.4, 2.8, 2.8), caja(-2.8, -2.8, -2.4, 2.8), caja(2.4, -2.8, 2.8, 2.8),
  caja(-2.8, -2.52, -0.45, -2.4), caja(0.45, -2.52, 2.8, -2.4),
];
const PUERTA_CERRADA = caja(-0.45, -2.46, 0.45, -2.38, 'puerta');
// Objetos del pasillo que chocan (las mismas medidas las usa pasillo.js)
export const COSAS_PASILLO = {
  extintor: { x: 3.0, y: -2.66, r: 0.09 }, maceta: { x: 9.95, y: -2.97, r: 0.2 },
  cajas: { x: -1.15, y: -4.65, r: 0.32 }, paraguas: { x: 5.95, y: -4.93, r: 0.12 },
};
const MUROS_PASILLO = [
  caja(P.x0 - 0.4, P.yS, P.x0, P.yN), caja(P.x1, P.yB, P.x1 + 0.4, P.yN),
  caja(P.x0, P.yN, -0.45, P.yN + 0.12), caja(0.45, P.yN, P.x1, P.yN + 0.12),
  caja(P.x0, P.yS - 0.4, P.xo, P.yS), caja(P.xo - 0.4, P.yB, P.xo, P.yS),
  caja(P.xo, P.yB - 0.12, P.bx - 0.45, P.yB), caja(P.bx + 0.45, P.yB - 0.12, P.x1, P.yB),
  ...Object.entries(COSAS_PASILLO).map(([n, c]) => caja(c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r, n)),
];
const TAPON = { inicio: caja(P.bx - 0.45, P.yB - 0.08, P.bx + 0.45, P.yB, 'puerta'), fin: caja(-0.45, -2.52, 0.45, -2.44, 'puerta') };

// Saca un círculo de una caja girada. Devuelve la posición corregida.
function sacar(p, c, r) {
  const co = Math.cos(c.g), s = Math.sin(c.g), dx = p[0] - c.x, dy = p[1] - c.y;
  const lx = dx * co + dy * s, ly = -dx * s + dy * co;
  const qx = Math.max(-c.a, Math.min(c.a, lx)), qy = Math.max(-c.l, Math.min(c.l, ly));
  let ex = lx - qx, ey = ly - qy; const d = Math.hypot(ex, ey);
  if (d >= r) return p;
  let nx, ny;
  if (d > 1e-6) { nx = qx + (ex / d) * r; ny = qy + (ey / d) * r; }
  else {  // el centro quedó dentro: por la cara más cercana
    const px = c.a - Math.abs(lx), py = c.l - Math.abs(ly);
    nx = lx; ny = ly;
    if (px < py) nx = Math.sign(lx || 1) * (c.a + r); else ny = Math.sign(ly || 1) * (c.l + r);
  }
  return [c.x + nx * co - ny * s, c.y + nx * s + ny * co];
}

// Mueve el cuerpo (radio 0.3 m) en pasos cortos. m = { lugar, espejo, abierta, silla }
export function chocar(p, m, pies) {
  const r = CUERPO.radio;
  let w = [...p], piso = 0;
  for (let n = 0; n < 4; n++) {
    for (const c of MUROS_PASILLO) w = sacar(w, c, r);
    w = sacar(w, TAPON[m.lugar], r);
    let l = aCuarto(w, m.lugar, m.espejo);
    const cajas = [...MUROS_CUARTO, ...CAJAS_CUARTO, ...(m.extra ?? [])];
    if (!m.abierta) cajas.push(PUERTA_CERRADA);
    for (const c of cajas) {
      if (c.pisable && pies + CUERPO.escalon >= c.alto) continue;
      l = sacar(l, c, r);
    }
    // de regreso: la misma cuenta es su propia inversa
    w = m.lugar === 'fin' ? [FIN.x - l[0] * m.espejo, FIN.y - l[1]] : [l[0] * m.espejo, l[1]];
  }
  const l = aCuarto(w, m.lugar, m.espejo);
  for (const c of CAJAS_CUARTO) if (c.pisable && Math.abs(l[0] - c.x) < c.a && Math.abs(l[1] - c.y) < c.l) piso = c.alto;
  return { pos: w, piso };
}
// Para las pruebas: distancia libre a la caja más cercana (negativa = dentro)
export function holgura(p, m) {
  const l = aCuarto(p, m.lugar, m.espejo); let min = 9, cual = '';
  const medir = (q, c) => { const co = Math.cos(c.g), s = Math.sin(c.g), dx = q[0] - c.x, dy = q[1] - c.y; const ax = Math.abs(dx * co + dy * s) - c.a, ay = Math.abs(-dx * s + dy * co) - c.l; const d = Math.max(ax, ay) < 0 ? Math.max(ax, ay) : Math.hypot(Math.max(0, ax), Math.max(0, ay)); if (d < min) { min = d; cual = c.nombre; } };
  for (const c of [...MUROS_CUARTO, ...CAJAS_CUARTO.filter((x) => !x.pisable), ...(m.extra ?? [])]) medir(l, c);
  for (const c of MUROS_PASILLO) medir(p, c);
  return { min, cual };
}
