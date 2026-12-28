// Muestra de la ciudad a 10-15 años (ENT-009, ronda 4). Arte propio hecho por código.
// Pinta las mismas cuatro capas planas de la demo, con las mismas medidas en metros.
import { pausa, vela, lona, antena, cablear } from './rentada.js';
import { biblioteca } from './biblioteca.js';
const azar = (s0) => { let s = 0; for (const c of String(s0)) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const CAPAS = { cielo: [2700, -260, 420, 2048, 1], lejanos: [980, -100, 75, 4096, 1], medios: [320, -45, 32, 4096, 1], cercanos: [104, -13, 14, 2048, 2], piezas: [104, -13, 14, 2048, 2], cables: [104, -13, 14, 2048, 2], tras: [190, -13, 24, 4096, 1], biblioteca: [104, -13, 14, 4096, 1] };
// Dónde va cada plano en el cuarto. 'piezas' y 'cables' se pintan sobre la misma cuadrícula que
// 'cercanos' y se encogen lo justo para calzar desde el centro: al caminar, se despegan del muro.
const OJO = [1.3, 1.6], delante = (d) => { const k = (d + OJO[0]) / (22 + OJO[0]); return { d, ancho: 104 * k, z0: OJO[1] + (-13 - OJO[1]) * k, z1: OJO[1] + (14 - OJO[1]) * k }; };
export const PLANOS = [{ nombre: 'cielo', d: 600, ancho: 2700, z0: -260, z1: 420 }, { nombre: 'lejanos', d: 220, ancho: 980, z0: -100, z1: 75 }, { nombre: 'medios', d: 70, ancho: 320, z0: -45, z1: 32 }, { nombre: 'tras', d: 42, ancho: 190, z0: -13, z1: 24 }, { nombre: 'cercanos', d: 22, ancho: 104, z0: -13, z1: 14 }, { nombre: 'piezas', ...delante(20.6) }, { nombre: 'cables', ...delante(11) }];

// Se pinta en memoria y se pasa al lienzo al final: leer y escribir el lienzo por cada ventana era lentísimo
const COL = new Map(), rgb = (c) => { let v = COL.get(c); if (!v) { v = c[0] === '#' ? hex(c) : c.match(/\d+/g).slice(0, 3).map(Number); COL.set(c, v); } return v; };
function capa(n) {
  const [ancho, z0, z1, px] = CAPAS[n], s = px / ancho, c = document.createElement('canvas'); c.width = px; c.height = Math.round((z1 - z0) * s);
  const g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, im = g.createImageData(W, H), d = im.data;
  const L = { c, g, s, d, alfa: 1, encima: false, X: (x) => Math.round((x + ancho / 2) * s), Z: (z) => Math.round((z1 - z) * s) };
  L.r = (col, x, y, w, h) => { const b = rgb(col), a = L.alfa, x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(W, Math.round(x) + Math.max(1, Math.round(w))), y1 = Math.min(H, Math.round(y) + Math.max(1, Math.round(h))); for (let Y = y0; Y < y1; Y++) for (let X = x0, q = (Y * W + x0) * 4; X < x1; X++, q += 4) { for (let k = 0; k < 3; k++) d[q + k] = a === 1 ? b[k] : d[q + k] * (1 - a) + b[k] * a; d[q + 3] = 255; } };
  // Degradado por tramado: sombras y halos sin bandas suaves, como en el píxel clásico
  L.trama = (col, x, y, w, h, f) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); const b = rgb(col), x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); for (let Y = y0; Y < y1; Y++) for (let X = x0, q = (Y * W + x0) * 4; X < x1; X++, q += 4) { if (L.encima && !d[q + 3]) continue; const a = Math.min(1, Math.floor(Math.max(0, f((X - x) / w, (Y - y) / h)) * 7 + BAYER[((Y & 3) << 2) | (X & 3)]) / 7); if (a) { for (let k = 0; k < 3; k++) d[q + k] += (b[k] - d[q + k]) * a; d[q + 3] = 255; } } };
  L.letras = (f) => { g.putImageData(im, 0, 0); g.save(); f(g); g.restore(); d.set(g.getImageData(0, 0, W, H).data); };
  L.fin = () => { g.putImageData(im, 0, 0); return c; };
  return L;
}
const mezcla = (a, b, k) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join(',')})`; };

// ---------------------------------------------------------------- muros
function muro(L, x, y, w, h, base, r, tipo = 'ladrillo') {
  const { d } = L, W = L.c.width, bw = Math.max(3, Math.round(0.24 * L.s)), bh = Math.max(2, Math.round(0.1 * L.s)), b = hex(base), man = Array.from({ length: 14 }, () => [r() * w, r() * h, (0.06 + r() * 0.22) * w, r() < 0.65 ? -0.28 : 0.16]);
  const tono = new Map();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let k = 1, f, c;
    if (tipo === 'ladrillo') { f = Math.floor(j / bh); const o = f % 2 ? bw >> 1 : 0; c = Math.floor((i + o) / bw); const key = f * 9973 + c; if (!tono.has(key)) tono.set(key, 0.82 + r() * 0.36 - (r() < 0.05 ? 0.3 : 0)); k = tono.get(key); if ((i + o) % bw === 0) k *= 0.62; else if (j % bh === 0) k *= bh > 2 ? 0.6 : 0.8; }
    else { const p = Math.round(1.6 * L.s), q = Math.round(0.8 * L.s); k = 0.93 + r() * 0.14; if (i % p === 0 || j % q === 0) k *= 0.62; else if (j % q === 1) k *= 1.2; }
    for (const [mx, my, md, mk] of man) { const e = 1 - Math.hypot(i - mx, (j - my) * 0.55) / md; if (e > 0) k *= 1 + mk * Math.min(1, e * 2.2); }
    k *= 0.74 - 0.24 * (j / h); if (x + i < 0 || x + i >= W || y + j >= L.c.height) continue; const q = ((y + j) * W + x + i) * 4; d[q] = b[0] * k; d[q + 1] = b[1] * k; d[q + 2] = b[2] * k; d[q + 3] = 255;
  }
}
// ---------------------------------------------------------------- ventanas
const PANTALLA = '#b9d2e6';  // la misma luz de la misma pantalla en muchos departamentos
// Todo se pinta como se ve desde el cuarto: de cada saliente se ve la cara que mira a tu ventana, y de
// cada hueco, la contraria. Los bordes que se alejan apuntan al mismo punto de fuga.
export const TELES = [], AMBARES = [];
function caraLateral(L, x, w, y0, y1, f) {  // cara de un volumen: va del borde de adelante (x) hacia el punto de fuga
  const { d } = L, W = L.c.width, vx = L.X(0), vy = L.Z(OJO[1]), dir = Math.sign(vx - x) || 1, dist = Math.max(30, Math.abs(vx - x)); w = Math.min(w, dist * 0.6);
  for (let i = 0; i < w; i++) { const k = i / dist, px = x + dir * i, a = Math.round(y0 + (vy - y0) * k), b = Math.round(y1 + (vy - y1) * k); if (px < 0 || px >= W) continue; for (let py = Math.max(0, a); py < Math.min(L.c.height, b); py++) { const c = f(i / w, (py - a) / (b - a), py - a); if (!c) continue; const q = (py * W + px) * 4; d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; } }
}
function ventana(L, x, y, w, h, r, piedra, modo, fino) {
  const { r: R, trama } = L, claro = mezcla(piedra, '#a9b4c4', 0.3), osc = mezcla(piedra, '#000000', 0.55), m = fino ? 2 : 1;
  R('#07080c', x - m, y - m, w + 2 * m, h + 2 * m);
  if (modo === 'ambar' || modo === 'vieja') {
    R(modo === 'ambar' ? '#c98f4c' : '#8f6a45', x, y, w, h); trama('#f0c884', x, y, w, h, (u, v) => 0.75 - Math.hypot(u - 0.65, v - 0.25) * 1.3); trama('#4a2c20', x, y, w, h, (u, v) => v * 1.1 - 0.35);
    if (fino) {
      const q = r(); R('#3a2219', x, y + h * 0.78, w, h * 0.22);
      if (q < 0.35) { R('#2a1a18', x + w * 0.2, y + h * 0.5, w * 0.14, h * 0.5); R('#ffe9b8', x + w * 0.1, y + h * 0.36, w * 0.34, h * 0.13); }
      else if (q < 0.65) { R('#1b1216', x + w * 0.5, y + h * 0.4, w * 0.2, h * 0.16); R('#1b1216', x + w * 0.4, y + h * 0.55, w * 0.4, h * 0.45); }
      else { for (let i = 0; i < 7; i++) R('#1f3324', x + w * (0.1 + r() * 0.5), y + h * (0.55 + r() * 0.25), 2, 4); R('#6b3b2a', x + w * 0.25, y + h * 0.84, w * 0.25, h * 0.16); }
      for (const [a, b] of [[0, 0.17], [0.85, 0.15]]) { R('#7e5a48', x + w * a, y, w * b, h); for (let i = 1; i < w * b; i += 2) R('#5b3d36', x + w * a + i, y, 1, h); }
    }
  } else if (modo === 'pausa') pausa(L, x, y, w, h, fino);
  else if (modo === 'vela') vela(L, x, y, w, h);
  else if (modo === 'pantalla') {
    R('#2b3c4e', x, y, w, h); trama(PANTALLA, x, y, w, h, (u, v) => 0.95 - Math.hypot(u - 0.5, v - 0.55) * 1.45);
    if (fino) { R('#eef7ff', x + w * 0.3, y + h * 0.42, w * 0.42, h * 0.2); R('#0c1017', x + w * 0.4, y + h * 0.66, w * 0.2, h * 0.12); R('#0c1017', x + w * 0.29, y + h * 0.78, w * 0.44, h * 0.22); }  // alguien quieto, de espaldas
  } else {
    R('#10141c', x, y, w, h); trama('#29323f', x, y, w, h, (u, v) => 0.55 - Math.abs(u + v * 0.8 - 0.7) * 1.8);
    if (fino && r() < 0.45) { const a = h * (0.25 + r() * 0.5); R('#3b3d42', x, y, w, a); for (let i = 1; i < a; i += 2) R('#26282e', x, y + i, w, 1); }
  }
  if (!fino) { R(claro, x - 1, y + h + 1, w + 2, 1); return; }
  if (['ambar', 'vieja', 'pantalla'].includes(modo) && L.teles) LUCES.push([L.teles, x, y, w, h]);
  if (modo === 'ambar' && L.teles) AMBARES.push([L.teles, x, y, w, h]);
  if (modo === 'pantalla' && L.teles) TELES.push([L.teles, x, y, w, h]);
  R('#1a1c22', x, y + h * 0.48, w, 2); R('#4b5058', x, y + h * 0.48, w, 1); R('#1a1c22', x + w / 2 - 1, y, 1, h);
  trama('#05060a', x, y, w, h * 0.25, (u, v) => 0.8 - v); // sombra del marco
  { const lx = (x + w / 2 - L.X(0)) / L.s, lz = OJO[1] - (L.Z(0) - y - h / 2) / L.s, jx = Math.min(5, Math.round(1 + Math.abs(lx) * 0.38)), jz = Math.min(5, Math.round(1 + Math.abs(lz) * 0.5)), der = lx > 0;
    R(mezcla(piedra, '#000000', 0.3), der ? x + w - jx : x, y, jx, h); R('#05060a', der ? x + w - jx - 1 : x + jx, y, 1, h); if (lz > 0) { R(mezcla(piedra, '#c4d0de', 0.25), x, y + h - jz, w, jz); R('#05060a', x, y + h - jz - 1, w, 1); } else { R(mezcla(piedra, '#000000', 0.7), x, y, w, jz); } }
  R(piedra, x - 3, y - 7, w + 6, 5); R(claro, x - 3, y - 7, w + 6, 1); R(osc, x - 3, y - 3, w + 6, 1); R(claro, x + w / 2 - 2, y - 8, 4, 6);
  R(piedra, x - 4, y + h + 2, w + 8, 4); R(claro, x - 4, y + h + 2, w + 8, 1); R(osc, x - 4, y + h + 5, w + 8, 1); trama('#000000', x - 3, y + h + 6, w + 6, 7, (u, v) => 0.75 - v);
  for (const q of [x - 3, x + w + 1]) if (r() < 0.7) { const l = 8 + r() * 26; trama('#0a0b0f', q, y + h + 6, 2, l, (u, v) => 0.6 - v * 0.6); }
  if (L.teles) VISTAS.set(`${x},${y}`, medio(L, [0, x, y, w, h]));
}
function bomba(L, x, y, r) {  // bomba de calor: lo nuevo atornillado a lo viejo
  const { r: R } = L, der = x > L.X(0), abajo = y > L.Z(OJO[1]); L.trama('#000000', x + (der ? 3 : -3), y + 5, 24, 26, (u, v) => 0.75 - v * 0.4);
  caraLateral(L, der ? x : x + 21, 8, y, y + 16, (u, v) => { const k = 0.55 - u * 0.2; return Math.floor(v * 16) % 3 === 2 ? [40, 45, 51] : [105 * k, 113 * k, 121 * k]; });
  if (abajo) for (let j = 0; j < 4; j++) R(j ? '#a9b1b8' : '#6f777f', x + (der ? -j : j), y - 4 + (3 - j) - 0 + j * 0, 22, 1); else R('#15181c', x, y + 16, 22, 3);
  R('#7d858e', x, y, 22, 16); R('#c3cad0', x, y, 22, 1); R('#4d545c', x, y + 15, 22, 1); R('#20252b', x + 2, y + 2, 13, 12);
  for (let i = 0; i < 13; i++) for (let j = 0; j < 12; j++) { const d = Math.hypot(i - 6, j - 5.5); if (Math.abs(d - 5) < 0.6 || Math.abs(d - 2.6) < 0.5) R('#6b737c', x + 2 + i, y + 2 + j, 1, 1); }
  R('#5a626a', x + 17, y + 3, 4, 1); R('#5a626a', x + 17, y + 5, 4, 1); R('#dffaff', x + 19, y + 12, 1, 1); R('#30343a', x + 2, y + 16, 2, 4); R('#30343a', x + 18, y + 16, 2, 4); L.trama('#5a3524', x + 8, y + 20, 5, 26, (u, v) => 0.55 - v * 0.55); void r;
}
// Mirador: un cuerpo que sale del muro, con su costado en perspectiva y su sombra
function mirador(L, x, y, w, h, base, piedra, r, piso, tipo) {
  const { r: R, trama } = L, der = x + w / 2 > L.X(0), b = hex(base), sale = 26, t = 9; L.encima = true; trama('#000000', der ? x + w : x - 34, y + 14, 34, h, (u) => (der ? 1 - u : u) * 0.85); trama('#000000', x, y + h, w, 40, (u, v) => 0.85 - v); L.encima = false;
  caraLateral(L, der ? x : x + w - 1, sale, y, y + h, (u, v, py) => { const q = ((py - t) % piso + piso) % piso, k = 0.34 - u * 0.12; if (py < 6) return [96, 101, 110]; if (u > 0.25 && u < 0.8 && q > 12 && q < 46) return u < 0.33 || u > 0.73 ? [28, 30, 36] : Math.floor(py / piso) % 3 === 1 ? [150, 108, 62] : [16, 21, 30]; if (q > piso - 4) return [70 * k * 2, 74 * k * 2, 82 * k * 2]; return b.map((c) => c * k * (0.9 + ((py >> 1) % 2) * 0.2)); });
  muro(L, x, y, w, h, base, r, tipo); trama('#c2ccd8', x, y, w, h, (u) => 0.09); R(mezcla(piedra, '#c4d0de', 0.3), der ? x : x + w - 1, y, 1, h);
  for (let Y = y + 12; Y + 40 < y + h; Y += piso) { for (const q of [0.27, 0.73]) { const n = r(), W = Math.round(0.85 * L.s); ventana(L, Math.round(x + w * q - W / 2), Y, W, Math.round(1.7 * L.s), r, piedra, n < 0.25 ? 'pantalla' : n < 0.4 ? 'ambar' : 'negra', true); } R(piedra, x - 2, Y + piso - 17, w + 4, 5); R(mezcla(piedra, '#c4d0de', 0.35), x - 2, Y + piso - 17, w + 4, 1); R('#0b0c10', x - 2, Y + piso - 12, w + 4, 2); }
  R(piedra, x - 4, y - 5, w + 8, 7); R(mezcla(piedra, '#c4d0de', 0.4), x - 4, y - 5, w + 8, 1); R('#0b0c10', x - 4, y + 2, w + 8, 2);
  for (let j = 0; j < 12; j++) R(mezcla(piedra, '#000000', 0.35 + j * 0.04), x + j * 1.2, y + h + j, w - j * 2.4, 1);
}
function escalera(L, x, y, w, pisoPx, n, soloSombra) {  // escalera de incendio, con su sombra corrida sobre el muro
  const { r: R } = L, dib = (dx, dy, c, c2) => { for (let k = 0; k < n; k++) { const Y = y + k * pisoPx + dy, X = x + dx; R(c, X, Y, w, 3); R(c2, X, Y, w, 1); R(c, X, Y - 18, w, 1); R(c, X, Y - 10, w, 1); for (let i = 0; i <= w; i += 4) R(c, X + i, Y - 18, 1, 18); if (k < n - 1) { const izq = k % 2; for (let j = 0; j < pisoPx - 3; j++) { const p = j / pisoPx, xx = X + (izq ? w * 0.82 - p * w * 0.6 : w * 0.1 + p * w * 0.6); R(c, xx, Y + 3 + j, 1, 1); R(c, xx + 9, Y + 3 + j, 1, 1); if (j % 4 === 0) R(c2, xx, Y + 3 + j, 10, 1); } } R(c, X + 2, Y + 3, 1, 7); R(c, X + w - 3, Y + 3, 1, 7); } };
  if (soloSombra) { L.alfa = 0.5; dib(6, 9, '#000000', '#000000'); L.alfa = 1; } else dib(0, 0, '#17191f', '#525a66');
}
function cornisa(L, x, y, w, col) {
  const { r: R } = L, cl = mezcla(col, '#b4bfcd', 0.35), os = mezcla(col, '#000000', 0.6);
  R(col, x - 5, y, w + 10, 5); R(cl, x - 5, y, w + 10, 1); R(os, x - 5, y + 4, w + 10, 1); R(col, x - 3, y + 5, w + 6, 4); R(os, x - 3, y + 8, w + 6, 1);
  for (let i = 0; i < w; i += 9) { R(col, x + i, y + 9, 5, 7); R(cl, x + i, y + 9, 1, 7); R(os, x + i + 4, y + 9, 1, 7); } R(col, x, y + 18, w, 2); R(cl, x, y + 18, w, 1); L.trama('#000000', x, y + 9, w, 26, (u, v) => 0.85 - v);
}
function tinaco(L, x, y) {
  const { r: R } = L; for (const q of [2, 14, 30, 42]) R('#14161b', x + q, y - 34, 2, 34); for (let i = 0; i < 40; i++) { R('#14161b', x + 3 + i, y - 30 + i * 0.6, 1, 1); R('#14161b', x + 42 - i, y - 30 + i * 0.6, 1, 1); }
  for (let i = 0; i < 46; i++) { const k = Math.sin((i + 3) / 52 * Math.PI), c = mezcla('#15110f', '#5d4c42', Math.pow(k, 1.4) * (i < 23 ? 1 : 0.55) * (i % 4 ? 1 : 0.55)); R(c, x + i, y - 76, 1, 43); } for (const q of [-72, -60, -48, -38]) { R('#0c0c0f', x, y + q, 46, 1); R('#777069', x + 9, y + q, 9, 1); }
  for (let j = 0; j < 16; j++) { R(mezcla('#16181d', '#4d555f', 0.5 - j / 40), x + 23 - j * 1.6, y - 92 + j, j * 1.7, 1); R('#111318', x + 23, y - 92 + j, j * 1.7, 1); }
}

// ---------------------------------------------------------------- anuncio (al doble de resolución)
export const LUCES = [], ANUNCIOS = {};
// Promedio de color de un rectángulo: sirve para saber si algo se pintó encima de una ventana
const medio = (L, [, x, y, w, h]) => { const m = [0, 0, 0]; let n = 0; for (let j = Math.round(y); j < y + h; j++) for (let i = Math.round(x); i < x + w; i++) { const q = (j * L.c.width + i) * 4; for (let k = 0; k < 3; k++) m[k] += L.d[q + k] || 0; n++; } return m.map((v) => v / n); };
const VISTAS = new Map();
export function hamburguesa(g, X, Y, W, H, tx = { a: 'REAL BEEF.', b: 'REMEMBER?', pie: 'Contains no beef.' }) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), P = (col, x, y, w = 1, h = 1) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const tr = (pal, x, y, k) => { const f = Math.max(0, Math.min(0.999, k)) * (pal.length - 1), i = Math.floor(f); P(pal[f - i > BAYER[((y & 3) << 2) | (x & 3)] ? i + 1 : i], x, y); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) tr(['#444c50', '#727c7f', '#a3adad', '#cdd4d2'], x, y, 1.05 - Math.hypot((x / W - 0.74) * 1.2, (y / H - 0.5) * 1.1) * 1.15);
  const cx = W * 0.75, rx = W * 0.19, por = (y0, y1, borde, f) => { if (tx.solo) return; for (let y = Math.round(y0); y < y1; y++) { const b = borde((y - y0) / (y1 - y0)); for (let x = Math.round(cx - rx * b); x < cx + rx * b; x++) f(x, y, (x - cx) / rx, (y - y0) / (y1 - y0)); } }, r = azar('res');
  const PAN = ['#4a2312', '#84461c', '#bd7630', '#e2a552', '#f7d591'], u = H / 100;
  por(84 * u, 88 * u, () => 1.02, (x, y) => { if ((x + y) % 2) P('#5b6468', x, y); });
  por(71 * u, 85 * u, (v) => 1 - v * v * 0.08, (x, y, a, v) => tr(PAN, x, y, 0.72 - Math.abs(a + 0.25) * 0.4 - v * 0.45));
  por(56 * u, 71 * u, (v) => 1.03 - Math.pow(Math.abs(v - 0.5) * 2, 4) * 0.05, (x, y, a, v) => tr(['#160a08', '#35180f', '#5b2c1b', '#83482b'], x, y, 0.75 - v * 0.6 - Math.abs(a + 0.3) * 0.25 + (r() - 0.5) * 0.45));
  por(53 * u, 57 * u, () => 1.05, (x, y, a, v) => P(v < 0.35 ? '#ffd35c' : '#e09a22', x, y)); if (!tx.solo) for (const [a, l] of [[-0.75, 9], [-0.2, 13], [0.35, 7], [0.8, 11]]) for (let j = 0; j < l * u; j++) { const an = (1 - j / (l * u)) * rx * 0.13; P(j < 2 ? '#ffd35c' : '#d98f1e', cx + a * rx - an, 57 * u + j, an * 2); }
  por(48 * u, 53 * u, () => 1.0, (x, y, a, v) => tr(['#6d120f', '#b32a20', '#e5604a'], x, y, 0.9 - v)); if (!tx.solo) for (let x = -rx * 1.09; x < rx * 1.09; x++) { const o = Math.sin(x * 0.42) * 2 * u + Math.sin(x * 0.17) * 1.6 * u; P('#2f6327', cx + x, 44 * u + o, 1, 6 * u); P('#6fae3e', cx + x, 44 * u + o, 1, 3 * u); P('#b7dd78', cx + x, 44 * u + o); }
  por(16 * u, 45 * u, (v) => Math.sqrt(1 - Math.pow(1 - Math.min(1, v * 1.02), 2.3)), (x, y, a, v) => tr(PAN, x, y, 0.98 - Math.hypot(a + 0.3, (v - 0.22) * 0.9) * 0.78));
  if (!tx.solo) for (let i = 0; i < 34; i++) { const a = (r() - 0.5) * 1.45, v = 0.12 + r() * 0.5; if (Math.abs(a) > Math.sqrt(1 - Math.pow(1 - v, 2.3)) - 0.13) continue; P('#5a2c12', cx + a * rx, 16 * u + v * 29 * u + 1, 4, 2); P('#fff0c4', cx + a * rx, 16 * u + v * 29 * u, 3, 2); }
  q.fillStyle = '#15191c'; q.textBaseline = 'middle'; if (tx.solo) { q.textAlign = 'center'; q.font = `900 ${H * 0.3}px "Arial Black", Arial`; q.fillText(tx.a, W / 2, H * 0.52, W * 0.86); q.textAlign = 'left'; } else { q.font = `900 ${H * 0.215}px "Arial Black", Arial`; q.fillText(tx.a, W * 0.045, H * 0.35, W * 0.49); q.fillStyle = '#a8261f'; q.font = `900 ${H * 0.175}px "Arial Black", Arial`; q.fillText(tx.b, W * 0.045, H * 0.57, W * 0.49);
  q.fillStyle = '#101416'; q.font = `bold ${H * 0.075}px Arial`; q.fillText("HALDEN'S", W * 0.047, H * 0.14); q.font = `bold ${H * 0.07}px Arial`; q.fillText(tx.pie, W * 0.047, H * 0.88); }
  for (let i = 0; i < W; i += Math.round(W / 6)) P('rgba(0,0,0,.28)', i, 0, 1, H); P('rgba(0,0,0,.28)', 0, H / 2, W, 1); P('rgba(255,255,255,.4)', 0, 0, W, 1); g.drawImage(c, X, Y);
}

// ---------------------------------------------------------------- capas
function edificio(L, o) {
  const { r: R, trama } = L, r = azar(o.n), x = L.X(o.x), w = L.X(o.x + o.w) - x, y = L.Z(o.z), h = L.c.height - y, s = L.s, fino = L.s > 15, piso = Math.round(3.3 * s);
  muro(L, x, y, w, h, o.base, r, o.tipo); const lado = Math.round((o.lado ?? 0) * s);
  if (lado && !fino) { const X = x + w - lado; trama('#020308', X, y, lado, h, () => 0.72); R('#6d7580', X - 1, y, 1, h); }
  if (lado && fino) costado(L, o, r, o.ladoIzq ? x : x + w - lado, lado);
  const fx = o.ladoIzq ? x + lado : x, fw = w - lado, col = Math.round((o.col ?? 2.35) * s), n = Math.floor((fw - s * 0.6) / col), mar = Math.round((fw - n * col) / 2), vw = Math.round((fino ? 1.1 : 1.15) * s), vh = Math.round(1.75 * s);
  for (let k = 0; k < 40; k++) { const Y = y + Math.round(1.5 * s) + k * piso; if (Y > L.c.height - piso * (fino ? 1.2 : 0)) break; if (fino) { R('#000000', fx, Y + vh + 17, fw, 1); R(mezcla(o.base, '#ffffff', 0.13), fx, Y + vh + 16, fw, 1); } for (let i = 0; i < n; i++) { const q = r(), modo = o.corte ? (q < 0.09 ? 'vela' : q < 0.3 ? 'pausa' : 'negra') : q < 0.17 ? 'pantalla' : q < 0.29 ? 'ambar' : q < 0.35 ? 'vieja' : q > 0.965 ? 'pausa' : 'negra', X = fx + mar + i * col + Math.round((col - vw) / 2); ventana(L, X, Y, vw, vh, r, o.piedra ?? '#4b4e57', modo, fino); if (fino && r() < 0.24 && !(o.esc && Math.abs(i - o.esc) < 1.5)) bomba(L, X, Y + vh + 9, r); } }
  if (fino) for (const [i, nn] of o.bay ?? []) mirador(L, fx + mar + i * col, y + Math.round(0.95 * s), col * nn, Math.min(piso * 4, h - 100), o.base, o.piedra ?? '#4b4e57', r, piso, o.tipo);
  if (fino) { cornisa(L, fx, y, fw, o.piedra ?? '#4b4e57'); if (o.esc) for (const [capaE, sombra] of [[L, true], [o.piezas, false]]) escalera(capaE, fx + mar + o.esc * col - 6, y + Math.round(1.5 * s) + vh + 13, Math.round(col * 1.6), piso, o.escN ?? 5, sombra); trama('#000000', fx, y, 16, h, (u) => 0.55 - u * 0.6); trama('#000000', fx + fw - 22, y, 22, h, (u) => u * 0.6); R('#31363e', fx + 6, y + 20, 2, h); R('#89929c', fx + 6, y + 20, 1, h); for (let j = 40; j < h; j += 48) R('#12151a', fx + 5, y + j, 4, 2); }
  else { R(mezcla(o.base, '#c8d6e8', 0.4), x - 1, y, w + 2, 1); R(mezcla(o.base, '#000000', 0.4), x - 1, y + 1, w + 2, Math.round(0.6 * s)); }
  return { x, y, w, h, fx, fw };
}
function cielo() {
  const L = capa('cielo'), { c } = L, r = azar('nube'), N = 128, t = Float32Array.from({ length: N * N }, r), d = L.d, su = (a) => a * a * (3 - 2 * a);
  const ru = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = su(x - a), v = su(y - b), T = (i, j) => t[((j % N + N) % N) * N + ((i % N + N) % N)]; return (T(a, b) * (1 - u) + T(a + 1, b) * u) * (1 - v) + (T(a, b + 1) * (1 - u) + T(a + 1, b + 1) * u) * v; };
  const par = [[420, [4, 5, 7]], [200, [22, 26, 31]], [100, [44, 51, 58]], [35, [74, 84, 92]], [0, [98, 110, 118]], [-60, [27, 30, 34]], [-260, [8, 9, 11]]];
  for (let y = 0; y < c.height; y++) { const z = 420 - y / L.s; let i = 0; while (i < par.length - 2 && z < par[i + 1][0]) i++; const k = (par[i][0] - z) / (par[i][0] - par[i + 1][0]), b = par[i][1].map((v, q) => v + (par[i + 1][1][q] - v) * k); for (let x = 0; x < c.width; x++) { let n = 0, a = 0.5, f = 1 / 70; for (let o = 0; o < 5; o++) { n += a * ru(x * f, y * f * 2.8); a /= 2; f *= 2; } const nu = Math.floor(Math.max(0, n - 0.4) * 9 + BAYER[((y & 3) << 2) | (x & 3)]) / 9 * Math.max(0, 1 - Math.abs(z - 70) / 230), q = (y * c.width + x) * 4; d[q] = b[0] + nu * 52; d[q + 1] = b[1] + nu * 60; d[q + 2] = b[2] + nu * 66; d[q + 3] = 255; } }
  return L.fin();
}
function lejanos() {
  const L = capa('lejanos'), { r: R, trama } = L, r = azar('lej');
  for (const pasada of [0, 1]) for (let x = -490; x < 490;) { const w = 12 + r() * 22, z = pasada ? -8 + r() * 26 : 8 + r() * 30, c = pasada ? '#14171b' : '#1e2227', X = L.X(x), Y = L.Z(z), W = w * L.s, H = L.c.height - Y; R(c, X, Y, W, H); R('#343b43', X, Y, W, 1); R('#0d0e15', X + W * 0.72, Y, W * 0.28, H); for (let j = 5; j < Math.min(H, 260); j += 9) for (let i = 3; i < W - 4; i += 6) { const q = r(); if (q < 0.13) R(q < 0.06 ? '#75899c' : q < 0.115 ? '#83623f' : '#a9c1d6', X + i, Y + j, 3, 4); } x += w * (0.8 + r() * 0.4); }
  // Torres delgadas de inversión: vidrio, casi todas a oscuras
  for (const [x, w, z] of [[-150, 9, 60], [-104, 7, 70], [-62, 8, 58], [-4, 7, 66], [40, 9, 71], [92, 8, 60], [150, 10, 68]]) { const X = L.X(x), Y = L.Z(z), W = w * L.s, H = L.c.height - Y; R('#191d29', X, Y, W, H); trama('#39445a', X, Y, W * 0.6, 300, (u, v) => 0.6 - u * 0.5 - v * 0.7); for (let j = 0; j < H; j += 5) R('#10131c', X, Y + j, W, 1); R('#0c0e15', X + W * 0.7, Y, W * 0.3, H); for (let k = 0; k < 2; k++) R('#b98d5a', X + 3 + r() * W * 0.5, Y + 30 + r() * 180, 4, 3); R('#a02020', X + W / 2, Y - 4, 2, 2); R('#2b2f3b', X + W / 2, Y - 2, 1, 2); }
  // Noctodes: losa de vidrio negro, sin más luz que su nombre
  { const X = L.X(-43), W = Math.round(25 * L.s), Y = L.Z(57), H = L.c.height - Y; R('#07080c', X, Y, W, H); trama('#1e2632', X, Y, W, 330, (u, v) => 0.5 - Math.abs(u - 0.22) * 1.3 - v * 0.35); for (let i = 0; i < W; i += 7) R('#0d1017', X + i, Y, 1, H); R('#4a5566', X, Y, W, 1); R('#38424f', X, Y, 1, H); R('#030406', X + W - 20, Y, 20, H); L.letras((g) => { g.font = '600 11px "Segoe UI", Arial'; g.fillStyle = '#8f99a3'; g.textBaseline = 'top'; g.fillText('noctodes', X + 13, Y + 14); }); }
  L.encima = true; trama('#4c545b', 0, L.Z(14), L.c.width, L.Z(-30) - L.Z(14), (u, v) => v * 0.6); L.encima = false; return L.fin();
}
// Costado de un edificio cercano, en perspectiva: por cada columna se calcula a qué profundidad pega la vista
function costado(L, o, r, X0, lado) {
  const { d, s } = L, W = L.c.width, D = 22 + OJO[0], xc = o.ladoIzq ? o.x + o.lado : o.x + o.w - o.lado, b = hex(o.base), fondo = D + 19, hs = (a, c) => { const v = Math.sin(a * 127.1 + c * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let px = X0; px < X0 + lado; px++) { const X = (px + 0.5) / s - 52, y = D * xc / X; for (let py = 0; py < L.c.height; py++) { const q = (py * W + px) * 4, z = OJO[1] + (14 - (py + 0.5) / s - OJO[1]) * y / D; if (y > fondo || z > o.z) { d[q + 3] = 0; continue; }
    const f = Math.floor(z / 0.12), t = hs(Math.floor(y / 0.5 + (f % 2) / 2), f), pr = (y - D) / 19; let c = b.map((v) => v * (0.24 + t * 0.1) * (1 - pr * 0.35)); const pz = ((o.z - 1.3 - z) % 3.3 + 3.3) % 3.3, py2 = (y - D) % 3.4, id = hs(Math.floor((y - D) / 3.4) + 3, Math.floor((o.z - 1.3 - z) / 3.3));
    if (z > o.z - 0.35) c = [92, 97, 106]; else if (z > o.z - 0.6) c = [12, 13, 16]; else if (py2 > 1.1 && py2 < 2.5 && pz > 0.3 && pz < 2.1) c = id < 0.22 ? [214, 160, 92] : id < 0.45 ? [150, 180, 204] : [13, 16, 23]; else if (py2 > 1 && py2 < 2.6 && pz >= 2.1 && pz < 2.3) c = [84, 88, 96];
    if (z < -6) { const k = (-6 - z) / 14; c = [c[0] + 70 * k, c[1] + 62 * k, c[2] + 58 * k]; } d[q] = c[0]; d[q + 1] = c[1]; d[q + 2] = c[2]; d[q + 3] = 255; } }
  L.r('#7b838e', o.ladoIzq ? X0 + lado : X0 - 1, L.Z(o.z), 1, L.c.height);
}
// Avenida que se aleja hacia la torre de Noctodes. Es parte de un plano: la profundidad está pintada
// con perspectiva de verdad (un rayo por píxel contra las dos filas de fachadas y el piso mojado).
function avenida(L) {
  const { d, s, r: R, trama } = L, W = L.c.width, H = L.c.height, D = 70 + OJO[0], M = 0.137, A = 8, Y0 = 44, Y1 = 430, CALLE = -13, r = azar('avenida');
  const hs = (a, c, e = 0) => { const v = Math.sin(a * 127.1 + c * 311.7 + e * 74.7) * 43758.5453; return v - Math.floor(v); };
  const filas = [0, 1].map((l) => { const q = []; for (let y = Y0; y < Y1;) { const w = 9 + r() * 13; q.push({ y0: y, y1: y + w, z: (l ? -1 : 0) + r() * 9 + y * 0.03, c: [[74, 56, 52], [58, 60, 68], [82, 66, 54], [50, 52, 62], [70, 50, 50]][Math.floor(r() * 5)], id: r() * 99, tienda: r() }); y += w; } return q; });
  const niebla = (c, y) => { const k = 1 - Math.exp(-Math.max(0, y - 60) / 190); return [c[0] + (54 - c[0]) * k, c[1] + (60 - c[1]) * k, c[2] + (66 - c[2]) * k]; };
  const TIENDA = [[214, 226, 232], [232, 166, 88], [214, 226, 232], [220, 176, 112], [30, 32, 38], [226, 214, 190]];
  const muroEn = (lado, y, z, soloLuz) => {
    const e = filas[lado].find((b) => y < b.y1); if (!e) return null; const a = y - e.y0; if (z > e.z) return null; const luz = lado ? 0.62 : 0.46; let c, brilla = false;
    if (z < CALLE + 3.6) { const t = TIENDA[Math.floor(e.tienda * 6)], z2 = z - CALLE; if (z2 > 2.9) { c = hs(e.id, Math.floor(a / 0.7)) < 0.6 ? t : [40, 38, 44]; brilla = true; } else if (z2 > 0.5 && z2 < 2.7 && a % 3 > 0.35) { c = t.map((v) => v * (0.55 + 0.4 * hs(Math.floor(a / 0.6), Math.floor(z2 / 0.5), e.id))); brilla = true; } else c = [20, 20, 25]; }
    else { const zz = e.z - 1.2 - z, p = ((zz % 3.4) + 3.4) % 3.4, v = a % 2.9, n = hs(Math.floor(a / 2.9) + e.id, Math.floor(zz / 3.4), 7); if (z > e.z - 0.5) c = [104, 108, 118]; else if (z > e.z - 0.85) c = [14, 14, 18]; else if (v > 0.8 && v < 2.2 && p > 0.5 && p < 2.4) { if (n < 0.17) { c = [156, 186, 208]; brilla = true; } else if (n < 0.33) { c = [214, 156, 86]; brilla = true; } else c = [15, 18, 26]; } else if (v > 0.65 && v < 2.35 && p >= 2.4 && p < 2.65) c = [104, 106, 114]; else if (p > 3.25) c = e.c.map((q) => q * 0.4); else { const m = hs(Math.floor(a / 0.6), Math.floor(z / 0.3), e.id); c = e.c.map((q) => q * luz * (0.86 + m * 0.3) * (1 + Math.max(0, -5 - z) * 0.09)); } }
    return soloLuz ? (brilla ? c : [0, 0, 0]) : niebla(c, y);
  };
  const rayo = (x, z) => {
    const ax = x / D + M, az = (z - OJO[1]) / D, lado = ax > 0 ? 1 : 0, ym = A / Math.max(1e-6, Math.abs(ax)), yp = az < 0 ? (CALLE - OJO[1]) / az : 1e9;
    if (yp < ym) { if (yp > Y1 || yp < 20) return null; const u = ax * yp; let c = [22, 24, 31], m = hs(Math.floor(u / 0.3), Math.floor(yp / 0.8)); if (Math.abs(u) > 5.7) c = [52, 53, 60]; else if (Math.abs(u) > 5.5) c = [96, 98, 104]; else if (Math.abs(Math.abs(u) - 0.16) < 0.07) c = [150, 122, 50]; else if (yp > 93 && yp < 97.5 && ((u + 9) % 1.1) < 0.6) c = [128, 132, 138]; c = c.map((q) => q * (0.8 + m * 0.35)); const l = [0, 0, 0]; for (let k = 0; k < 7; k++) { const w = muroEn(lado, Math.min(ym, Y1 - 1), CALLE - az * (ym - yp) * (0.4 + k * 0.28), true); if (w) for (let i = 0; i < 3; i++) l[i] += w[i] / 7; } const g = 0.5 * (0.55 + 0.45 * hs(Math.floor(u / 0.18), Math.floor(yp / 2.4), 3)); return niebla(c.map((q, i) => q + l[i] * g), yp); }
    return ym > Y1 || ym < Y0 ? null : muroEn(lado, ym, OJO[1] + az * ym);
  };
  const x0 = L.X(D * (-A / Y0 - M)), x1 = L.X(D * (A / Y0 - M));
  for (let px = x0; px < x1; px++) for (let py = 0; py < H; py++) { let c = [0, 0, 0], n = 0; for (const [i, j] of [[0.2, 0.3], [0.7, 0.15], [0.35, 0.8], [0.85, 0.65]]) { const q = rayo((px + i) / s - 160, 32 - (py + j) / s); if (q) { n++; for (let k = 0; k < 3; k++) c[k] += q[k]; } } const q = (py * W + px) * 4; if (!n) { d[q + 3] = 0; continue; } for (let k = 0; k < 3; k++) d[q + k] = c[k] / n; d[q + 3] = 255 * n / 4; }
  // Cosas de la calle, de lejos a cerca
  const P = (u, y, z) => [L.X(D * (u / y - M)), L.Z(OJO[1] + D * (z - OJO[1]) / y), s * D / y], cosas = [];
  const halo = (c, x, y, w, f) => trama(c, x - w, y - w, 2 * w, 2 * w, (a, b) => f * (1 - Math.hypot(a - 0.5, b - 0.5) * 2.1));
  for (let y = 60; y < 330; y += 24) for (const l of [-1, 1]) cosas.push([y, () => { const [x, b, k] = P(6.1 * l, y, CALLE), a = 7.5 * k, X = x - l * 1.7 * k; R('#15171d', x, b - a, Math.max(1, 0.16 * k), a); R('#15171d', Math.min(x, X), b - a, 1.7 * k, Math.max(1, 0.12 * k)); halo('#b9cbd8', X, b - a, 2.6 * k, 0.5); R('#f1f8fc', X - 0.3 * k, b - a, 0.7 * k, 0.16 * k); if (k > 9) { R('#a3abb3', x - 2, b - a * 0.62, 5, 7); R('#ffffff', x, b - a * 0.62 + 5, 1, 1); } trama('#8ea0ae', X - 0.6 * k, P(0, y * 0.93, CALLE)[1], 1.2 * k, 3 * k, (u, v) => 0.4 - v * 0.4 - Math.abs(u - 0.5) * 0.4); }]);
  for (const [u, y, tipo] of []) cosas.push([y, () => { const [x, b, k] = P(u, y, CALLE), w = 1.9 * k, h = 1.45 * k, viene = u < 0, cu = tipo === 'taxi' ? '#a9832a' : '#2a2e37';
    R('#050609', x - w * 0.55, b - 0.12 * k, w * 1.1, 0.2 * k); R(cu, x - w / 2, b - h * 0.62, w, h * 0.5); R(mezcla(cu, '#ffffff', 0.3), x - w / 2, b - h * 0.62, w, 1); R(mezcla(cu, '#000000', 0.35), x - w * 0.4, b - h, w * 0.8, h * 0.4); R('#0d1118', x - w * 0.35, b - h * 0.94, w * 0.7, h * 0.3); R('#3d4a58', x - w * 0.35, b - h * 0.94, w * 0.35, 1); R('#0b0c10', x - w / 2, b - h * 0.14, w * 0.18, h * 0.16); R('#0b0c10', x + w * 0.32, b - h * 0.14, w * 0.18, h * 0.16);
    if (tipo === 'taxi') { R('#1c2026', x - 0.3 * k, b - h - 0.28 * k, 0.6 * k, 0.28 * k); R('#dffaff', x - 0.12 * k, b - h - 0.2 * k, 0.24 * k, 1); } if (tipo === 'quieto') return;
    for (const q of [-0.38, 0.38]) { const c = viene ? '#f3f7f4' : '#e0342c', X = x + q * w, Y = b - h * 0.42; halo(c, X, Y, (viene ? 1.1 : 0.7) * k, viene ? 0.75 : 0.55); R(c, X - 0.17 * k, Y - 0.08 * k, 0.34 * k, 0.17 * k); trama(c, X - 0.2 * k, b + 0.1 * k, 0.4 * k, 2.6 * k, (a, v) => (viene ? 0.6 : 0.5) * (1 - v)); } }]);
  for (let i = 0; i < 15; i++) { const y = 54 + i * 7.5 + r() * 5, l = r() < 0.5 ? -1 : 1, u = l * (6.5 + r()), tel = r() < 0.55, som = r() < 0.6; cosas.push([y, () => { const [x, b, k] = P(u, y, CALLE); R('#07080b', x - 0.22 * k, b - 1.45 * k, 0.44 * k, 0.85 * k); R('#07080b', x - 0.17 * k, b - 0.62 * k, 0.13 * k, 0.62 * k); R('#07080b', x + 0.05 * k, b - 0.62 * k, 0.13 * k, 0.62 * k); R('#07080b', x - 0.12 * k, b - 1.75 * k, 0.25 * k, 0.28 * k); if (som) { R('#1d2027', x - 0.55 * k, b - 2.05 * k, 1.1 * k, 0.16 * k); R('#2c3039', x - 0.36 * k, b - 2.2 * k, 0.72 * k, 0.16 * k); } if (tel) { halo('#c4dcec', x, b - 1.45 * k, 0.45 * k, 0.6); R('#eef8ff', x - 0.06 * k, b - 1.45 * k, 0.14 * k, 0.2 * k); } }]); }
  for (const [l, y, t, c, z] of [[1, 57, 'DELI', '#e0a04c', -7.2], [-1, 60, 'HOTEL', '#d9923f', -5], [1, 79, 'always', '#e2edf4', -6.4], [-1, 88, 'CAFE', '#d99a4a', -7], [1, 112, 'ora', '#e2edf4', -5], [-1, 124, 'always', '#e2edf4', -6.5]]) cosas.push([y, () => { const [x, b, k] = P(l * 7.2, y, z), w = 1.35 * k, h = 1.3 * k * t.length + 0.5 * k; halo(c, x, b - h / 2, h * 0.75, 0.32); R('#0b0c11', x - w / 2, b - h, w, h); R(mezcla(c, '#000000', 0.45), x - w / 2, b - h, w, 1); R(mezcla(c, '#000000', 0.45), x - w / 2, b - 1, w, 1); L.letras((g) => { g.font = `900 ${1.25 * k}px Arial`; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'top'; [...t].forEach((q, i) => g.fillText(q, x, b - h + 0.3 * k + i * 1.3 * k)); }); }]);
  for (const [u, y] of []) cosas.push([y, () => { const [x, b, k] = P(u, y, CALLE); trama('#8d8d98', x - 1.6 * k, b - 7 * k, 4 * k, 7 * k, (a, v) => { const e = 0.5 - 0.1 * v + Math.sin(v * 7) * 0.09 - 0.12, an = 0.1 + (1 - v) * 0.3; return 0.6 * v * Math.max(0, 1 - Math.abs(a - e - 0.03) / an); }); }]);
  cosas.sort((a, b) => b[0] - a[0]).forEach((c) => c[1]());
}
function medios() {
  const L = capa('medios'), { r: R, trama } = L, r = azar('med'), B = ['#3a3034', '#303239', '#40352f', '#2b2e36', '#3b3a3d'];
  for (let x = -162, i = 0; x < 160; i++) { const w = 9 + r() * 10, libre = x + w > -27 && x < 7, z = libre ? -5 + r() * 7 : 3 + r() * 17, e = edificio(L, { n: `m${i}`, x, w, z, base: B[i % 5], tipo: r() < 0.6 ? 'ladrillo' : 'concreto', lado: 1.6 + r() * 2, col: 2.3 + r() * 0.7 }), q = r();
    if (q < 0.45) { const X = e.x + e.w * 0.3, Y = e.y; R('#17181d', X + 3, Y - 20, 1, 20); R('#17181d', X + 19, Y - 20, 1, 20); for (let k = 0; k < 24; k++) R(mezcla('#1a1717', '#4c423c', Math.sin(k / 24 * 3.14) * (k < 12 ? 1 : 0.5)), X + k, Y - 44, 1, 26); for (let k = 0; k < 9; k++) R('#22252c', X + 12 - k * 1.4, Y - 53 + k, k * 2.8, 1); }
    if (q > 0.35) for (let k = 0; k < 4; k++) { const X = e.x + e.w * 0.55 + k * 13; if (X + 12 > e.x + e.w) break; for (let j = 0; j < 7; j++) R(j ? '#16202f' : '#7b8da2', X + j * 0.7, Y0(e) + j, 11, 1); }
    if (r() < 0.5) { const X = e.x + e.w * 0.9; R('#22262d', X, e.y - 30, 1, 30); R('#8f979f', X - 2, e.y - 32, 5, 9); R('#e8fbff', X, e.y - 22, 1, 1); }
    x += w + (r() < 0.25 ? r() * 2.5 : 0); }
  function Y0(e) { return e.y - 9; }
  L.encima = true; trama('#363c42', 0, 0, L.c.width, L.c.height, (u, v) => 0.1 + v * 0.34); L.encima = false; avenida(L); return L.fin();
}
export function telefono(g, X, Y, W, H, tx = { hora: '3:07', l1: "You're", l2: 'awake.', boton: 'Again.' }) {  // celular: la segunda publicidad, en vertical
  const u = W / 100, q = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(X + x * u), Math.round(Y + y * u), Math.round(w * u), Math.round(h * u)); }, t = (s2, x, y, tam, c, al = 'left', peso = 'bold') => { g.font = `${peso} ${tam * u}px Arial`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s2, X + x * u, Y + y * u); }, alto = H / u;
  q('#0a0c10', 0, 0, 100, alto); const gr = g.createRadialGradient(X + 50 * u, Y + 66 * u, 2, X + 50 * u, Y + 66 * u, 70 * u); gr.addColorStop(0, '#3d5a70'); gr.addColorStop(1, 'rgba(10,12,16,0)'); g.fillStyle = gr; g.fillRect(X, Y, W, H);
  if (tx.solo) { t('THANK', 50, alto * 0.44, 24, '#f2f6f8', 'center', '900'); t('YOU.', 50, alto * 0.62, 24, '#f2f6f8', 'center', '900'); return; }
  q('#7f8b96', 27, 27, 46, 74); q('#05070a', 28.5, 28.5, 43, 71); q('#101a24', 30, 30, 40, 68); t(tx.hora, 50, 41, 13, '#e8f2f8', 'center', '300'); q('#dfe9ef', 31, 52, 38, 24); t(tx.l1, 34, 58.5, 9, '#10161c'); t(tx.l2, 34, 69, 9, '#10161c'); if (tx.boton) q('#2f4657', 31, 79, tx.boton.length > 7 ? 38 : 32, 13); t(tx.boton, tx.boton.length > 7 ? 32.5 : 34, 86, tx.boton.length > 7 ? 6 : 9, '#dfeaf2');
  t('IT ALREADY', 50, 11, 13.5, '#f2f6f8', 'center', '900'); t('KNOWS.', 50, 21.5, 10, '#9fc4da', 'center', '900'); t('ora 9', 50, alto - 9, 8, '#aeb9c1', 'center');
}
let calle;
// Segunda fila: azoteas y muros que asoman detrás de los de enfrente, entre ellos y la avenida
function tras() {
  const r = azar('tras'), L = capa('tras'), { r: R, trama } = L, H = L.c.height, B = ['#3b3233', '#33363d', '#41372f', '#2e3138']; let i = 0;
  for (const [x, w, z, bay] of [[-95, 18, 9], [-76, 15, 12], [-60, 17, 7], [-42, 14, 11, [[1, 1.7]]], [-27.4, 13, 5.4], [2.6, 12.4, 7.6], [15.4, 13, 11.5, [[2, 1.7]]], [29, 17, 8], [47, 15, 13], [63, 16, 9], [80, 15, 11]]) {
    const e = edificio(L, { n: `t${i}`, x, w, z, base: B[i % 4], tipo: i % 3 === 1 ? 'concreto' : 'ladrillo', piedra: '#454952', bay, lado: 0 }); if (i % 2) tinaco(L, e.x + e.w * 0.6, e.y); else { R('#26272c', e.x + 30, e.y - 50, 50, 50); trama('#000000', e.x + 60, e.y - 50, 20, 50, () => 0.5); R('#59606a', e.x + 28, e.y - 52, 54, 2); R('#e8c890', e.x + 50, e.y - 42, 5, 2); }
    R('#22262d', e.x + e.w - 40, e.y - 78, 1, 78); for (const [a, b] of [[-9, 10], [-6, 22], [-4, 34]]) R('#39404a', e.x + e.w - 40 + a, e.y - 78 + b, -a * 2 + 1, 1); i++; }
  { const x = L.X(3.0), y = L.Z(9.7); for (let k = 0; k < 104; k += 24) R('#15171c', x + k, y, 1, 46); R('#15171c', x, y + 30, 104, 1); trama('#b87a2c', x - 20, y - 24, 146, 76, (u, v) => 0.3 - Math.hypot(u - 0.5, v - 0.5) * 0.6); L.letras((g) => { g.font = '900 34px "Arial Narrow", Arial'; g.fillStyle = '#d9a04e'; g.textBaseline = 'middle'; g.fillText('ALDER', x + 2, y + 10, 100); }); }
  antena(L, L.X(-15.6), L.Z(5.4), 74, 1); antena(L, L.X(13.4), L.Z(7.6), 66, 0);
  L.encima = true; trama('#33393f', 0, 0, L.c.width, H, (u, v) => 0.24 + v * 0.3); L.encima = false; return L.fin();
}
function cuadra() {
  if (calle) return calle; const L = capa('cercanos'), N = capa('piezas'), C = capa('cables'), { r: R, trama } = L, H = L.c.height, r = azar('cuadra'); L.teles = 'cercanos';
  edificio(L, { n: 'c0', x: -52, w: 17, z: 5, base: '#4a3a38' }); 
  const b = edificio(L, { n: 'c2', x: -20, w: 13, z: 0.8, base: '#54413c', lado: 2.4, corte: true, esc: 1, piedra: '#5b5c62', piezas: N }), a = edificio(L, { n: 'hero7', x: 1.6, w: 16.4, z: 3.6, base: '#633f39', lado: 2.2, ladoIzq: true, esc: 3, escN: 3, piedra: '#666a72', piezas: N, bay: [[0, 1.6]] });
  const c4 = edificio(L, { n: 'c4', x: 18.4, w: 14, z: 7, base: '#45474e', tipo: 'concreto', esc: 4, piezas: N, bay: [[1.6, 1.6]] }), c5 = edificio(L, { n: 'c5', x: 32.8, w: 19, z: 4, base: '#4d3a36', bay: [[1, 1.6], [5, 1.6]] });
  // Azoteas: caseta de escalera, ductos, tubos, antenas de plato y focos colgados
  const caseta = (x, y) => { R('#2c2a2f', x, y - 46, 44, 46); trama('#000000', x + 28, y - 46, 16, 46, () => 0.55); R('#6c737c', x - 2, y - 48, 48, 2); R('#15171b', x + 7, y - 33, 15, 33); R('#ffe1a6', x + 12, y - 40, 5, 2); trama('#d9a860', x + 2, y - 39, 26, 34, (u, v) => 0.5 - v * 0.5 - Math.abs(u - 0.5) * 0.4); };
  const ducto = (x, y) => { R('#7d858d', x, y - 13, 30, 6); R('#b4bcc3', x, y - 13, 30, 1); R('#4a5057', x, y - 8, 30, 1); for (let i = 5; i < 30; i += 8) R('#4a5057', x + i, y - 13, 1, 6); R('#666e76', x + 23, y - 24, 8, 17); R('#a7afb6', x + 23, y - 24, 8, 1); R('#15171b', x + 25, y - 21, 4, 4); for (const q of [3, 18]) R('#2a2e34', x + q, y - 7, 2, 7); };
  const plato = (x, y) => { R('#6d757d', x + 5, y - 8, 1, 8); for (let i = 0; i < 11; i++) R(i < 5 ? '#c0c8ce' : '#858d95', x + i * 0.8, y - 17 + i, 11 - i * 0.7, 1); R('#2a2e34', x + 11, y - 15, 3, 1); };
  tinaco(L, b.x + 122, b.y); ducto(b.x + 172, b.y); plato(b.x + 110, b.y);  caseta(c4.x + 30, c4.y); ducto(c4.x + 96, c4.y); tinaco(L, c4.x + 160, c4.y); tinaco(L, c5.x + 90, c5.y); caseta(c5.x + 220, c5.y); antena(L, b.x + 40, b.y, 62, 0); antena(L, b.x + 214, b.y, 54, 2); antena(L, a.x + 26, a.y, 58, 1); antena(L, c5.x + 40, c5.y, 60, 0); plato(a.x + 70, a.y); ducto(a.x + 284, a.y);
  R('#2a2f37', a.x + 66, a.y - 62, 2, 62); for (const [q, y] of [[-6, -64], [4, -60], [-1, -40]]) { R('#8d959c', a.x + 66 + q, a.y + y, 5, 17); R('#c6cdd2', a.x + 66 + q, a.y + y, 1, 17); R('#e8fbff', a.x + 68 + q, a.y + y + 14, 1, 1); }
  // Hiedra, grafiti y carteles despegados: cada muro lleva años encima
  for (let i = 0; i < 1500; i++) { const t = r(), y = c4.y + 60 + t * 470, x = c4.x + 2 + Math.pow(r(), 1.7) * (14 + 46 * t) + Math.sin(y * 0.05) * 7; R(['#16241a', '#22382a', '#31503a', '#0e1712'][Math.floor(r() * 4)], x, y, 2, 2); }
  L.letras((g) => { g.globalAlpha = 0.55; g.font = 'italic 900 26px "Arial Black"'; g.fillStyle = '#7f9aa8'; g.strokeStyle = '#0a0c10'; g.lineWidth = 3; g.save(); g.translate(b.x + 128, b.y + 262); g.rotate(-0.07); g.strokeText('WAKE', 0, 0); g.fillText('WAKE', 0, 0); g.restore(); });
  // Luz de los anuncios sobre las cornisas y luz de cada negocio sobre la banqueta
  trama('#c9d6da', a.x + 84, a.y, 226, 60, (u, v) => (0.4 - v * 0.45) * (1 - Math.abs(u - 0.5) * 1.2)); trama('#7fa6bd', b.x + 4, b.y, 110, 60, (u, v) => (0.4 - v * 0.45) * (1 - Math.abs(u - 0.5) * 1.2));
  // Planta baja
  { const y = H - Math.round(3.4 * L.s), x = a.fx, m = Math.round(a.fw * 0.56), cx = x + m + 4, cw = a.fw - m - 9, y1 = y + 14; R('#0c0e12', x, y - 6, a.fw, H - y + 6);
    // Tienda sin empleados: anaqueles, refrigeradores, torniquete y nadie
    R('#cbd8df', x + 5, y1, m - 10, 50); trama('#f6fbfd', x + 5, y1, m - 10, 14, (u, v) => 0.9 - v * 0.8); trama('#7d919c', x + 5, y1 + 20, m - 10, 30, (u, v) => v * 0.7); for (let i = 0; i < 4; i++) R('#ffffff', x + 14 + i * ((m - 20) / 4), y1 + 2, (m - 20) / 4 - 8, 2);
    for (let i = x + 9; i < x + m - 44; i++) for (let k = 0; k < 4; k++) { const q = y1 + 11 + k * 9; if ((i - x) % 3 !== 2) R(['#a8473f', '#4f7f63', '#b8984c', '#55707e', '#8d6a8f', '#d9dfe2'][Math.floor(r() * 6)], i, q + (r() < 0.12 ? 3 : 0), 1, 6); R('#f4fafc', i, q + 6, 1, 1); R('#6a7a84', i, q + 7, 1, 1); } for (let i = 34; i < m - 44; i += 34) R('#8fa0aa', x + i, y1 + 9, 2, 40);
    R('#1b2228', x + m - 40, y1, 2, 50); R('#1b2228', x + m - 20, y1, 1, 50); R('#1b2228', x + m - 7, y1, 2, 50); R('#aebcc5', x + m - 37, y1 + 30, 12, 2); R('#aebcc5', x + m - 32, y1 + 30, 2, 18); R('#54e08a', x + m - 31, y1 + 27, 2, 2); R('#15191d', x + m - 60, y1 + 3, 5, 3); R('#ffffff', x + m - 58, y1 + 5, 1, 1); R('#f4fafc', x + 5, y, m - 10, 10); R('#1b2228', x + 5, y + 10, m - 10, 2);
    // Pizzería: horno, barra, focos, dos clientes y el que atiende
    R('#7a3f20', cx, y1, cw, 50); trama('#f0b25a', cx, y1, cw, 50, (u, v) => 0.95 - v * 0.9); for (let i = 0; i < cw; i += 6) for (let k = 0; k < 4; k++) R('#a8683a', cx + i + (k % 2) * 3, y1 + 8 + k * 5, 5, 1); R('#3a1d12', cx + 6, y1 + 9, 30, 17); R('#150a07', cx + 11, y1 + 14, 20, 10); trama('#ff8a2c', cx + 12, y1 + 17, 18, 7, (u, v) => v); R('#1d1613', cx + 44, y1 + 6, cw - 52, 13); for (let k = 0; k < 4; k++) for (let i = 47; i < cw - 12; i += 3) if (r() < 0.7) R('#e8dcc0', cx + i, y1 + 8 + k * 3, 2, 1);
    R('#4a2a1a', cx, y1 + 32, cw, 18); R('#c98f52', cx, y1 + 32, cw, 2); for (const i of [14, 40, 66, 92]) if (i < cw - 4) { R('#1a1210', cx + i, y1, 1, 4); R('#fff0c0', cx + i - 2, y1 + 4, 5, 2); trama('#ffe0a0', cx + i - 9, y1 + 5, 19, 14, (u, v) => 0.6 - v * 0.6 - Math.abs(u - 0.5) * 0.7); } for (const [i, c, k] of [[24, '#d8d0c4', 20], [52, '#17141a', 26], [64, '#241a1c', 27]]) { R(c, cx + i, y1 + k, 7, 30 - k + 6); R('#5a3a2a', cx + i + 1, y1 + k - 5, 5, 5); } for (const i of [Math.round(cw * 0.33), Math.round(cw * 0.7)]) R('#20140e', cx + i, y1, 2, 50);
    L.letras((g) => { g.textBaseline = 'top'; g.font = 'bold 9px Arial'; g.fillStyle = '#1c2429'; g.fillText('open. always.', x + 14, y + 1); g.font = '900 9px Arial'; g.fillStyle = '#ffc06a'; g.fillText('SLICE $9', cx + cw - 50, y1 + 36); }); trama('#e0a060', x + m, y - 50, a.fw - m, 46, (u, v) => v * 0.3); }
  L.encima = true; trama('#59626e', 0, L.Z(-7), L.c.width, H - L.Z(-7), (u, v) => v * 0.22); L.encima = false; for (const l of [LUCES, TELES, AMBARES]) for (let i = l.length - 1; i >= 0; i--) { const a = VISTAS.get(`${l[i][1]},${l[i][2]}`), b = medio(L, l[i]); if (!a || Math.max(...a.map((v, k) => Math.abs(v - b[k]))) > 24) l.splice(i, 1); }  // fuera las que tapó un mirador
  L.fin();

  // ---- piezas que sobresalen: van en su propio plano, 1.4 m delante de los muros
  const Q = N.r, marco = (x, y, w, h, base, postes) => { for (const q of postes) { Q('#14171c', x + q, y + h, 4, base - y - h + 2); Q('#59616b', x + q, y + h, 1, base - y - h); } for (let i = 0; i < w - 20; i++) Q('#14171c', x + 10 + i, y + h + 3 + Math.abs((i % 66) - 33) * 0.45, 1, 1); Q('#0b0d11', x - 3, y - 3, w + 6, h + 6); Q('#6d7580', x - 3, y - 3, w + 6, 1); Q('#2a2f36', x - 6, y + h + 3, w + 12, 3); Q('#7f8892', x - 6, y + h + 3, w + 12, 1); for (let i = 0; i < 3; i++) { const X = x + w * (i + 0.5) / 3; Q('#1b1e23', X, y - 11, 1, 9); Q('#3a4048', X - 6, y - 12, 13, 3); Q('#f6fbff', X - 5, y - 9, 11, 1); } };
  const ax = a.x + 88, ay = N.Z(9.4), aw = 226, ah = 92, bx = b.x + 8, by = N.Z(8.5), bw = 92, bh = 122; Object.assign(ANUNCIOS, { hamburguesa: [ax, ay, aw, ah], celular: [bx, by, bw, bh] }); marco(ax, ay, aw, ah, a.y, [14, 80, 150, 206]); marco(bx, by, bw, bh, b.y, [12, 74]);
  const neon = (t, x, y, c, tam) => { const w = tam * 1.25, h = t.length * tam * 1.08 + 8; N.trama(c, x - w, y - 14, w * 3, h + 28, (u, v) => 0.5 - Math.hypot((u - 0.5) * 1.2, v - 0.5) * 0.95); Q('#3a4048', x - 5, y + 12, 6, 2); Q('#3a4048', x - 5, y + h - 14, 6, 2); Q('#0d0e12', x, y, w, h); Q(c, x, y, w, 1); Q(c, x, y + h - 1, w, 1); Q(c, x, y, 1, h); Q(c, x + w - 1, y, 1, h); N.letras((g) => { g.font = `900 ${tam}px Arial`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = mezcla(c, '#ffffff', 0.7); [...t].forEach((q, i) => g.fillText(q, x + w / 2, y + 5 + i * tam * 1.08)); }); };
  neon('PIZZA', a.x + a.w - 34, a.y + 130, '#e39a3c', 20); neon('24 H', c4.x + 238, c4.y + 250, '#dfeaf1', 18); cablear(N, b.x + 215, b.y - 50, a.x + 27, a.y - 54, 30); cablear(N, b.x + 41, b.y - 58, b.x + 215, b.y - 50, 12); cablear(N, a.x + 27, a.y - 54, a.x + 88, a.y - 26, 8);
  for (const [q, y] of [[a.fx + 10, a.y + 118], [b.x + b.fw - 14, b.y + 60], [c4.x + 8, c4.y + 160]]) { Q('#8c949b', q, y, 3, 7); Q('#c5ccd1', q + 3, y + 2, 13, 6); Q('#1a1d22', q + 14, y + 3, 3, 4); Q('#ffffff', q + 5, y + 6, 1, 1); }
  { const y = H - Math.round(3.4 * L.s) + 6, x = a.fx + Math.round(a.fw * 0.56); for (let j = 0; j < 16; j++) for (let i = -j * 0.4; i < a.fw * 0.43 + j * 0.4; i++) Q(Math.floor((i + 100) / 9) % 2 ? '#8d2b24' : '#c9bda8', x + i, y + j, 1, 1); trama('#000000', x, y + 17, a.fw * 0.43, 10, (u, v) => 0.6 - v * 0.6); }
  // Ropa olvidada bajo la lluvia, en las escaleras
  for (const [x, y] of [[a.fx + 150, a.y + 146], [b.x + 60, b.y + 146]]) for (let i = 0; i < 4; i++) { Q(['#5c6470', '#6b3f3f', '#8b8578', '#38475a'][i], x + i * 11, y, 8, 13 + (i % 2) * 4); Q('#0d0f13', x + i * 11 + 7, y, 1, 13); }
  N.fin(); // ---- cables que cruzan la calle, más cerca de tu ventana
  for (const [x0, z0, x1, z1, c, g] of [[-26, 5, 27, 8.4, 3.6, 2], [-26, 2.2, 27, 7.2, 3.2, 1], [-26, -4, 27, -1.6, 2.6, 2], [-26, -6.4, 27, -2.2, 2.4, 1]]) for (let x = C.X(x0); x < C.X(x1); x++) { const t = (x - C.X(x0)) / (C.X(x1) - C.X(x0)), y = C.Z(z0 + (z1 - z0) * t - c * 4 * t * (1 - t)); C.r('#08090d', x, y, 1, g); if (x % 23 === 0) C.r('#9fb0bd', x, y + g, 1, 1); }
  C.fin(); const doble = (o) => { const g2 = document.createElement('canvas'); g2.width = o.c.width * 2; g2.height = H * 2; const q = g2.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(o.c, 0, 0, g2.width, g2.height); return g2; };
  const PL = doble(L); { const LB = capa('biblioteca'); biblioteca(LB, -35, 14.6); PL.getContext('2d').drawImage(LB.fin(), 0, PL.height - LB.c.height); } const P2 = doble(N), q = P2.getContext('2d'); lona(q, (b.x + 128) * 2, (b.y + 66) * 2, 136, 236); hamburguesa(q, ax * 2, ay * 2, aw * 2, ah * 2); telefono(q, bx * 2, by * 2, bw * 2, bh * 2);
  calle = { cercanos: PL, piezas: P2, cables: doble(C) }; return calle;
}
export const pintar = { cielo, lejanos, medios, tras, cercanos: () => cuadra().cercanos, piezas: () => cuadra().piezas, cables: () => cuadra().cables };
