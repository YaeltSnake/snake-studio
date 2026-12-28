// Modelos por piezas para los estilos con material. La caja de datos.js sigue siendo
// la medida y el choque; aquí solo cambia lo que se ve.
// Ejes locales de cada modelo (antes del giro): origen al centro de la base,
// +x a lo ancho, +y hacia arriba, +z al frente (el sur del motor, hacia el cuarto).
import * as THREE from '../libs/three.module.js';
import { MATERIALES, textura } from '../js/texturas.js';
import { v } from '../js/unidades.js';
import { pintar } from './pincel.js';
import * as rec from './recamara.js';
import { librero } from './librero.js';
import { rack as dibujarRack, PARTES, FOCOS, caido, pintarBateria } from './rack.js';
import { VIDRIO } from '../js/reflejo.js';

// ---------------------------------------------------------------- ayudas
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cacheMat = new Map();
function M(color, aspereza = 0.6, metal = 0, extra = {}) {
  const clave = JSON.stringify([color, aspereza, metal, extra]);
  if (!cacheMat.has(clave)) cacheMat.set(clave, new THREE.MeshStandardMaterial({ color, roughness: aspereza, metalness: metal, ...extra }));
  return cacheMat.get(clave);
}
const BRILLO = (color, i = 1) => M('#000000', 0.4, 0, { emissive: color, emissiveIntensity: i });

// Material con textura a escala real: las UV de cajaR vienen en metros.
function matTex(clave, tinte = null, aspereza = null) {
  const id = `tex/${clave}/${tinte}/${aspereza}`;
  if (cacheMat.has(id)) return cacheMat.get(id);
  const Mt = MATERIALES[clave], t = textura(clave, 'realista');
  const mapa = new THREE.CanvasTexture(t.color);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping;
  mapa.repeat.set(1 / Mt.metros, 1 / Mt.metros);
  mapa.anisotropy = 8;
  const relieve = new THREE.CanvasTexture(t.altura);
  relieve.wrapS = relieve.wrapT = THREE.RepeatWrapping;
  relieve.repeat.copy(mapa.repeat);
  const m = new THREE.MeshStandardMaterial({ map: mapa, bumpMap: relieve, bumpScale: 1, roughness: aspereza ?? Mt.aspereza, metalness: Mt.metal ?? 0 });
  if (tinte) m.color = new THREE.Color(tinte);
  cacheMat.set(id, m);
  return m;
}

// Caja con orillas redondeadas, centrada en el origen. Las orillas redondas son las
// que atrapan la luz y quitan la cara de «bloque».
const cacheGeo = new Map();
function cajaR(w, h, d, r = 0.004) {
  const clave = [w, h, d, r].map((x) => x.toFixed(4)).join();
  if (cacheGeo.has(clave)) return cacheGeo.get(clave);
  r = Math.max(0.0005, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
  const x = w / 2 - r, y = h / 2 - r, e = Math.min(r, x * 0.9, y * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-x + e, -y); s.lineTo(x - e, -y); s.absarc(x - e, -y + e, e, -Math.PI / 2, 0);
  s.lineTo(x, y - e); s.absarc(x - e, y - e, e, 0, Math.PI / 2);
  s.lineTo(-x + e, y); s.absarc(-x + e, y - e, e, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + e); s.absarc(-x + e, -y + e, e, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-4, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 3, curveSegments: 4 });
  g.translate(0, 0, -Math.max(1e-4, d - 2 * r) / 2);
  g.computeVertexNormals();
  cacheGeo.set(clave, g);
  return g;
}

// Pone una malla en el grupo
function pon(grupo, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  grupo.add(m);
  return m;
}
// Barra (cilindro) de un punto a otro
function barra(grupo, a, b, r, mat, lados = 10) {
  const largo = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, largo, lados), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  grupo.add(m);
  return m;
}
function tubo(grupo, puntos, r, mat) {
  const curva = new THREE.CatmullRomCurve3(puntos);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curva, Math.max(16, puntos.length * 12), r, 6), mat);
  grupo.add(m);
  return m;
}
function azar(semilla) {
  let s = 0;
  for (const ch of String(semilla)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- texturas dibujadas
function lienzo(w, h, f) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Pantalla con texto. 'lineas' es una lista de [texto, color?].
function pantallaTex(lineas, { color, w = 512, h = 384, tam = 26, crt = false, fondo = '#030405', margen = 18 }) {
  return lienzo(w, h, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    g.font = `${tam}px Consolas, "Courier New", monospace`;
    g.textBaseline = 'top';
    lineas.forEach((l, i) => {
      const [txt, col] = Array.isArray(l) ? l : [l, color];
      g.fillStyle = col; g.shadowColor = col; g.shadowBlur = crt ? 10 : 2;
      g.fillText(txt, margen, margen + i * tam * 1.25);
    });
    g.shadowBlur = 0;
    if (crt) {
      g.fillStyle = 'rgba(0,0,0,0.38)';
      for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
      const vi = g.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, h * 0.8);
      vi.addColorStop(0, 'rgba(0,0,0,0)'); vi.addColorStop(1, 'rgba(0,0,0,0.8)');
      g.fillStyle = vi; g.fillRect(0, 0, w, h);
    }
  });
}
// Vidrio que refleja el cuarto, apenas delante de la pantalla
const vidrio = (g, geo, x, y, z) => { const m = pon(g, geo, VIDRIO, x, y, z); m.userData.adorno = true; m.renderOrder = 3; return m; };
const matPantalla = (tex, i = 1) => new THREE.MeshStandardMaterial({ color: '#050505', emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: i, roughness: 0.9, metalness: 0 });

