// Texturas hechas por código, en dos estilos: realista y pintado a mano.
// Todas se repiten sin costura (el ruido es periódico) y cada una dice cuántos metros
// mide un cuadro, para ponerla a escala real en el cuarto.
// Las realistas traen además un mapa de altura (relieve).

// --- Azar con semilla: misma semilla, misma textura
function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Ruido de valor periódico: se repite cada 'periodo' celdas.
function hacerRuido(semilla) {
  const r = azar(semilla), N = 256, tabla = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) tabla[i] = r();
  const suave = (t) => t * t * (3 - 2 * t);
  return (x, y, periodo) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi);
    const m = (v) => ((v % periodo) + periodo) % periodo;
    const v = (a, b) => tabla[(m(b) % N) * N + (m(a) % N)];
    const a = v(xi, yi), b = v(xi + 1, yi), c = v(xi, yi + 1), d = v(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
function fbm(ruido, u, v, base, octavas) {  // u, v en 0..1
  let s = 0, amp = 0.5, total = 0, p = base;
  for (let o = 0; o < octavas; o++) { s += amp * ruido(u * p, v * p, p); total += amp; amp *= 0.5; p *= 2; }
  return s / total;
}

const mezcla = (a, b, t) => a + (b - a) * t;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const limitar = (x) => Math.max(0, Math.min(255, x));

function lienzo(n) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
}

// Llena píxel por píxel: f(u, v) -> [r, g, b, altura 0..1]
function pintar(n, f) {
  const color = lienzo(n), altura = lienzo(n);
  const cc = color.getContext('2d'), ca = altura.getContext('2d');
  const ic = cc.createImageData(n, n), ia = ca.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const [r, g, b, h] = f((x + 0.5) / n, (y + 0.5) / n);
    const k = (y * n + x) * 4;
    ic.data[k] = limitar(r); ic.data[k + 1] = limitar(g); ic.data[k + 2] = limitar(b); ic.data[k + 3] = 255;
    const a = limitar((h ?? 0.5) * 255);
    ia.data[k] = ia.data[k + 1] = ia.data[k + 2] = a; ia.data[k + 3] = 255;
  }
  cc.putImageData(ic, 0, 0); ca.putImageData(ia, 0, 0);
  return { color, altura };
}

// ---------------------------------------------------------------- piso de madera
// Duelas de 14 cm a lo largo (norte-sur), con uniones escalonadas. Un cuadro = 2 m.
function pisoRealista() {
  const ruido = hacerRuido(11), r = azar(12), tablas = 14, largo = [];
  for (let i = 0; i < tablas; i++) largo.push({ corte: r(), tono: r(), corte2: r() });
  const claro = hex('#7a4a2c'), oscuro = hex('#3e2214');
  return pintar(1024, (u, v) => {
    const t = Math.floor(u * tablas), du = u * tablas - t, P = largo[t];
    const cortes = [P.corte, (P.corte + 0.5) % 1];
    const enUnion = cortes.some((c) => Math.abs(((v - c + 1.5) % 1) - 0.5) < 0.002);
    const tramo = v < cortes[0] || v >= cortes[1] ? 0 : 1;
    const tono = (P.tono + tramo * 0.37) % 1;
    const veta = fbm(ruido, u * 0.6 + t * 0.13, v * 0.08, 32, 4);
    const anillos = 0.5 + 0.5 * Math.sin((veta * 40 + du * 3 + tono * 9) * Math.PI);
    const poro = fbm(ruido, u, v, 256, 2);
    let k = 0.35 + tono * 0.35 + anillos * 0.22 + (poro - 0.5) * 0.25;
    let c = claro.map((x, i) => mezcla(oscuro[i], x, Math.min(1, Math.max(0, k))));
    let h = 0.55 + anillos * 0.08 + (poro - 0.5) * 0.1;
    if (du < 0.025 || du > 0.975 || enUnion) { c = c.map((x) => x * 0.25); h = 0.05; }
    return [...c, h];
  });
}
function pisoPintado() {
  const r = azar(21), tablas = 14, tonos = ['#8a5230', '#9a5e36', '#7d4828', '#a3683c'].map(hex), info = [];
  for (let i = 0; i < tablas; i++) info.push({ corte: r(), tono: Math.floor(r() * 4), linea: r() });
  return pintar(512, (u, v) => {
    const t = Math.floor(u * tablas), du = u * tablas - t, P = info[t];
    const union = Math.abs(((v - P.corte + 1.5) % 1) - 0.5) < 0.004 || Math.abs(((v - P.corte + 1) % 1) - 0.5) < 0.004;
    let c = tonos[(P.tono + (v > P.corte ? 1 : 0)) % 4];
    const veta = Math.abs(du - 0.3 - 0.15 * Math.sin(v * 12 + P.linea * 6)) < 0.03 || Math.abs(du - 0.72 - 0.1 * Math.sin(v * 9 + P.linea * 3)) < 0.025;
    if (veta) c = c.map((x) => x * 0.8);
    if (du < 0.06) c = c.map((x) => x * 1.15);  // borde con luz
    if (du > 0.94 || union) c = hex('#2a160c');
    return [...c, 0.5];
  });
}

