// Pinta las capas de la ciudad de noche (sin lluvia: la lluvia va aparte y se mueve).
// Cada capa es un lienzo transparente donde no hay edificio. Medidas en metros, de CIUDAD.
import { CIUDAD } from '../escena/datos.js';

function azar(semilla) {
  let s = 0;
  for (const ch of String(semilla)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hacerRuido(semilla) {
  const r = azar(semilla), N = 512, tabla = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) tabla[i] = r();
  const suave = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi);
    const v = (a, b) => tabla[(((b % N) + N) % N) * N + (((a % N) + N) % N)];
    const a = v(xi, yi), b = v(xi + 1, yi), c = v(xi, yi + 1), d = v(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
const elegir = (r, lista) => lista[Math.floor(r() * lista.length)];
function pesado(r, pares) {  // [[valor, peso], ...]
  const total = pares.reduce((s, p) => s + p[1], 0);
  let x = r() * total;
  for (const [valor, peso] of pares) { if ((x -= peso) < 0) return valor; }
  return pares[0][0];
}

// Lienzo de una capa con funciones para pasar de metros a píxeles
function lienzoCapa(capa) {
  const s = capa.px / capa.ancho, alto = Math.round((capa.z1 - capa.z0) * s);
  const c = document.createElement('canvas');
  c.width = capa.px; c.height = alto;
  const g = c.getContext('2d');
  return { c, g, s, X: (x) => (x + capa.ancho / 2) * s, Z: (z) => (capa.z1 - z) * s, M: (m) => m * s };
}

const LUCES = [['#ffcf8a', 46], ['#ffe2b8', 14], ['#cfe4ff', 18], ['#6a9cff', 8], ['#5af0ff', 7], ['#ff6ad5', 5], ['#ff9a4a', 2]];
// Usuario (2026-12-16): letreros en inglés, publicidades, letreros de neón y casas.
// Nombres y marcas inventados: ninguno es de un negocio real.
const LETREROS = ['HOTEL', 'BAR', '24H', 'MOTEL', 'PHARMACY', 'KARAOKE', 'LAUNDRY', 'NOODLES', 'CAFE', 'CINEMA',
  'LIQUOR', 'ARCADE', 'TATTOO', 'DINER', 'OPEN', 'CLUB', 'PIZZA', 'RAMEN'];
const ANUNCIOS = [
  { marca: 'NOVA', lema: 'THE PHONE THAT LISTENS', fondo: ['#1a3cff', '#7a2aff'], letra: '#ffffff' },
  { marca: 'VOLT', lema: 'ENERGY SODA', fondo: ['#ffe03a', '#ff7a1a'], letra: '#1a0c14' },
  { marca: 'QUICK CASH', lema: 'LOANS 24/7', fondo: ['#1aa860', '#0c5a3a'], letra: '#eaffd8' },
  { marca: '99.1 FM', lema: 'NIGHT RADIO', fondo: ['#ff2a8a', '#5a1aa8'], letra: '#ffffff' },
  { marca: 'DREAMLINE', lema: 'HOTEL & SPA', fondo: ['#e8e0ff', '#8a9cff'], letra: '#1a1430' },
  { marca: 'ZEN NOODLES', lema: 'OPEN LATE', fondo: ['#ff4a3a', '#a81a2a'], letra: '#fff2d0' },
];
const FACHADA_CASA = ['#3a2438', '#2c2a3e', '#40302a', '#283238', '#3a2a44', '#352030', '#2e3430'];
const NEON = ['#ff2ad4', '#3ce0ff', '#ff4a5a', '#a35bff', '#ffb030', '#4aff8a'];

// ---------------------------------------------------------------- cielo
function cielo(capa) {
  const L = lienzoCapa(capa), { g, c } = L, ruido = hacerRuido('nubes');
  const grad = g.createLinearGradient(0, 0, 0, c.height);
  const parada = (z, color) => grad.addColorStop(Math.min(1, Math.max(0, L.Z(z) / c.height)), color);
  parada(420, '#030209'); parada(200, '#0a0718'); parada(90, '#1c1132'); parada(30, '#3a1d4a'); parada(0, '#55264f'); parada(-40, '#3e1c44'); parada(-260, '#140b20');
  g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
  // Nubes bajas de tormenta, iluminadas desde abajo por la ciudad
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let y = 0; y < c.height; y++) {
    const z = capa.z1 - y / L.s, cerca = Math.max(0, 1 - Math.abs(z - 60) / 260);
    for (let x = 0; x < c.width; x++) {
      let n = 0, a = 0.5, f = 1 / 90;
      for (let o = 0; o < 5; o++) { n += a * ruido(x * f, y * f * 2.6); a *= 0.5; f *= 2; }
      const nube = Math.max(0, n - 0.42) * 2.2 * cerca;
      const k = (y * c.width + x) * 4;
      d[k] += nube * 90; d[k + 1] += nube * 52; d[k + 2] += nube * 110;
    }
  }
  g.putImageData(img, 0, 0);
  return L.c;
}

// ---------------------------------------------------------------- edificios
function edificios(capa, o) {
  const L = lienzoCapa(capa), { g } = L, r = azar(capa.nombre);
  const mitad = capa.ancho / 2;
  if (o.baseHasta !== undefined) { g.fillStyle = o.fachada[0]; g.fillRect(0, L.Z(o.baseHasta), L.c.width, L.c.height); }
  if (o.cerro) cerroConCasas(L, capa, o);
  // Huecos sin edificios: la calle frente a la ventana y el pie del cerro
  const libres = [o.calleLibre, o.cerro?.libre].filter(Boolean);
  let x = -mitad - 2;
  const azoteas = [];
  while (x < mitad) {
    let w = o.ancho[0] + r() * (o.ancho[1] - o.ancho[0]);
    let saltar = false;
    for (const [a, b] of libres) {
      if (!(x + w > a && x < b)) continue;
      if (a - x < 4) { x = b; saltar = true; break; }
      w = a - x;  // el edificio de la izquierda llega hasta el hueco
    }
    if (saltar) continue;
    const torre = r() < o.pTorre;
    const tope = torre ? o.alto[1] + r() * o.extraTorre : o.alto[0] + r() * (o.alto[1] - o.alto[0]);
    const fachada = elegir(r, o.fachada);
    const x0 = L.X(x), x1 = L.X(x + w), zt = L.Z(tope);
    // cuerpo con un poco de luz de la calle abajo
    const gr = g.createLinearGradient(0, zt, 0, L.c.height);
    gr.addColorStop(0, fachada); gr.addColorStop(1, o.fachadaAbajo);
    g.fillStyle = gr; g.fillRect(x0, zt, x1 - x0, L.c.height - zt);
    // orilla de arriba que agarra el brillo del cielo
    g.fillStyle = o.orilla; g.fillRect(x0, zt, x1 - x0, Math.max(1, L.M(0.25)));
    // ventanas por piso
    const piso = 3.2, col = o.columna[0] + r() * (o.columna[1] - o.columna[0]);
    const pLuz = o.pLuz * (0.5 + r());
    const vw = col * (0.45 + r() * 0.25), vh = piso * (0.42 + r() * 0.2);
    const nCol = Math.floor((w - 1) / col);
    const margen = (w - nCol * col) / 2;
    for (let zp = tope - piso * 0.9; zp > capa.z0; zp -= piso) {
      const filaApagada = r() < 0.12;
      for (let i = 0; i < nCol; i++) {
        const vx = L.X(x + margen + i * col + (col - vw) / 2), vy = L.Z(zp), ww = L.M(vw), hh = L.M(vh);
        if (!filaApagada && r() < pLuz) {
          const luz = pesado(r, LUCES);
          g.fillStyle = luz; g.globalAlpha = 0.55 + r() * 0.45;
          g.fillRect(vx, vy, ww, hh);
          if (o.detalle && r() < 0.35) {  // persiana o cortina
            g.fillStyle = 'rgba(0,0,0,0.35)';
            for (let k = 0; k < hh; k += Math.max(2, hh / 6)) g.fillRect(vx, vy + k, ww, Math.max(1, hh / 14));
          }
          if (o.detalle && r() < 0.2) { g.fillStyle = 'rgba(10,8,16,0.85)'; g.fillRect(vx + ww * r() * 0.6, vy + hh * 0.35, ww * 0.25, hh * 0.65); }  // silueta
          g.globalAlpha = 1;
        } else {
          g.fillStyle = o.apagada; g.fillRect(vx, vy, ww, hh);
          if (o.detalle && r() < 0.25) { g.fillStyle = 'rgba(120,110,200,0.12)'; g.fillRect(vx, vy, ww * 0.5, hh); }
        }
      }
    }
    azoteas.push({ x, w, tope, torre });
    x += w + (r() < o.pHueco ? 1 + r() * o.hueco : -r() * 0.5);
  }
  // azoteas: tinacos, antenas, aire acondicionado, luces rojas
  for (const a of azoteas) {
    if (o.azoteas) {
      g.fillStyle = o.fachada[0];
      g.fillRect(L.X(a.x - 0.2), L.Z(a.tope + 1.0), L.M(a.w + 0.4), L.M(1.0));  // pretil
      g.fillStyle = o.orilla; g.fillRect(L.X(a.x - 0.2), L.Z(a.tope + 1.0), L.M(a.w + 0.4), Math.max(1, L.M(0.12)));
      if (r() < 0.6) {  // tinaco sobre patas
        const tx = a.x + 1 + r() * (a.w - 4), tz = a.tope + 1;
        g.fillStyle = '#15121e';
        for (const px of [0.3, 2.3]) g.fillRect(L.X(tx + px), L.Z(tz + 2), L.M(0.25), L.M(2));
        g.beginPath(); g.ellipse(L.X(tx + 1.4), L.Z(tz + 3.6), L.M(1.6), L.M(1.8), 0, 0, Math.PI * 2); g.fill();
        g.fillRect(L.X(tx - 0.2), L.Z(tz + 3.6), L.M(3.2), L.M(1.6));
        g.beginPath(); g.moveTo(L.X(tx - 0.3), L.Z(tz + 5.3)); g.lineTo(L.X(tx + 1.4), L.Z(tz + 6.4)); g.lineTo(L.X(tx + 3.1), L.Z(tz + 5.3)); g.fill();
      }
      for (let k = 0; k < 2; k++) if (r() < 0.6) { g.fillStyle = '#1a1724'; g.fillRect(L.X(a.x + r() * (a.w - 2)), L.Z(a.tope + 2), L.M(1.5), L.M(1)); }
    }
    if (a.torre || r() < o.pAntena) {
      const ax = a.x + a.w * (0.3 + r() * 0.4), alto = o.antena[0] + r() * (o.antena[1] - o.antena[0]);
      g.strokeStyle = '#120f1a'; g.lineWidth = Math.max(1, L.M(0.15));
      g.beginPath(); g.moveTo(L.X(ax), L.Z(a.tope)); g.lineTo(L.X(ax), L.Z(a.tope + alto)); g.stroke();
      g.fillStyle = '#ff2a2a'; g.shadowColor = '#ff2a2a'; g.shadowBlur = 10;
      g.beginPath(); g.arc(L.X(ax), L.Z(a.tope + alto), Math.max(1.5, L.M(0.3)), 0, Math.PI * 2); g.fill();
      g.shadowBlur = 0;
    }
    if (a.torre && o.corona && r() < 0.5) {  // corona iluminada
      const col = elegir(r, ['#3ce0ff', '#a35bff', '#ff2ad4']);
      g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 14; g.lineWidth = Math.max(1, L.M(0.6));
      for (let k = 0; k < 3; k++) g.strokeRect(L.X(a.x + 0.5), L.Z(a.tope - k * 3 - 0.5), L.M(a.w - 1), 1);
      g.shadowBlur = 0;
    }
  }
  // letreros de neón
  for (let i = 0; i < o.letreros; i++) {
    const a = elegir(r, azoteas.filter((b) => b.w > 6 && Math.abs(b.x) < mitad * 0.8));
    if (!a) break;
    const texto = elegir(r, LETREROS), color = elegir(r, NEON);
    const vertical = r() < 0.55;
    g.save();
    g.shadowColor = color; g.shadowBlur = Math.max(8, L.M(1.2));
    g.fillStyle = color; g.strokeStyle = color;
    if (vertical) {
      const letra = o.letra, lx = a.x + (r() < 0.5 ? 0.6 : a.w - 0.6 - letra * 1.2), ztop = a.tope - 2 - r() * 6;
      g.fillStyle = '#0c0a12'; g.fillRect(L.X(lx), L.Z(ztop), L.M(letra * 1.2), L.M(letra * 1.15 * texto.length + letra * 0.4));
      g.lineWidth = Math.max(1, L.M(0.12)); g.strokeRect(L.X(lx), L.Z(ztop), L.M(letra * 1.2), L.M(letra * 1.15 * texto.length + letra * 0.4));
      g.fillStyle = color; g.font = `bold ${L.M(letra)}px "Arial Narrow", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
      [...texto].forEach((ch, k) => g.fillText(ch, L.X(lx + letra * 0.6), L.Z(ztop - letra * 0.25 - k * letra * 1.15)));
    } else {
      const alto = o.letra * 1.3, zb = a.tope + 1.2;
      g.font = `bold ${L.M(alto * 0.8)}px "Arial Narrow", Arial, sans-serif`;
      const ancho = g.measureText(texto).width / L.s + alto * 0.6, lx = a.x + (a.w - ancho) / 2;
      g.fillStyle = '#100c18'; g.fillRect(L.X(lx), L.Z(zb + alto), L.M(ancho), L.M(alto));
      g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(texto, L.X(lx + ancho / 2), L.Z(zb + alto / 2));
      g.shadowBlur = 0; g.fillStyle = '#100c18';
      for (const px of [0.2, ancho - 0.4]) g.fillRect(L.X(lx + px), L.Z(zb), L.M(0.2), L.M(1.2));
    }
    g.restore();
  }
  anuncios(L, capa, o, azoteas);
  // bruma: lo lejano se vuelve del color del cielo; abajo sube un resplandor de la calle
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = `rgba(52,30,78,${o.bruma})`; g.fillRect(0, 0, L.c.width, L.c.height);
  const vapor = g.createLinearGradient(0, L.Z(CIUDAD.calle + o.vapor), 0, L.Z(CIUDAD.calle - 5));
  vapor.addColorStop(0, 'rgba(120,40,110,0)'); vapor.addColorStop(1, 'rgba(150,60,130,0.28)');
  g.fillStyle = vapor; g.fillRect(0, 0, L.c.width, L.c.height);
  g.globalCompositeOperation = 'source-over';
  return L.c;
}

// ---------------------------------------------------------------- casas en el cerro
// Un cerro con casas de uno o dos pisos que suben por la ladera: las de arriba se pintan
// primero y las de abajo les tapan la base. Techos planos con tinaco o de dos aguas.
function cerroConCasas(L, capa, o) {
  const { g } = L, k = o.cerro, r = azar(capa.nombre + '-cerro'), ruido = hacerRuido('cerro');
  const mitadCerro = (k.x1 - k.x0) / 2, centro = (k.x0 + k.x1) / 2;
  const alto = (x) => {
    const t = Math.min(1, Math.abs(x - centro) / mitadCerro);
    return CIUDAD.calle + (k.cima - CIUDAD.calle) * (0.5 + 0.5 * Math.cos(Math.PI * t)) + (ruido(x * 0.08, 3) - 0.5) * 3;
  };
  // la ladera
  g.fillStyle = '#100c18';
  g.beginPath(); g.moveTo(L.X(k.x0), L.c.height);
  for (let x = k.x0; x <= k.x1; x += 0.5) g.lineTo(L.X(x), L.Z(alto(x)));
  g.lineTo(L.X(k.x1), L.c.height); g.closePath(); g.fill();
  // terrazas de casas, de arriba hacia abajo
  const paso = 3.2;
  for (let zg = Math.floor((k.cima - CIUDAD.calle) / paso) * paso + CIUDAD.calle; zg >= CIUDAD.calle - 1; zg -= paso) {
    let x = k.x0 + r() * 3;
    while (x < k.x1) {
      const w = 5 + r() * 4, xc = x + w / 2;
      if (alto(xc) < zg + 1 || r() < 0.12) { x += w * (0.5 + r()); continue; }  // fuera del cerro, o un hueco
      casa(L, r, x, zg, w);
      x += w + (r() < 0.25 ? r() * 2 : -r() * 0.6);
    }
  }
}

function casa(L, r, x, base, w) {
  const { g } = L, pisos = r() < 0.55 ? 2 : 1, h = pisos * 2.8 + 0.3;
  const fachada = elegir(r, FACHADA_CASA);
  g.fillStyle = fachada; g.fillRect(L.X(x), L.Z(base + h), L.M(w), L.M(h + 0.4));
  g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(L.X(x), L.Z(base + h), L.M(w), Math.max(1, L.M(0.15)));
  // ventanas y puerta
  const nV = Math.max(1, Math.floor(w / 2.6));
  for (let p = 0; p < pisos; p++) {
    for (let i = 0; i < nV; i++) {
      const vx = x + (w / nV) * (i + 0.5) - 0.55, vz = base + p * 2.8 + 2.1;
      if (p === 0 && i === 0 && r() < 0.7) {  // puerta
        g.fillStyle = r() < 0.3 ? '#ffcf8a' : '#0c0a12';
        g.fillRect(L.X(vx), L.Z(base + 2.1), L.M(0.9), L.M(2.1));
        continue;
      }
      const prendida = r() < 0.45;
      g.fillStyle = prendida ? pesado(r, LUCES) : 'rgba(0,0,0,0.45)';
      g.globalAlpha = prendida ? 0.6 + r() * 0.4 : 1;
      g.fillRect(L.X(vx), L.Z(vz), L.M(1.1), L.M(1.0));
      g.globalAlpha = 1;
      if (prendida && r() < 0.3) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(L.X(vx), L.Z(vz), L.M(1.1), L.M(0.45)); }  // cortina
    }
  }
  const tope = base + h;
  if (r() < 0.55) {  // techo plano con pretil y tinaco
    g.fillStyle = fachada; g.fillRect(L.X(x - 0.1), L.Z(tope + 0.5), L.M(w + 0.2), L.M(0.5));
    if (r() < 0.75) {
      const tx = x + 0.6 + r() * (w - 2.2);
      g.fillStyle = '#0e0b14';
      g.fillRect(L.X(tx), L.Z(tope + 1.9), L.M(1.1), L.M(1.4));
      g.beginPath(); g.ellipse(L.X(tx + 0.55), L.Z(tope + 1.9), L.M(0.55), L.M(0.2), 0, 0, Math.PI * 2); g.fill();
    }
    if (r() < 0.3) {  // tendedero o varillas
      g.strokeStyle = '#1a1622'; g.lineWidth = 1;
      for (const px of [0.3, w - 0.3]) { g.beginPath(); g.moveTo(L.X(x + px), L.Z(tope + 0.5)); g.lineTo(L.X(x + px), L.Z(tope + 1.6)); g.stroke(); }
    }
  } else {  // dos aguas
    g.fillStyle = elegir(r, ['#1a1220', '#241a22', '#18161e']);
    g.beginPath(); g.moveTo(L.X(x - 0.4), L.Z(tope)); g.lineTo(L.X(x + w / 2), L.Z(tope + 1.4 + r() * 0.8)); g.lineTo(L.X(x + w + 0.4), L.Z(tope)); g.closePath(); g.fill();
  }
}

// ---------------------------------------------------------------- publicidad
// Espectaculares sobre las azoteas (tablero iluminado, postes y lámparas) y, en lo lejano,
// pantallas en la fachada de las torres.
function anuncios(L, capa, o, azoteas) {
  if (!o.anuncios) return;
  const { g } = L, r = azar(capa.nombre + '-anuncios'), mitad = capa.ancho / 2;
  const libres = [o.calleLibre, o.cerro?.libre].filter(Boolean);
  const fuera = (a) => !libres.some(([p, q]) => a.x + a.w > p - 2 && a.x < q + 2);
  const candidatas = azoteas.filter((a) => a.w > o.anuncio[0] + 1 && Math.abs(a.x + a.w / 2) < mitad * o.anuncioCerca && fuera(a))
    .sort((a, b) => Math.abs(a.x + a.w / 2) - Math.abs(b.x + b.w / 2));
  const usadas = new Set();
  const orden = ANUNCIOS.map((_, k) => k);  // barajados, para que no se repita uno en la misma capa
  for (let k = orden.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [orden[k], orden[j]] = [orden[j], orden[k]]; }
  for (let i = 0; i < o.anuncios; i++) {
    const a = candidatas.find((b) => !usadas.has(b) && r() < 0.8);
    if (!a) break;
    usadas.add(a);
    const ad = ANUNCIOS[orden[i % orden.length]];
    const [aw, ah] = o.anuncio, x0 = a.x + (a.w - aw) / 2;
    if (o.pantalla || a.torre) {  // pantalla en la fachada, cerca del tope
      tablero(L, ad, x0, a.tope - ah - 2, aw * 0.8, ah * 1.6, true);
      continue;
    }
    const zb = a.tope + (o.azoteas ? 1 : 0) + o.postes;
    g.fillStyle = '#0e0b14';  // estructura
    for (const px of [0.2, 0.5, 0.8]) g.fillRect(L.X(x0 + aw * px - 0.2), L.Z(zb), L.M(0.4), L.M(o.postes + 1));
    g.fillRect(L.X(x0), L.Z(zb), L.M(aw), L.M(0.3));
    tablero(L, ad, x0, zb + 0.3, aw, ah, false);
    // lámparas que lo alumbran desde arriba
    g.save(); g.fillStyle = '#fff2d0'; g.shadowColor = '#fff2d0'; g.shadowBlur = Math.max(6, L.M(0.8));
    for (let k = 0; k < 3; k++) g.fillRect(L.X(x0 + aw * (k + 0.5) / 3 - 0.3), L.Z(zb + ah + 0.9), L.M(0.6), Math.max(2, L.M(0.25)));
    g.restore();
  }
}

function tablero(L, ad, x0, zb, aw, ah, vertical) {
  const { g } = L, X0 = L.X(x0), Y0 = L.Z(zb + ah), W = L.M(aw), H = L.M(ah);
  g.save();
  const gr = g.createLinearGradient(X0, Y0, X0 + W, Y0 + H);
  gr.addColorStop(0, ad.fondo[0]); gr.addColorStop(1, ad.fondo[1]);
  g.globalAlpha = 0.85; g.shadowColor = ad.fondo[0]; g.shadowBlur = Math.max(6, L.M(1));
  g.fillStyle = gr; g.fillRect(X0, Y0, W, H);
  g.shadowBlur = 0; g.globalAlpha = 1;
  // figura simple: un círculo de luz que sugiere el producto
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.beginPath(); g.arc(X0 + W * (vertical ? 0.5 : 0.82), Y0 + H * (vertical ? 0.7 : 0.5), Math.min(W, H) * 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = ad.letra; g.textBaseline = 'middle';
  g.textAlign = vertical ? 'center' : 'left';
  const tx = vertical ? X0 + W / 2 : X0 + W * 0.06;
  g.font = `900 ${Math.max(6, H * (vertical ? 0.16 : 0.42))}px "Arial Black", Arial, sans-serif`;
  g.fillText(ad.marca, tx, Y0 + H * (vertical ? 0.22 : 0.38), W * 0.9);
  g.font = `bold ${Math.max(4, H * (vertical ? 0.07 : 0.17))}px Arial, sans-serif`;
  g.fillText(ad.lema, tx, Y0 + H * (vertical ? 0.36 : 0.74), W * (vertical ? 0.9 : 0.7));
  g.restore();
}

const AJUSTES = {
  lejanos: {
    ancho: [12, 34], alto: [8, 45], pTorre: 0.18, extraTorre: 45, pHueco: 0.25, hueco: 10, baseHasta: -15,
    fachada: ['#120d20', '#151026', '#0f0b1b'], fachadaAbajo: '#24163a', orilla: '#3a2a58', apagada: 'rgba(0,0,0,0.25)',
    columna: [2.2, 3.4], pLuz: 0.16, detalle: false, azoteas: false, pAntena: 0.15, antena: [4, 14], corona: true, letreros: 0, letra: 4,
    bruma: 0.42, vapor: 30,
    anuncios: 2, anuncio: [12, 9], anuncioCerca: 0.4, pantalla: true, postes: 0,
  },
  medios: {
    ancho: [9, 22], alto: [-2, 20], pTorre: 0.1, extraTorre: 14, pHueco: 0.35, hueco: 5, baseHasta: -14,
    fachada: ['#18122a', '#1c1530', '#14101f', '#20182c'], fachadaAbajo: '#2c1a3e', orilla: '#4a3468', apagada: 'rgba(0,0,0,0.3)',
    columna: [1.8, 2.8], pLuz: 0.24, detalle: true, azoteas: true, pAntena: 0.3, antena: [3, 8], corona: false, letreros: 10, letra: 1.6,
    bruma: 0.22, vapor: 18,
    // Cerro con casas detrás de la calle (propuesta: el usuario pidió casas, sin lugar)
    cerro: { x0: -40, x1: 34, cima: 12, libre: [-24, 20] },
    anuncios: 3, anuncio: [12, 4.5], anuncioCerca: 0.5, postes: 2.5,
  },
  cercanos: {
    ancho: [14, 26], alto: [-1, 6], pTorre: 0.15, extraTorre: 9, pHueco: 0.5, hueco: 4,
    fachada: ['#1e1830', '#231a34', '#1a1428'], fachadaAbajo: '#33203f', orilla: '#5a4278', apagada: 'rgba(0,0,0,0.35)',
    columna: [1.9, 2.6], pLuz: 0.3, detalle: true, azoteas: true, pAntena: 0.4, antena: [2, 5], corona: false, letreros: 5, letra: 0.9,
    bruma: 0.06, vapor: 10, calleLibre: [-7, 8],
    anuncios: 2, anuncio: [8, 3], anuncioCerca: 0.4, postes: 1.5,
  },
};

export function pintarCapas() {
  return CIUDAD.capas.map((capa) => ({
    capa,
    lienzo: capa.nombre === 'cielo' ? cielo(capa) : edificios(capa, AJUSTES[capa.nombre]),
  }));
}