// Teclado visto desde arriba. 'punto' dibuja el botón rojo para el puntero.
function tecladoTex(cols, filas, { punto = false, w = 1024, h = 384 } = {}) {
  return lienzo(w, h, (g) => {
    g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, w, h);
    const m = 10, kw = (w - m * 2) / cols, kh = (h - m * 2) / filas;
    for (let f = 0; f < filas; f++) {
      const desfase = [0, 0.25, 0.5, 0.75, 0, 0][f] * kw;
      for (let c = 0; c < cols; c++) {
        const x = m + c * kw + (f === filas - 1 ? 0 : desfase * 0.4), y = m + f * kh;
        let ancho = kw - 8;
        if (f === filas - 1 && c === Math.floor(cols / 2) - 2) { ancho = kw * 5 - 8; c += 4; }
        if (x + ancho > w - m) continue;
        g.fillStyle = '#1e1e22'; g.fillRect(x + 4, y + 4, ancho, kh - 8);
        g.fillStyle = '#2a2a30'; g.fillRect(x + 6, y + 6, ancho - 4, kh - 14);
        g.fillStyle = 'rgba(200,200,210,0.55)'; g.fillRect(x + 12, y + 12, 6, 6);
      }
    }
    if (punto) { g.fillStyle = '#d0202a'; g.beginPath(); g.arc(w / 2 + kw * 0.3, h * 0.66, 9, 0, Math.PI * 2); g.fill(); }
  });
}

function pcbTex(semilla) {
  const r = azar(semilla);
  return lienzo(256, 256, (g) => {
    g.fillStyle = '#0d4a2a'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(214,180,90,0.55)'; g.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      let x = r() * 256, y = r() * 256;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 3; k++) { if (r() > 0.5) x = r() * 256; else y = r() * 256; g.lineTo(x, y); }
      g.stroke();
      g.fillStyle = '#d8b45a'; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(240,240,240,0.7)';
    for (let i = 0; i < 12; i++) g.fillRect(r() * 240, r() * 240, 10 + r() * 14, 2);
  });
}

// ---------------------------------------------------------------- textos de pantallas (plan.md)
const VERDE = '#39ff7a', AMBAR = '#ffb030', CIAN = '#3ce0ff', ROJO = '#ff4a5a', LILA = '#d8ccff';
const TEXTO = {
  crt_verde: ['> vigilando red', '  4 equipos', '> 10.0.0.12 ok', '> 10.0.0.31 ??', ['> 10.0.0.99 !!', '#c8ff9a'], '> _'],
  crt_ambar: ['GET /llave 403', 'GET /llave 403', 'ssh denegado', 'reintento 14...'],
  laptop: [['root@cuarto:~# nmap -sV 10.0.0.0/24', '#e8e8f0'], ['Starting scan ...', '#8a8aa0'],
    ['10.0.0.12  22/tcp  ssh    open', VERDE], ['10.0.0.31  80/tcp  http   open', VERDE],
    ['10.0.0.99  ???     ???    filtered', ROJO], ['root@cuarto:~# ssh root@10.0.0.99', '#e8e8f0'], ['Permission denied (publickey).', ROJO], ['root@cuarto:~# _', '#e8e8f0']],
  monitor_ip: [['MAPA DE RED  ·  10.0.0.0/24            03:17:42', '#ffffff'], ['', CIAN],
    ['IP           MAC                EQUIPO      ESTADO', '#6a8a9a'],
    ['10.0.0.1     a4:2b:b0:11:3c:01  puerta      ok', CIAN], ['10.0.0.7     3c:5a:b4:8e:20:7e  nas         ok', CIAN],
    ['10.0.0.12    b8:27:eb:44:19:0c  camara-01   ok', CIAN], ['10.0.0.31    ??:??:??:??:??:??  ?           ??', AMBAR],
    ['10.0.0.99    de:ad:be:ef:00:99  UMBRAL      !!', ROJO], ['', CIAN], ['paquetes 18 223   perdidos 0   latencia 4 ms', '#6a8a9a']],
  monitor_vertical: [['tail -f auth.log', '#ffffff'], '', '03:16:58 sshd accepted', '03:17:01 cron session', '03:17:05 sshd failed', '03:17:05 sshd failed', '03:17:06 sshd failed',
    ['03:17:09 ?? 10.0.0.99', ROJO], '03:17:12 sshd failed', '03:17:20 kernel usb 1-2', '03:17:21 new device', '03:17:33 sshd failed', ['03:17:40 ?? 10.0.0.99', ROJO], '_'],
};

// ---------------------------------------------------------------- pantallas
function crt(c, carcasa, colorTexto, conPie) {
  const g = new THREE.Group(), W = c.ancho, H = c.alto, D = c.largo, pie = conPie ? 0.025 : 0;
  const Hc = H - pie, Db = D * 0.36, y = pie + Hc / 2;
  const mc = M(carcasa, 0.55);
  if (conPie) pon(g, cajaR(W * 0.55, pie, D * 0.6, 0.006), mc, 0, pie / 2, 0);
  pon(g, cajaR(W, Hc, Db, 0.02), mc, 0, y, D / 2 - Db / 2);
  const cola = new THREE.CylinderGeometry(0.7071, 0.7071 * 0.62, 1, 4, 1);
  cola.rotateY(Math.PI / 4); cola.rotateX(Math.PI / 2);
  cola.scale(W * 0.92, Hc * 0.88, D - Db + 0.01);
  pon(g, cola, mc, 0, y - Hc * 0.04, -Db / 2);
  pon(g, new THREE.PlaneGeometry(W * 0.86, Hc * 0.8), M('#050506', 0.3), 0, y + Hc * 0.03, D / 2 + 0.0008);
  const tex = pantallaTex(TEXTO[c.nombre], { color: colorTexto, crt: true, tam: 30 });
  // Vidrio un poco abombado
  const pantalla = pon(g, new THREE.PlaneGeometry(W * 0.78, Hc * 0.7, 8, 8), matPantalla(tex, 1.1), 0, y + Hc * 0.03, D / 2 + 0.004);
  const pos = pantalla.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i) / (W * 0.39), py = pos.getY(i) / (Hc * 0.35);
    pos.setZ(i, 0.012 * (1 - 0.5 * (px * px + py * py)));
  }
  pantalla.geometry.computeVertexNormals(); vidrio(g, pantalla.geometry, 0, y + Hc * 0.03, D / 2 + 0.005);
  pon(g, new THREE.SphereGeometry(0.004, 8, 6), BRILLO(colorTexto, 2), W * 0.38, pie + Hc * 0.07, D / 2 + 0.002);
  for (let i = 0; i < 6; i++) pon(g, cajaR(W * 0.5, 0.006, 0.004, 0.001), M('#000000', 0.9), 0, y + Hc * 0.42 - i * 0.012, -D / 2 + 0.06, -0.6);
  return g;
}

