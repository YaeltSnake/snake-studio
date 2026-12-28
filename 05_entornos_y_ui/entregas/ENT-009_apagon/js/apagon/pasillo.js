// El pasillo del edificio [PROPUESTA]. La misma planta en dos aspectos: 'bueno' y 'pixeles'.
import * as THREE from '../../libs/three.module.js';
import { v } from '../unidades.js';
import { modeloDe } from '../../escena/modelos.js';
import { PASILLO as P, COSAS_PASILLO as C, RELOJ } from './mundo.js';
import { crearReloj } from './reloj.js';
import { spriteDe, cajaDe } from './hornear.js';

function lienzo(w, h, f, pixel) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (pixel) { t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; } else t.anisotropy = 8;
  return t;
}
let sem = 7;
const r = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
function motear(g, w, h, n, tam, alfa) { for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${alfa * r()})` : `rgba(255,240,210,${alfa * 0.5 * r()})`; g.fillRect(Math.floor(r() * w), Math.floor(r() * h), Math.ceil(tam * r()), Math.ceil(tam * r())); } }

// Muro: 2 m de ancho por todo el alto. Friso de madera abajo y yeso arriba.
const dibujoMuro = (g, w, h) => {
  const y = (m) => Math.round(h * (1 - m / P.alto)), u = h / P.alto;
  g.fillStyle = '#8d8069'; g.fillRect(0, 0, w, h); motear(g, w, h, w * 4, u * 0.014, 0.13);
  const gr = g.createLinearGradient(0, 0, 0, h * 0.4); gr.addColorStop(0, 'rgba(30,20,30,.55)'); gr.addColorStop(1, 'rgba(30,20,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h * 0.4);
  g.fillStyle = '#27382f'; g.fillRect(0, y(1.05), w, h - y(1.05));
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.12) * w / 4, a = w / 4 * 0.76, y0 = y(0.92), y1 = y(0.24);
    g.fillStyle = '#1a2821'; g.fillRect(x, y0, a, y1 - y0); g.fillStyle = '#2f453a'; g.fillRect(x + u * 0.03, y0 + u * 0.03, a - u * 0.06, y1 - y0 - u * 0.06);
  }
  g.fillStyle = '#4b3a28'; g.fillRect(0, y(1.10), w, Math.max(1, u * 0.07)); g.fillRect(0, y(0.14), w, u * 0.14);
  g.fillStyle = 'rgba(255,230,180,.25)'; g.fillRect(0, y(1.10), w, Math.max(1, u * 0.01));
};
// Piso de ajedrez gastado: guiño a Alicia sin decirlo. Un cuadro de textura = 1.3 m
const dibujoPiso = (g, w, h) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#a79c88' : '#2a2430'; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
  motear(g, w, h, w * 4, w * 0.02, 0.16);
  g.fillStyle = 'rgba(0,0,0,.5)'; const e = Math.max(1, w * 0.006); g.fillRect(0, 0, w, e); g.fillRect(0, h / 2, w, e); g.fillRect(0, 0, e, h); g.fillRect(w / 2, 0, e, h);
};
const dibujoTecho = (g, w, h) => { g.fillStyle = '#4d463f'; g.fillRect(0, 0, w, h); motear(g, w, h, w * 2, w * 0.05, 0.12); };

function letrero(texto, { w = 512, h = 160, fondo = '#0d3b22', tinta = '#d8ffe4', tam = 96 } = {}, pixel) {
  const k = pixel ? 6 : 1, t = lienzo(Math.round(w / k), Math.round(h / k), (g, W, H) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H); g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold ${tam / k}px Consolas, monospace`;
    const ls = texto.split('\n'); ls.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * (tam / k) * 1.15));
  }, pixel);
  return t;
}

// Sombra del conejo: solo una mancha con orejas sobre la pared, nunca el cuerpo.
export function sombraConejo(pixel) {
  const n = pixel ? 32 : 256;
  const t = lienzo(n, n, (g) => {
    g.scale(n / 256, n / 256); if (!pixel) g.filter = 'blur(5px)'; g.fillStyle = '#000';
    const e = (x, y, a, b, gi) => { g.beginPath(); g.ellipse(x, y, a, b, gi, 0, 7); g.fill(); };
    e(122, 190, 50, 46, 0.1); e(100, 128, 30, 27, -0.2);   // lomo y cabeza
    e(100, 66, 9.5, 44, 0.10); e(127, 72, 9.5, 42, 0.45);  // orejas, una vencida
    e(172, 200, 13, 13, 0); g.fillRect(84, 200, 84, 38);
  }, pixel);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: t, color: '#000', transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  return m;
}