// ---------------------------------------------------------------- muro de yeso pintado
// Morado oscuro, como en la imagen final. Un cuadro = 2 m.
function muroRealista() {
  const ruido = hacerRuido(31), base = hex('#3b3552');
  return pintar(512, (u, v) => {
    const manchas = fbm(ruido, u, v, 4, 4), grano = fbm(ruido, u, v, 128, 2);
    const k = 0.85 + (manchas - 0.5) * 0.35 + (grano - 0.5) * 0.12;
    return [...base.map((x) => x * k), 0.5 + (grano - 0.5) * 0.4];
  });
}
function muroPintado() {
  const ruido = hacerRuido(41), base = hex('#4a3f6b');
  return pintar(512, (u, v) => {
    const trazo = ruido(u * 48, v * 3, 48);  // pinceladas verticales
    const k = 0.92 + (trazo - 0.5) * 0.16;
    return [...base.map((x) => x * k), 0.5];
  });
}

// ---------------------------------------------------------------- ladrillo
// Ladrillo de 21.5 × 6.5 cm con junta de 1 cm. Un cuadro = 0.9 m (4 ladrillos × 12 hileras).
function ladrilloRealista() {
  const ruido = hacerRuido(51), r = azar(52), filas = 12, cols = 4, tonos = [];
  for (let i = 0; i < filas * cols; i++) tonos.push(r());
  const a = hex('#5a2e2a'), b = hex('#3a2230'), junta = hex('#2a2630');
  return pintar(512, (u, v) => {
    const f = Math.floor(v * filas), dv = v * filas - f;
    const uu = (u + (f % 2) * 0.5 / cols) % 1, c = Math.floor(uu * cols), du = uu * cols - c;
    const grano = fbm(ruido, u, v, 64, 3);
    if (dv < 0.13 || du < 0.045) return [...junta.map((x) => x * (0.8 + grano * 0.4)), 0.1];
    const t = tonos[f * cols + c];
    const k = 0.8 + (grano - 0.5) * 0.5;
    return [...a.map((x, i) => mezcla(b[i], x, t) * k), 0.6 + (grano - 0.5) * 0.3];
  });
}
function ladrilloPintado() {
  const r = azar(62), filas = 12, cols = 4, tonos = ['#6b3436', '#5c2f3a', '#73403a'].map(hex), elegido = [];
  for (let i = 0; i < filas * cols; i++) elegido.push(Math.floor(r() * 3));
  return pintar(512, (u, v) => {
    const f = Math.floor(v * filas), dv = v * filas - f;
    const uu = (u + (f % 2) * 0.5 / cols) % 1, c = Math.floor(uu * cols), du = uu * cols - c;
    if (dv < 0.14 || du < 0.05) return [...hex('#241d2b'), 0.5];
    let col = tonos[elegido[f * cols + c]];
    if (dv > 0.82) col = col.map((x) => x * 0.8);  // sombra abajo de cada ladrillo
    if (dv < 0.24) col = col.map((x) => x * 1.15);
    return [...col, 0.5];
  });
}