function monitorPlano(c, alto, anchoPanel, texto, w, h, tam) {
  const g = new THREE.Group(), negro = M('#121216', 0.45, 0.2);
  pon(g, cajaR(anchoPanel * 0.45, 0.014, c.largo * 0.9, 0.006), negro, 0, 0.007, 0);
  pon(g, cajaR(0.05, c.alto - alto * 0.5, 0.025, 0.006), negro, 0, (c.alto - alto * 0.5) / 2, -c.largo * 0.25);
  const yp = c.alto - alto / 2;
  pon(g, cajaR(anchoPanel, alto, 0.022, 0.004), negro, 0, yp, -c.largo * 0.18);
  const tex = pantallaTex(TEXTO[c.nombre], { color: LILA, w, h, tam, fondo: '#05070c' });
  pon(g, new THREE.PlaneGeometry(anchoPanel - 0.014, alto - 0.024), matPantalla(tex, 0.9), 0, yp + 0.004, -c.largo * 0.18 + 0.0115);
  vidrio(g, new THREE.PlaneGeometry(anchoPanel - 0.014, alto - 0.024), 0, yp + 0.004, -c.largo * 0.18 + 0.0125);
  pon(g, new THREE.SphereGeometry(0.0025, 6, 4), BRILLO('#ffffff', 1), anchoPanel * 0.45, yp - alto / 2 + 0.006, -c.largo * 0.18 + 0.012);
  return g;
}

// Laptop negra de trabajo: chasis mate, teclado cóncavo, botón rojo de puntero, sin logotipos.
function laptop(c) {
  const g = new THREE.Group(), negro = M('#18181a', 0.78, 0.05), W = c.ancho, D = c.largo;
  pon(g, cajaR(W, 0.019, D, 0.005), negro, 0, 0.0095, 0);
  const teclado = pon(g, new THREE.PlaneGeometry(W * 0.86, D * 0.42), M('#ffffff', 0.7, 0, { map: tecladoTex(15, 6, { punto: true }) }), 0, 0.0192, -D * 0.12, -Math.PI / 2);
  teclado.receiveShadow = true;
  pon(g, new THREE.CylinderGeometry(0.0035, 0.0035, 0.004, 12), M('#c41e28', 0.9), 0.006, 0.021, -D * 0.12 + D * 0.42 * 0.16);
  pon(g, new THREE.PlaneGeometry(W * 0.3, D * 0.04), M('#101012', 0.5), 0, 0.0192, D * 0.14, -Math.PI / 2);
  pon(g, new THREE.PlaneGeometry(W * 0.3, D * 0.2), M('#1c1c1f', 0.35), 0, 0.0192, D * 0.29, -Math.PI / 2);
  // Tapa abierta unos 105 grados
  const bisagra = new THREE.Group();
  bisagra.position.set(0, 0.019, -D / 2 + 0.004);
  bisagra.rotation.x = -0.26;
  g.add(bisagra);
  const altoTapa = D * 0.96;
  pon(bisagra, cajaR(W, altoTapa, 0.007, 0.003), negro, 0, altoTapa / 2, -0.0035);
  const tex = pantallaTex(TEXTO.laptop, { color: '#e8e8f0', w: 1024, h: 640, tam: 30, fondo: '#07080c' });
  pon(bisagra, new THREE.PlaneGeometry(W * 0.9, altoTapa * 0.82), matPantalla(tex, 0.9), 0, altoTapa * 0.53, 0.0003); vidrio(bisagra, new THREE.PlaneGeometry(W * 0.9, altoTapa * 0.82), 0, altoTapa * 0.53, 0.001);
  const etiqueta = lienzo(256, 128, (x) => { x.fillStyle = '#ff2ad4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#0a0a0a'; x.font = 'bold 72px Consolas, monospace'; x.fillText('0x1F', 34, 92); });
  pon(bisagra, new THREE.PlaneGeometry(0.06, 0.03), M('#ffffff', 0.5, 0, { map: etiqueta }), W * 0.25, altoTapa * 0.3, -0.0072, 0, Math.PI, 0);
  return g;
}