// Mancha de luz en el piso, frente a una rendija
const resplandor = (color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; varying vec2 u; void main() { float a = smoothstep(0.0, 0.25, u.x) * smoothstep(1.0, 0.75, u.x) * u.y * u.y; gl_FragColor = vec4(c * a * 0.55, 1.0); }' })); m.rotation.x = -Math.PI / 2; return m; };

export function construirPasillo(estilo) {
  const pix = estilo === 'pixeles', raiz = new THREE.Group(), girables = [], K = pix ? 1 : 8;
  sem = 7;
  const mat = (t, extra) => (pix ? new THREE.MeshLambertMaterial({ map: t }) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, ...extra }));
  const mMuro = mat(lienzo(48 * K, 64 * K, dibujoMuro, pix)), mPiso = mat(lienzo(32 * K, 32 * K, dibujoPiso, pix), { roughness: 0.35 }), mTecho = mat(lienzo(32 * K, 32 * K, dibujoTecho, pix), { roughness: 1 });
  const mMarco = pix ? new THREE.MeshLambertMaterial({ color: '#2a2228' }) : new THREE.MeshStandardMaterial({ color: '#2a2228', roughness: 0.6 });

  // a queda a la izquierda y b a la derecha de quien mira la pared
  const pared = (ax, ay, bx, by, z0 = 0, z1 = P.alto) => {
    const L = Math.hypot(bx - ax, by - ay), g = new THREE.PlaneGeometry(L, z1 - z0, Math.ceil(L), 3), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * L) / 2, (z0 + uv.getY(i) * (z1 - z0)) / P.alto);
    const m = new THREE.Mesh(g, mMuro);
    m.position.copy(v((ax + bx) / 2, (ay + by) / 2, (z0 + z1) / 2)); m.rotation.y = Math.atan2(by - ay, bx - ax);
    raiz.add(m);
  };
  const h = 0.45;
  pared(P.x0, P.yN, -h, P.yN); pared(h, P.yN, P.x1, P.yN); pared(-h, P.yN, h, P.yN, 2.1);
  pared(P.x0, P.yS, P.x0, P.yN); pared(P.xo, P.yS, P.x0, P.yS);
  pared(P.x1, P.yN, P.x1, P.yB); pared(P.xo, P.yB, P.xo, P.yS);
  pared(P.x1, P.yB, P.bx + h, P.yB); pared(P.bx - h, P.yB, P.xo, P.yB); pared(P.bx + h, P.yB, P.bx - h, P.yB, 2.1);
  const suelo = (x0, y0, x1, y1, z, m, haciaArriba, tam) => {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, Math.ceil(x1 - x0), Math.ceil(y1 - y0)), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + (x0 + x1) / 2) / tam, (p.getY(i) + (y0 + y1) / 2) / tam);
    const s = new THREE.Mesh(g, m); s.rotation.x = haciaArriba ? -Math.PI / 2 : Math.PI / 2;
    s.position.copy(v((x0 + x1) / 2, (y0 + y1) / 2, z)); s.receiveShadow = true; raiz.add(s);
  };
  for (const [z, m, a, t] of [[0, mPiso, true, 1.3], [P.alto, mTecho, false, 2]]) {
    suelo(P.x0, P.yS, P.x1, P.yN, z, m, a, t); suelo(P.xo, P.yB, P.x1, P.yS, z, m, a, t);
  }
  // Grueso del muro en las puertas A y B
  const tunel = (x, y) => {
    for (const [w, al, px, pz] of [[0.02, 2.1, -h - 0.01, 1.05], [0.02, 2.1, h + 0.01, 1.05], [0.94, 0.02, 0, 2.11], [0.94, 0.01, 0, -0.004]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, al, 0.13), mMarco); m.position.copy(v(x + px, y, pz)); raiz.add(m);
    }
  };
  tunel(0, -2.46); tunel(P.bx, P.yB - 0.06);

  // Puertas
  const DATOS = { nombre: 'puerta', u0: -h, u1: h, z0: 0, z1: 2.1 };
  const hoja = () => {  // solo la hoja, con la bisagra a la derecha de quien la ve desde el pasillo
    const d = modeloDe('puerta')(DATOS), g = new THREE.Group();
    for (const o of d.children.slice(3)) { o.position.x *= -1; g.add(o); }
    return g;
  };
  const marcoDe = () => { const d = modeloDe('puerta')(DATOS), g = new THREE.Group(); for (const o of d.children.slice(0, 3)) g.add(o); return g; };
  const comoCaja = (o) => (pix ? cajaDe(o, { caras: ['+z', '-z', '+x', '-x'] }) : o);
  const numero = (t) => new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.09), new THREE.MeshLambertMaterial({ map: letrero(t, { w: 192, h: 108, fondo: '#a08a54', tinta: '#1a1410', tam: 78 }, false) }));
  const vecinas = [];
  const vecina = (x, y, giro, num, hundida = 0) => {
    const g = new THREE.Group(), hj = hoja(); if (num) { const n = numero(num); n.position.set(0, 1.62, 0.034); hj.add(n); }
    const hh = comoCaja(hj); hh.position.z -= hundida; const mm = comoCaja(marcoDe()); g.add(hh, mm);
    g.position.copy(v(x, y, 0)); g.rotation.y = giro; raiz.add(g); vecinas.push([x, y, num, g]);
    // los demás cuartos sí tienen luz: se ve bajo la puerta (Joshua, 2026-12-27)
    if (num && !hundida && vecinas.length <= 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.022), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.75, 0.95) })); l.position.set(0, 0.012, 0.05); g.add(l); const q = resplandor('#ffb866'); q.position.set(0, 0.004, 0.3); q.rotation.z = PI; g.add(q); }
    return g;
  };
  // Piso 4: el cuarto es el 402. De su lado van los pares; enfrente, los nones (Joshua, 2026-12-27)
  const PI = Math.PI;
  vecina(4.6, P.yN - 0.02, 0, '404'); vecina(7.6, P.yN - 0.02, 0, '406');
  vecina(1.9, P.yS + 0.02, PI, '401'); vecina(4.9, P.yS + 0.02, PI, '403');
  vecina(P.xo + 0.02, -9.4, PI / 2, '405'); vecina(P.x1 - 0.02, -7.6, -PI / 2, '407');
  // Marcos de A y B, y tapones: la puerta que se ve donde el cuarto no está
  const A = marcoDe(), B = marcoDe();
  const mA = comoCaja(A), mB = comoCaja(B);
  for (const [m, x, y, g] of [[mA, 0, P.yN - 0.02, 0], [mB, P.bx, P.yB + 0.02, 0]]) { const e = new THREE.Group(); e.add(m); e.position.copy(v(x, y, 0)); e.rotation.y = m === mB ? PI : g; raiz.add(e); }
  const taponA = vecina(0, -2.44, 0, '402'); taponA.remove(taponA.children[1]);
  const taponB = vecina(P.bx, P.yB - 0.08, PI, null); taponB.remove(taponB.children[1]);
  // bajo la hoja queda una rendija: con este fondo no se ve el vacío
  for (const t of [taponA, taponB]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 2.3), new THREE.MeshLambertMaterial({ color: '#0c0908' })); f.position.set(0, 1.1, -0.04); t.add(f); }
  vecinas.splice(-2);

  // Piel de la puerta del cuarto, vista desde el pasillo: gira junto con la hoja de adentro
  const piel = new THREE.Group(), pivote = new THREE.Group(), hj = hoja(), placaA = numero('402'); placaA.position.set(0, 1.62, pix ? 0.1 : 0.034);
  pivote.add(placaA); placaA.position.x -= h;
  const hh = comoCaja(hj); hh.position.x -= h; pivote.add(hh); pivote.position.copy(v(h, -2.4, 0));
  // Misma bisagra que la hoja de adentro: si no, al abrir quedaban una dentro de otra y parpadeaban
  for (const o of pivote.children) o.position.z += 0.046;
  piel.add(pivote); raiz.add(piel);

  // Letreros. El tablero está abajo: por eso hay que ir a la salida
  const plano = (t, w, al, x, y, z, giro, brillo = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, al), brillo ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(brillo, brillo, brillo) }) : new THREE.MeshLambertMaterial({ map: t }));
    m.position.copy(v(x, y, z)); m.rotation.y = giro; raiz.add(m); return m;
  };
  const aviso = letrero('TABLERO ELECTRICO\n<- PLANTA BAJA', { w: 640, h: 200, fondo: '#c9b98a', tinta: '#2a1a14', tam: 58 }, false);
  plano(aviso, 0.86, 0.27, 0.05, P.yS + 0.012, 1.62, PI);
  const salida = letrero('SALIDA', {}, false);
  const flecha = letrero('SALIDA ->', { tam: 84 }, false);
  plano(flecha, 0.62, 0.19, P.x1 - 0.012, -3.9, 2.25, -PI / 2, 1.3);
  plano(salida, 0.62, 0.19, P.bx, P.yB + 0.012, 2.38, PI, 1.3);
  // Reloj: en su pared de siempre (js/apagon/reloj.js)
  const reloj = crearReloj(); reloj.grupo.position.copy(v(RELOJ.x, RELOJ.y, RELOJ.z)); raiz.add(reloj.grupo);

  // Cosas sueltas
  const S = (c, a = 0.5, me = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: a, metalness: me });
  const poner = (o, x, y, giro = 0) => { let e = o; if (pix) { e = spriteDe(o, giro); girables.push(e); } else e.rotation.y = giro; e.position.add(v(x, y, 0)); raiz.add(e); };
  const cil = (g, r1, r2, al, m, x, y, z, lados = 24) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, al, lados), m); o.position.set(x, y, z); g.add(o); return o; };
  const ext = new THREE.Group(); cil(ext, 0.07, 0.07, 0.42, S('#b01c1c', 0.35, 0.2), 0, 0.55, 0); cil(ext, 0.03, 0.06, 0.06, S('#b01c1c', 0.35), 0, 0.79, 0); cil(ext, 0.02, 0.02, 0.07, S('#222'), 0, 0.85, 0); cil(ext, 0.012, 0.012, 0.3, S('#111'), 0.06, 0.68, 0.03);
  poner(ext, C.extintor.x, C.extintor.y);
  const mac = new THREE.Group(); cil(mac, 0.18, 0.13, 0.32, S('#7a4630', 0.9), 0, 0.16, 0); for (let i = 0; i < 9; i++) { const a = i * 0.7, o = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.75, 4), S(i % 2 ? '#2e4a2a' : '#4a5a2a', 0.9)); o.position.set(Math.cos(a) * 0.1, 0.62, Math.sin(a) * 0.1); o.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); mac.add(o); }
  poner(mac, C.maceta.x, C.maceta.y);
  const caj = new THREE.Group(); for (const [w, y, g] of [[0.5, 0.2, 0.2], [0.36, 0.55, -0.3]]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, w === 0.5 ? 0.4 : 0.3, w), S('#8a6844', 0.95)); o.position.y = y; o.rotation.y = g; caj.add(o); }
  poner(caj, C.cajas.x, C.cajas.y);
  const par = new THREE.Group(); cil(par, 0.1, 0.09, 0.5, S('#3a3d44', 0.4, 0.7), 0, 0.25, 0); const pg = cil(par, 0.035, 0.015, 0.8, S('#7a1f3a', 0.7), 0.03, 0.5, 0); pg.rotation.z = -0.12; cil(par, 0.008, 0.008, 0.18, S('#111'), 0.09, 0.95, 0);
  poner(par, C.paraguas.x, C.paraguas.y);
  // Tubería por el techo
  for (const [a, b] of [[[P.x0, P.yS + 0.12], [P.xo, P.yS + 0.12]], [[P.xo + 0.12, P.yS], [P.xo + 0.12, P.yB]]]) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, L, pix ? 5 : 12), pix ? mMarco : S('#4a3c34', 0.5, 0.5));
    o.position.copy(v((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.5)); if (a[0] !== b[0]) o.rotation.z = PI / 2; else o.rotation.x = PI / 2; raiz.add(o);
  }

  // Luces: el pasillo SÍ tiene corriente
  const luces = [], globo = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.05) });
  raiz.add(new THREE.HemisphereLight('#ffe8c8', '#3a2a30', pix ? 1.0 : 0.55));
  for (const [x, y, i] of [[1.0, -3.82, 7], [5.6, -3.82, 7], [9.1, -4.6, 7], [9.1, -9.0, 6], [9.1, -12.6, 5]]) {
    const l = new THREE.PointLight('#ffcf94', i, 7, 1.6); l.position.copy(v(x, y, 2.35)); l.userData.base = i; raiz.add(l); luces.push(l);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.13, pix ? 6 : 24, pix ? 4 : 12, 0, 7, PI / 2, PI / 2), globo); g.position.copy(v(x, y, P.alto - 0.01)); raiz.add(g);
  }
  const conejo = sombraConejo(pix); conejo.visible = false; conejo.rotation.y = -PI / 2; raiz.add(conejo);
  const verdeSalida = new THREE.PointLight('#5affa0', 1.2, 3, 2); verdeSalida.position.copy(v(P.bx, P.yB + 0.4, 2.2)); raiz.add(verdeSalida);
  // Rendija de luz bajo la puerta B, con algo que pasa por detrás
  const rendija = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.03), new THREE.MeshBasicMaterial({ color: '#9fe8ff' })); rendija.position.copy(v(P.bx, P.yB - 0.03, 0.018)); rendija.rotation.y = PI; raiz.add(rendija);
  const patas = new THREE.Group(); for (const s of [-0.06, 0.05]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.034), new THREE.MeshBasicMaterial({ color: '#000' })); m.position.set(s, 0, 0.004); patas.add(m); } rendija.add(patas); patas.visible = false;

  return { raiz, girables, piel, pivote, placa: placaA, taponA, taponB, vecinas, conejo, rendija, patas, luces, reloj };
}