// ---------------------------------------------------------------- techo
// Concreto oscuro. Un cuadro = 2 m.
function techoRealista() {
  const ruido = hacerRuido(71), base = hex('#25222e');
  return pintar(512, (u, v) => {
    const m = fbm(ruido, u, v, 8, 5), poro = ruido(u * 256, v * 256, 256);
    const k = 0.8 + (m - 0.5) * 0.5 - (poro > 0.93 ? 0.3 : 0);
    return [...base.map((x) => x * k), 0.5 + (m - 0.5) * 0.3 - (poro > 0.93 ? 0.3 : 0)];
  });
}
function techoPintado() {
  return pintar(256, (u, v) => {
    const panel = (u % 0.5 < 0.012) || (v % 0.5 < 0.012);
    return [...hex(panel ? '#17141f' : '#2b2638'), 0.5];
  });
}

// ---------------------------------------------------------------- metal
// Lámina cepillada. Un cuadro = 1 m.
function metalRealista() {
  const ruido = hacerRuido(81), base = hex('#5d6170');
  return pintar(512, (u, v) => {
    const cepillo = ruido(u * 4, v * 256, 4), m = fbm(ruido, u, v, 4, 3);
    const k = 0.85 + (cepillo - 0.5) * 0.25 + (m - 0.5) * 0.2;
    return [...base.map((x) => x * k), 0.5 + (cepillo - 0.5) * 0.15];
  });
}
function metalPintado() {
  return pintar(256, (u, v) => {
    const brillo = Math.abs(u - v * 0.3 - 0.35) < 0.06;
    return [...hex(brillo ? '#8a90a3' : '#5a5f70'), 0.5];
  });
}

// ---------------------------------------------------------------- tela
// Sábana morada, tejido fino. Un cuadro = 0.5 m.
function telaRealista() {
  const ruido = hacerRuido(91), base = hex('#4b2f6e');
  return pintar(512, (u, v) => {
    const hilo = 0.5 + 0.25 * Math.sin(u * 2 * Math.PI * 128) * Math.sin(v * 2 * Math.PI * 128);
    const arruga = fbm(ruido, u, v, 3, 4);
    const k = 0.75 + (arruga - 0.5) * 0.6 + (hilo - 0.5) * 0.15;
    return [...base.map((x) => x * k), 0.4 + arruga * 0.3];
  });
}
function telaPintado() {
  const ruido = hacerRuido(95);
  return pintar(256, (u, v) => {
    const a = ruido(u * 3, v * 3, 3);
    return [...hex(a > 0.55 ? '#5b3a85' : a > 0.4 ? '#4c2f72' : '#3f275f'), 0.5];
  });
}

export const MATERIALES = {
  piso: { nombre: 'Piso de madera (duela de 14 cm)', metros: 2, realista: pisoRealista, pintado: pisoPintado, aspereza: 0.65 },
  muro: { nombre: 'Muro de yeso pintado', metros: 2, realista: muroRealista, pintado: muroPintado, aspereza: 0.9 },
  ladrillo: { nombre: 'Ladrillo (pared este)', metros: 0.9, realista: ladrilloRealista, pintado: ladrilloPintado, aspereza: 0.95 },
  techo: { nombre: 'Techo de concreto', metros: 2, realista: techoRealista, pintado: techoPintado, aspereza: 0.95 },
  metal: { nombre: 'Metal cepillado (rack, estante, ducto)', metros: 1, realista: metalRealista, pintado: metalPintado, aspereza: 0.45, metal: 0.6 },
  tela: { nombre: 'Tela de la cama', metros: 0.5, realista: telaRealista, pintado: telaPintado, aspereza: 1 },
};

const cache = new Map();
export function textura(material, estilo) {
  const clave = `${material}/${estilo}`;
  if (!cache.has(clave)) cache.set(clave, MATERIALES[material][estilo]());
  return cache.get(clave);
}