// ---------------------------------------------------------------- escritorio
function lampara(c) {
  const g = new THREE.Group(), metal = M('#2a2a30', 0.4, 0.7);
  pon(g, new THREE.CylinderGeometry(0.07, 0.075, 0.02, 32), metal, 0, 0.01, 0);
  const a = V(0, 0.02, -0.02), codo = V(0.03, 0.36, -0.14), cabeza = V(-0.05, 0.47, 0.06), mira = V(-0.38, 0, 0.2);
  barra(g, a, codo, 0.007, metal); barra(g, codo, cabeza, 0.006, metal);
  pon(g, new THREE.SphereGeometry(0.012, 12, 8), metal, codo.x, codo.y, codo.z);
  const d = mira.clone().sub(cabeza).normalize();
  const pantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.065, 0.11, 24, 1, true), M('#2a2a30', 0.45, 0.6, { side: THREE.DoubleSide }));
  pantalla.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().negate());
  pantalla.position.copy(cabeza).addScaledVector(d, 0.055);
  g.add(pantalla);
  const foco = pon(g, new THREE.SphereGeometry(0.022, 12, 8), BRILLO('#ffd6a0', 3));
  foco.position.copy(cabeza).addScaledVector(d, 0.06);
  return g;
}
function vasoRamen() {
  const g = new THREE.Group();
  const tex = lienzo(256, 128, (x) => { x.fillStyle = '#f2ede4'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#c8202a'; x.fillRect(0, 40, 256, 46); x.fillStyle = '#fff'; x.font = 'bold 34px sans-serif'; x.fillText('RAMEN', 72, 76); });
  tex.wrapS = THREE.RepeatWrapping;
  pon(g, new THREE.CylinderGeometry(0.05, 0.037, 0.12, 28, 1, true), M('#ffffff', 0.6, 0, { map: tex, side: THREE.DoubleSide }), 0, 0.06, 0);
  pon(g, new THREE.CircleGeometry(0.046, 24), M('#c89a4a', 0.5), 0, 0.105, 0, -Math.PI / 2);
  pon(g, new THREE.CircleGeometry(0.05, 24), M('#d8d4cc', 0.3, 0.6, { side: THREE.DoubleSide }), 0.03, 0.135, -0.02, -1.0, 0, 0.3);
  const madera = M('#c8a070', 0.7);
  barra(g, V(-0.01, 0.09, 0.0), V(0.05, 0.25, -0.06), 0.0025, madera);
  barra(g, V(0.0, 0.09, 0.01), V(0.065, 0.24, -0.04), 0.0025, madera);
  return g;
}
function taza() {
  const g = new THREE.Group(), m = M('#2c2a3a', 0.35);
  pon(g, new THREE.CylinderGeometry(0.04, 0.037, 0.095, 28, 1, true), M('#2c2a3a', 0.35, 0, { side: THREE.DoubleSide }), 0, 0.0475, 0);
  pon(g, new THREE.CircleGeometry(0.037, 24), m, 0, 0.002, 0, -Math.PI / 2);
  pon(g, new THREE.CircleGeometry(0.038, 24), M('#2a160c', 0.15), 0, 0.08, 0, -Math.PI / 2);
  pon(g, new THREE.TorusGeometry(0.024, 0.006, 8, 20, Math.PI), m, 0.04, 0.05, 0, 0, 0, -Math.PI / 2);
  return g;
}
function lata(c) {
  const g = new THREE.Group(), color = c.nombre === 'lata_1' ? '#13805a' : '#a81e34';
  const tex = lienzo(256, 128, (x) => { x.fillStyle = color; x.fillRect(0, 0, 256, 128); x.fillStyle = '#e8e8e8'; x.font = 'bold italic 44px sans-serif'; x.fillText('VOLT', 70, 80); x.fillRect(0, 100, 256, 6); });
  pon(g, new THREE.CylinderGeometry(0.033, 0.033, 0.112, 28), M('#ffffff', 0.3, 0.6, { map: tex }), 0, 0.061, 0);
  pon(g, new THREE.CylinderGeometry(0.027, 0.033, 0.01, 28), M('#c8c8d0', 0.25, 0.9), 0, 0.122, 0);
  pon(g, new THREE.CylinderGeometry(0.031, 0.028, 0.005, 28), M('#c8c8d0', 0.25, 0.9), 0, 0.0025, 0);
  return g;
}
function frasco() {
  const g = new THREE.Group();
  pon(g, new THREE.CylinderGeometry(0.025, 0.025, 0.08, 24), M('#ff5fb4', 0.1, 0, { transparent: true, opacity: 0.6 }), 0, 0.04, 0);
  pon(g, new THREE.CylinderGeometry(0.026, 0.026, 0.02, 24), M('#151518', 0.5), 0, 0.09, 0);
  return g;
}
function pcb(c) {
  const g = new THREE.Group(), r = azar(c.nombre);
  pon(g, new THREE.BoxGeometry(c.ancho, 0.0016, c.largo), M('#ffffff', 0.5, 0.1, { map: pcbTex(c.nombre) }), 0, 0.0008, 0);
  for (let i = 0; i < 3 + Math.floor(r() * 3); i++) {
    const w = 0.015 + r() * 0.03, d = 0.012 + r() * 0.025;
    pon(g, new THREE.BoxGeometry(w, 0.003, d), M('#111114', 0.4), (r() - 0.5) * (c.ancho - w), 0.003, (r() - 0.5) * (c.largo - d), 0, r() > 0.5 ? 0 : Math.PI / 2, 0);
  }
  for (let i = 0; i < 4; i++) pon(g, new THREE.CylinderGeometry(0.004, 0.004, 0.012, 12), M('#1a2a6a', 0.3, 0.3), (r() - 0.5) * c.ancho * 0.8, 0.0076, (r() - 0.5) * c.largo * 0.8);
  pon(g, new THREE.BoxGeometry(0.012, 0.007, 0.03), M('#e8e8e8', 0.5), -c.ancho * 0.42, 0.005, 0);
  return g;
}
function teclado(c) {
  const g = new THREE.Group();
  pon(g, cajaR(c.ancho, 0.022, c.largo, 0.006), M('#141418', 0.6), 0, 0.011, 0, 0.04);
  pon(g, new THREE.PlaneGeometry(c.ancho * 0.95, c.largo * 0.88), M('#ffffff', 0.7, 0, { map: tecladoTex(18, 6) }), 0, 0.0235, 0.0008, -Math.PI / 2 + 0.04);
  return g;
}

// ---------------------------------------------------------------- gadgets
// Gadget de bolsillo (diseño original): carcasa blanca, pantalla naranja, cruceta.
function usb(c) {
  const g = new THREE.Group(), colores = { usb_1: '#c41e3a', usb_2: '#1a1a1e', usb_3: '#2a5acc' };
  pon(g, cajaR(c.ancho * 0.7, c.alto, c.largo, 0.002), M(colores[c.nombre] ?? '#222', 0.4), -c.ancho * 0.15, c.alto / 2, 0);
  pon(g, new THREE.BoxGeometry(c.ancho * 0.3, c.alto * 0.55, c.largo * 0.75), M('#d0d0d8', 0.2, 0.95), c.ancho * 0.35, c.alto / 2, 0);
  return g;
}
function disco(r = 0.06) {
  return [new THREE.CylinderGeometry(r, r, 0.0012, 48), M('#a8b0c8', 0.3, 0.6)];
}
function cds(c) {
  const g = new THREE.Group();
  pon(g, new THREE.CylinderGeometry(0.064, 0.064, 0.005, 40), M('#151518', 0.5), 0, 0.0025, 0);
  barra(g, V(0, 0, 0), V(0, 0.07, 0), 0.006, M('#151518', 0.5));
  pon(g, new THREE.CylinderGeometry(0.06, 0.06, 0.045, 48), M('#b8c0d8', 0.18, 0.9), 0, 0.0275, 0);
  pon(g, new THREE.CylinderGeometry(0.065, 0.065, 0.075, 40, 1, true), M('#d8e0ff', 0.05, 0, { transparent: true, opacity: 0.18 }), 0, 0.0375, 0);
  pon(g, ...disco(), 0.13, 0.004, 0.02, 0.06, 0, 0);
  return g;
}
function cdSuelo() {
  const g = new THREE.Group();
  pon(g, ...disco(), 0, 0.001, 0);
  return g;
}

// Cables regados: puntos en coordenadas del motor (x, y, z)
const CABLES = [
  { color: '#0d0d10', r: 0.003, puntos: [[-0.21, 1.83, 0.755], [-0.26, 2.02, 0.757], [-0.3, 2.19, 0.76], [-0.32, 2.26, 0.5], [-0.4, 2.3, 0.02], [-0.8, 2.2, 0.008]] },
  { color: '#0d0d10', r: 0.004, puntos: [[0.5, 2.16, 0.756], [0.52, 2.24, 0.74], [0.6, 2.25, 0.4], [0.74, 2.2, 0.1], [0.8, 2.03, 0.1]] },
  { color: '#1f3a8a', r: 0.0035, puntos: [[1.38, 1.38, 0.32], [1.28, 1.3, 0.02], [1.0, 1.18, 0.008], [0.6, 1.24, 0.008], [0.25, 1.33, 0.008], [-0.05, 1.38, 0.01], [-0.12, 1.42, 0.2], [-0.12, 1.43, 0.6]] },
  { color: '#202024', r: 0.004, puntos: [[0.3, 1.95, 0.02], [0.1, 1.85, 0.008], [-0.3, 1.9, 0.008], [-0.7, 2.05, 0.008], [-1.0, 2.1, 0.3]] },
  { color: '#202024', r: 0.004, puntos: [[0.3, 1.95, 0.02], [0.55, 1.98, 0.01], [0.9, 2.05, 0.2], [1.1, 2.1, 0.5]] },
  { color: '#0d0d10', r: 0.003, puntos: [[0.22, 2.12, 0.8], [0.2, 2.24, 0.76], [0.15, 2.28, 0.4], [0.3, 2.0, 0.02]] },
];
function cables() {
  const g = new THREE.Group();
  for (const k of CABLES) tubo(g, k.puntos.map((p) => v(...p)), k.r, M(k.color, 0.6));
  // Multicontacto bajo el escritorio
  const reg = pon(g, cajaR(0.3, 0.04, 0.06, 0.008), M('#d8d8d8', 0.5));
  reg.position.copy(v(0.3, 1.95, 0.02)); reg.rotation.y = 0.2;
  const sw = pon(g, new THREE.BoxGeometry(0.02, 0.01, 0.03), BRILLO('#ff5a20', 1.2));
  sw.position.copy(v(0.18, 1.98, 0.045)); sw.rotation.y = 0.2;
  return g;
}

// ---------------------------------------------------------------- muebles
function silla(c) {
  const g = new THREE.Group(), tela = M('#2a2238', 0.92), plastico = M('#111114', 0.45), metal = M('#9a9aa4', 0.3, 0.9);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3;
    barra(g, V(0, 0.09, 0), V(x, 0.06, z), 0.016, plastico);
    pon(g, new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16), plastico, x, 0.03, z, Math.PI / 2, a, 0);
  }
  barra(g, V(0, 0.08, 0), V(0, 0.42, 0), 0.022, metal, 16);
  pon(g, cajaR(0.5, 0.08, 0.48, 0.03), tela, 0, 0.46, -0.01);
  pon(g, cajaR(0.06, 0.24, 0.03, 0.01), plastico, 0, 0.56, 0.23);
  const respaldo = pon(g, cajaR(0.46, 0.6, 0.07, 0.03), tela, 0, 0.93, 0.25, 0.12, 0, 0);
  const root = lienzo(256, 128, (x) => { x.fillStyle = '#2a2238'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#c8bce8'; x.font = 'bold 64px Consolas, monospace'; x.fillText('root', 56, 84); });
  const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), M('#ffffff', 0.9, 0, { map: root }));
  etiqueta.position.set(0, 0.12, 0.0352);
  respaldo.add(etiqueta);
  for (const s of [-1, 1]) {
    barra(g, V(s * 0.26, 0.47, 0.02), V(s * 0.26, 0.66, 0.0), 0.012, plastico);
    pon(g, cajaR(0.06, 0.025, 0.24, 0.01), plastico, s * 0.26, 0.67, -0.02);
  }
  return g;
}
function escritorio(c) {
  const g = new THREE.Group(), W = c.ancho, D = c.largo, H = c.alto, madera = matTex('piso', '#d0a080', 0.6), metal = M('#1a1a1f', 0.45, 0.7);
  pon(g, cajaR(W, 0.035, D, 0.006), madera, 0, H - 0.0175, 0);
  for (const sx of [-1, 1]) {
    pon(g, cajaR(0.05, H - 0.035, 0.05, 0.006), metal, sx * (W / 2 - 0.05), (H - 0.035) / 2, D / 2 - 0.06);
    pon(g, cajaR(0.05, H - 0.035, 0.05, 0.006), metal, sx * (W / 2 - 0.05), (H - 0.035) / 2, -D / 2 + 0.06);
    pon(g, cajaR(0.03, 0.03, D - 0.12, 0.005), metal, sx * (W / 2 - 0.05), 0.08, 0);
  }
  pon(g, cajaR(W - 0.1, 0.06, 0.02, 0.004), metal, 0, H - 0.065, -D / 2 + 0.06);
  // Cajonera a la izquierda
  pon(g, cajaR(0.42, 0.55, D - 0.1, 0.006), M('#24222a', 0.5, 0.3), -W / 2 + 0.4, 0.31, 0);
  for (let i = 0; i < 3; i++) {
    pon(g, cajaR(0.4, 0.165, 0.012, 0.004), M('#2c2a33', 0.45, 0.3), -W / 2 + 0.4, 0.13 + i * 0.18, D / 2 - 0.045);
    pon(g, cajaR(0.1, 0.01, 0.015, 0.003), M('#8a8a94', 0.3, 0.9), -W / 2 + 0.4, 0.17 + i * 0.18, D / 2 - 0.03);
  }
  return g;
}
function radiador(c) {
  const g = new THREE.Group(), pintura = M('#c8c8d0', 0.5, 0.3), n = 12, paso = c.ancho / n;
  for (let i = 0; i < n; i++) pon(g, cajaR(paso * 0.72, c.alto, c.largo * 0.8, 0.02), pintura, -c.ancho / 2 + paso * (i + 0.5), c.alto / 2, 0);
  barra(g, V(-c.ancho / 2, 0.05, 0), V(c.ancho / 2, 0.05, 0), 0.015, pintura);
  barra(g, V(-c.ancho / 2, c.alto - 0.05, 0), V(c.ancho / 2, c.alto - 0.05, 0), 0.015, pintura);
  for (const x of [-0.4, 0.4]) barra(g, V(x, -0.12, 0), V(x, 0, 0), 0.012, pintura);
  return g;
}
// El rack y sus focos. bateria(min, aguanta): min = minutos que quedan (null = hay corriente); aguanta = el servidor sano sigue prendido
function rack() {
  const g = pintar((k) => dibujarRack(k)), f = Object.fromEntries(Object.entries(FOCOS).map(([n, fn]) => { const h = pintar(fn); g.add(h); return [n, h]; }));
  g.userData.bateria = (min, aguanta) => { f.luz.visible = min === null; f.bateria.visible = min !== null; f.servidor.visible = min === null || aguanta; }; g.userData.bateria(null, true); return g;
}
export const partesRack = () => ({ abiertos: ['estante', 'tarjetas'].map((n) => pintar((k) => dibujarRack(k, n))), bultos: PARTES.map((n) => pintar((k) => { dibujarRack(k, n); if (n === 'servidores') k.pila(() => caido(k)); })) });
function pantallaBateria(c) {
  const g = new THREE.Group(), l = Object.assign(document.createElement('canvas'), { width: 512, height: 320 }), t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  pon(g, new THREE.PlaneGeometry(c.ancho, c.alto), matPantalla(t, 1.1), 0, c.alto / 2, 0); let ya;
  g.userData.bateria = (min) => { if (ya === min) return; ya = min; pintarBateria(l.getContext('2d'), 512, 320, min); t.needsUpdate = true; }; g.userData.bateria(null); return g;
}
function router(c) {
  const g = new THREE.Group();
  pon(g, cajaR(c.ancho, c.alto, c.largo, 0.01), M('#1a1b20', 0.45), 0, c.alto / 2, 0);
  for (let i = 0; i < 6; i++) pon(g, new THREE.SphereGeometry(0.0022, 8, 6), BRILLO(i < 4 ? '#3a9cff' : '#4aff8a', 3), -0.08 + i * 0.03, c.alto * 0.6, c.largo / 2 + 0.001);
  return g;
}
function antenas(c) {
  const g = new THREE.Group(), negro = M('#16161a', 0.7);
  [-0.11, -0.04, 0.04, 0.11].forEach((x, i) => {
    pon(g, new THREE.CylinderGeometry(0.008, 0.008, 0.014, 12), negro, x, 0.006, -0.08, 0, 0, Math.PI / 2);
    const a = pon(g, cajaR(0.016, 0.18, 0.008, 0.003), negro, x, 0.1, -0.08);
    a.rotation.z = [0.25, 0.08, -0.08, -0.25][i];
    a.position.x += Math.sin(-a.rotation.z) * 0.09;
  });
  return g;
}
// --- ENT-009: la recámara. Los modelos salen de recamara.js con el pincel
const aparato = (fn, o) => () => pintar(fn, o);
const PEGADO = { color: '#000000' };
// La pantallita trae un hueco para el pasillo en vivo (js/apagon/vigia.js le pone la imagen)
function pantallita() {
  const m = new THREE.MeshBasicMaterial(PEGADO), g = pintar((k) => { rec.pantallita(k); k.imagen([0.054, 0.0119, 0.0465], [-0.1, 0, 0], [0, 0, 0.095], m); }, { escala: 1.1, t: rec.inclinar((p) => p, -24) });
  g.traverse((h) => { if (h.material === m) h.userData.vigia = true; }); return g;
}
// Se espera a que cargue: el cuarto de píxeles fotografía los modelos al armarse
const PORTADA = await new THREE.TextureLoader().loadAsync('texturas/portada_perro.png');
PORTADA.colorSpace = THREE.SRGBColorSpace; PORTADA.magFilter = THREE.NearestFilter; PORTADA.anisotropy = 8;
const papel = new THREE.MeshStandardMaterial({ map: PORTADA, roughness: 0.8, side: THREE.DoubleSide });
const LOMO = await new THREE.TextureLoader().loadAsync('texturas/lomo_trueno.png');  // «The last thunder returns»
LOMO.colorSpace = THREE.SRGBColorSpace; LOMO.anisotropy = 8;
const papelLomo = new THREE.MeshStandardMaterial({ map: LOMO, roughness: 0.7, side: THREE.DoubleSide });
function torrePC(c) {
  const g = new THREE.Group(), W = c.ancho, H = c.alto, D = c.largo;
  pon(g, cajaR(W, H, D, 0.008), M('#141418', 0.5, 0.3), 0, H / 2, 0);
  pon(g, new THREE.PlaneGeometry(D * 0.85, H * 0.8), BRILLO('#1a6a8a', 0.35), W / 2 - 0.02, H / 2, 0, 0, Math.PI / 2, 0);
  pon(g, new THREE.PlaneGeometry(D * 0.9, H * 0.88), M('#202838', 0.05, 0, { transparent: true, opacity: 0.35 }), W / 2 + 0.001, H / 2, 0, 0, Math.PI / 2, 0);
  for (const y of [0.14, 0.33]) pon(g, new THREE.TorusGeometry(0.06, 0.004, 8, 32), BRILLO('#3ce0ff', 1.2), 0, y, D / 2 + 0.002);
  pon(g, new THREE.CylinderGeometry(0.006, 0.006, 0.003, 12), BRILLO('#4a9cff', 2), 0.06, H - 0.03, D / 2 + 0.002, Math.PI / 2, 0, 0);
  return g;
}
function bote(c) {
  const g = new THREE.Group(), r = azar('bote');
  pon(g, new THREE.CylinderGeometry(0.15, 0.12, 0.38, 32, 1, true), M('#5a5d66', 0.4, 0.8, { side: THREE.DoubleSide }), 0, 0.19, 0);
  pon(g, new THREE.CircleGeometry(0.12, 24), M('#3a3d44', 0.5, 0.8), 0, 0.002, 0, -Math.PI / 2);
  pon(g, new THREE.TorusGeometry(0.15, 0.004, 6, 40), M('#7a7d86', 0.3, 0.9), 0, 0.38, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const geo = new THREE.IcosahedronGeometry(0.045, 1), p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.75 + r() * 0.5), p.getY(k) * (0.75 + r() * 0.5), p.getZ(k) * (0.75 + r() * 0.5));
    geo.computeVertexNormals();
    pon(g, geo, M('#e8e4dc', 0.95, 0, { flatShading: true }), (r() - 0.5) * 0.14, 0.36 + r() * 0.06, (r() - 0.5) * 0.14);
  }
  return g;
}
function rolloCable(c) {
  const g = new THREE.Group(), m = M('#141416', 0.6);
  for (let i = 0; i < 5; i++) pon(g, new THREE.TorusGeometry(0.13 + i * 0.006, 0.007, 8, 48), m, i * 0.005, 0.008 + i * 0.011, i * 0.004, Math.PI / 2 + (i % 2 ? 0.05 : -0.05), 0, 0);
  tubo(g, [V(0.15, 0.01, 0), V(0.25, 0.006, 0.08), V(0.32, 0.006, 0.25), V(0.25, 0.006, 0.42)], 0.007, m);
  return g;
}
function tapete(c) {
  const g = new THREE.Group();
  const tex = lienzo(1024, 1024, (x) => {
    x.fillStyle = '#2a1e36'; x.fillRect(0, 0, 1024, 1024);
    const r = azar('tapete');
    for (let i = 0; i < 40000; i++) { x.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},0.05)`; x.fillRect(r() * 1024, r() * 1024, 2, 2); }
    x.strokeStyle = '#4a3462'; x.lineWidth = 26; x.strokeRect(50, 50, 924, 924);
    x.strokeStyle = '#1a1224'; x.lineWidth = 10; x.strokeRect(100, 100, 824, 824);
  });
  pon(g, new THREE.PlaneGeometry(c.ancho, c.largo), M('#ffffff', 1, 0, { map: tex }), 0, 0.006, 0, -Math.PI / 2);
  pon(g, cajaR(c.ancho, 0.005, c.largo, 0.002), M('#1e1628', 1), 0, 0.0025, 0);
  return g;
}

// ---------------------------------------------------------------- puerta y techo
function puerta(c) {
  const g = new THREE.Group(), W = c.u1 - c.u0, H = c.z1 - c.z0, pintura = M('#3a3036', 0.55), marco = M('#2a2228', 0.5);
  for (const s of [-1, 1]) pon(g, cajaR(0.07, H + 0.07, 0.06, 0.006), marco, s * (W / 2 + 0.035), (H + 0.07) / 2, 0.01);
  pon(g, cajaR(W + 0.14, 0.07, 0.06, 0.006), marco, 0, H + 0.035, 0.01);
  pon(g, cajaR(W - 0.01, H - 0.015, 0.04, 0.004), pintura, 0, 0.015 + (H - 0.015) / 2, 0);
  for (const [px, py, pw, ph] of [[-0.2, 0.45, 0.3, 0.62], [0.2, 0.45, 0.3, 0.62], [-0.2, 1.4, 0.3, 0.9], [0.2, 1.4, 0.3, 0.9]]) {
    pon(g, cajaR(pw, ph, 0.012, 0.01), M('#443840', 0.5), px, py, 0.022);
  }
  const laton = M('#b8a06a', 0.3, 0.9);
  pon(g, new THREE.CylinderGeometry(0.03, 0.03, 0.01, 24), laton, 0.37, 0.95, 0.025, Math.PI / 2, 0, 0);
  pon(g, new THREE.SphereGeometry(0.03, 20, 14), laton, 0.37, 0.95, 0.06);
  return g;
}
function cerrojos(c) {
  const g = new THREE.Group(), laton = M('#b8a06a', 0.3, 0.9), acero = M('#a8acb4', 0.25, 0.95);
  pon(g, cajaR(0.06, 0.1, 0.012, 0.01), laton, 0, 0.16, 0.006);
  pon(g, cajaR(0.012, 0.04, 0.02, 0.004), laton, 0, 0.16, 0.02);
  pon(g, cajaR(0.05, 0.08, 0.01, 0.008), acero, 0, 0.29, 0.005);
  pon(g, new THREE.CylinderGeometry(0.012, 0.012, 0.03, 16), acero, 0, 0.29, 0.02, Math.PI / 2, 0, 0);
  pon(g, cajaR(0.04, 0.03, 0.01, 0.003), acero, 0, 0.42, 0.005);
  for (let i = 0; i < 7; i++) pon(g, new THREE.TorusGeometry(0.008, 0.0022, 6, 12), acero, -0.02 - i * 0.014, 0.41 - Math.sin((i / 6) * Math.PI) * 0.03, 0.012, 0, i % 2 ? Math.PI / 2 : 0, 0);
  return g;
}
function ventilador(c) {
  const g = new THREE.Group(), metal = M('#2a2830', 0.4, 0.7), aspas = matTex('piso', '#5a4030', 0.6);
  pon(g, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), metal, 0, c.alto - 0.015, 0);
  barra(g, V(0, c.alto - 0.03, 0), V(0, 0.16, 0), 0.01, metal);
  pon(g, new THREE.CylinderGeometry(0.09, 0.08, 0.09, 32), metal, 0, 0.13, 0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.3, brazo = new THREE.Group();
    brazo.rotation.y = a; brazo.position.y = 0.1;
    pon(brazo, cajaR(0.36, 0.008, 0.11, 0.003), aspas, 0.27, 0, 0, 0.12, 0, 0);
    g.add(brazo);
  }
  return g;
}
function lamparaTecho(c) {
  const g = new THREE.Group();
  pon(g, cajaR(c.ancho, 0.04, c.largo, 0.006), M('#55565e', 0.5, 0.4), 0, 0.04, 0);
  pon(g, cajaR(c.ancho * 0.7, 0.012, c.largo * 0.96, 0.005), M('#6c6e7a', 0.3, 0, { emissive: '#a8b4ff', emissiveIntensity: 0.08 }), 0, 0.014, 0);
  return g;
}

export const MODELOS = {
  escritorio, crt_verde: (c) => crt(c, '#b9b2a0', VERDE, true), crt_ambar: (c) => crt(c, '#3a3a40', AMBAR, false), laptop,
  monitor_ip: (c) => monitorPlano(c, 0.34, c.ancho, null, 1024, 576, 30), monitor_vertical: (c) => monitorPlano(c, 0.42, c.ancho, null, 384, 576, 24),
  lampara_escritorio: lampara, vaso_ramen: vasoRamen, taza, frasco_rosa: frasco, radiador, rack, router, antenas,
  silla_root: silla, torre_pc: torrePC, bote_basura: bote, rollo_cable: rolloCable,
  tapete, teclado_suelo: teclado, puerta, cerrojos, ventilador, lampara_techo: lamparaTecho,
  cama: aparato(rec.cama), buro: aparato(rec.buro), lampara_buro: aparato(rec.lamparaBuro, { red: true }), taza_buro: aparato((k) => rec.taza(k, '#5a6a5a')), telefono: aparato(rec.telefono),
  libro_cama: aparato((k) => rec.libroEsc(k, 0.2, 0.28, 0.02, '#22324f', ['THE POLITE', 'INTRUDER'])), de_bolsillo: aparato(rec.bolsillo, { escala: 1.3 }),
  estanteria: aparato((k) => librero(k, papel, papelLomo), { red: true }), cuatro_antenas: aparato(rec.antenasArriba), caja_zapatos: aparato(rec.cajaZapatos),
  cesto_ropa: aparato(rec.ropaSucia), sudadera: aparato((k) => rec.sudadera(k, 0, 0)), tenis_lona: aparato(rec.lona), mochila: aparato(rec.mochila), correa_detector: aparato(rec.llavero),
  detector_wifi: aparato(rec.detector, { escala: 0.9, t: (p) => [p[0], p[2], -p[1]] }),
  mirilla: aparato(rec.camaraPuerta), cable_mirilla: aparato(rec.cableMirilla), banquito: aparato(rec.banquito), pantallita, placa_mirilla: aparato(rec.enBanquito),
  taladro: aparato(rec.taladro, { escala: 1.1 }), disco_perforado: aparato(rec.perforada, { escala: 1.1 }), memoria_quemada: aparato(rec.memoriaDerretida, { escala: 1.15 }),
  chip_quemado_1: aparato((k) => rec.derretido(k, 0.07, 0.066, 3), { escala: 1.15 }), chip_quemado_2: aparato((k) => rec.derretido(k, 0.1, 0.046, 8), { escala: 1.15 }), chip_quemado_3: aparato((k) => rec.derretido(k, 0.064, 0.06, 15), { escala: 1.15 }),
  radio_lora: aparato((k) => rec.lora(k, false), { escala: 1.15 }), planta: aparato(rec.planta), patito: aparato(rec.patito, { escala: 1.1 }),
  libros_escritorio: aparato((k) => { rec.libroEsc(k, 0.24, 0.3, 0.035, '#8a2f2a', ['PACKETS', 'IN FLIGHT']); }), libro_cerraduras: aparato((k) => rec.libroEsc(k, 0.2, 0.26, 0.02, '#d9b46a', ['LOCKS', '& DOORS'], '#17181c')),
  vaso_lapices: aparato(rec.vaso), libreta: aparato(rec.libreta),
  pantalla_bateria: pantallaBateria, cds, cd_suelo: cdSuelo, cables,
};
export function modeloDe(nombre) {
  if (MODELOS[nombre]) return MODELOS[nombre];
  if (nombre.startsWith('pcb')) return pcb;
  if (nombre.startsWith('usb')) return usb;
  if (nombre.startsWith('lata')) return lata;
  return null;
}
