// Convierte los modelos de la lámina (recamara.js) en mallas de Three.js. Cada aparato sale en pocas
// mallas, con el color en los vértices y los letreros en una sola textura compartida: cuesta poco dibujarlos.
import * as THREE from '../libs/three.module.js';

const S = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], A = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], N = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l); };
const lineal = new Map(), rgb = (h) => { if (!lineal.has(h)) lineal.set(h, new THREE.Color(h).toArray()); return lineal.get(h); };

// ---------------------------------------------------------------- letreros
const LADO = 2048, hoja = document.createElement('canvas'); hoja.width = hoja.height = LADO;
const g2 = hoja.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, 8, 8); g2.textBaseline = 'alphabetic';
const tex = new THREE.CanvasTexture(hoja); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const BLANCO = [4 / LADO, 1 - 4 / LADO], letreros = new Map(); let cx = 12, cy = 0, fila = 0;
function letrero(s, tam, mano, tope = 72) {
  const px = Math.max(26, Math.min(tope, Math.round(tam * 5200))), clave = `${s}/${px}/${!!mano}`;
  if (letreros.has(clave)) return letreros.get(clave);
  g2.font = `700 ${px}px ${mano ? "'Segoe Print','Comic Sans MS',cursive" : 'Consolas,Menlo,monospace'}`;
  const w = Math.ceil(g2.measureText(s).width) + 8, h = Math.ceil(px * 1.5) + 4;
  if (cx + w > LADO) { cx = 12; cy += fila; fila = 0; }
  if (cy + h > LADO) throw new Error('No caben más letreros en la hoja');
  g2.fillStyle = '#fff'; g2.fillText(s, cx + 4, cy + 2 + px * 1.08);
  const r = { u0: cx / LADO, u1: (cx + w) / LADO, v0: 1 - (cy + h) / LADO, v1: 1 - cy / LADO, x0: -4 / px, x1: (w - 4) / px, y0: (px * 1.08 + 2 - h) / px, y1: (px * 1.08 + 2) / px, ancho: (w - 8) / px };
  cx += w + 4; fila = Math.max(fila, h + 4); tex.needsUpdate = true; letreros.set(clave, r); return r;
}

// ---------------------------------------------------------------- materiales, uno de cada uno para todo
const comun = { map: tex, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.35, alphaToCoverage: true };
const mSolido = new THREE.MeshStandardMaterial({ ...comun, roughness: 0.55, metalness: 0.12 });
const mPila = new THREE.MeshBasicMaterial(comun), mRed = new THREE.MeshBasicMaterial(comun);
const mSombra = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
const brillo = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { k: { value: 1 } },
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  vertexShader: 'attribute vec3 esquina, tono; varying vec2 q; varying vec3 c; void main() { q = esquina.xy; c = tono; vec4 p = modelViewMatrix * vec4(position, 1.0); p.xy += esquina.xy * esquina.z; p.z += esquina.z * 0.35; gl_Position = projectionMatrix * p; }',
  fragmentShader: 'uniform float k; varying vec2 q; varying vec3 c; void main() { float d = max(0.0, 1.0 - length(q)); gl_FragColor = vec4(c * k * d * d * d, 1.0);\n#include <colorspace_fragment>\n}',
});
const bPila = brillo(), bRed = brillo();
// Lo que se conecta a la pared se apaga con la luz; lo que tiene pila, no
export function ponerCorriente(k) { mRed.color.setScalar(0.05 + 0.95 * k); bRed.uniforms.k.value = k; }

// ---------------------------------------------------------------- el pincel
// fn(k) dibuja con las mismas órdenes que la lámina. escala; t = giro propio del modelo; red = usa la corriente de la pared
export function pintar(fn, { escala = 1, t = null, red = false } = {}) {
  // extra = un giro pasajero (k.con); piezas = qué triángulos son de cada cosa con nombre propio (k.pieza)
  let extra = null, conPila = false; const piezas = [];
  const T = (p0) => { const p = extra ? extra(p0) : p0, q = t ? t(p) : p; return [-q[0] * escala, q[2] * escala, q[1] * escala]; };
  const solido = { p: [], n: [], c: [], u: [] }, luz = { p: [], n: [], c: [], u: [] }, luzP = { p: [], n: [], c: [], u: [] }, bri = { p: [], e: [], c: [] }, som = { p: [], c: [] };
  const poli = (ps, ns, col, uv, em) => { const d = em ? (conPila ? luzP : luz) : solido, f = em ? 0.25 + 0.75 * em : 1; for (let i = 1; i < ps.length - 1; i++) for (const j of [0, i, i + 1]) { d.p.push(...ps[j]); d.n.push(...(ns[j] ?? ns[0])); d.c.push(col[0] * f, col[1] * f, col[2] * f); d.u.push(...(uv ? uv[j] : BLANCO)); } };
  // o.nor: una normal por esquina (sombreado suave). Los contornos de más de cuatro lados pueden tener entrantes
  const cara = (ps, c, o = {}) => {
    if (o.op && o.op < 0.6) return;
    let m = ps.map(T), n = N(X(S(m[1], m[0]), S(m[2], m[1]))); const col = rgb(typeof c === 'function' ? c(0, 0) : c);
    if (o.nor) { const O0 = T([0, 0, 0]); let nn = o.nor.map((q) => N(S(T(q), O0))); if (m.length === 4 && Math.hypot(...X(S(m[2], m[0]), S(m[3], m[1]))) > 0) n = N(X(S(m[2], m[0]), S(m[3], m[1]))); if (n[0] * nn[0][0] + n[1] * nn[0][1] + n[2] * nn[0][2] < 0) { m = m.reverse(); nn = nn.reverse(); } poli(m, nn, col, null, o.em); return; }
    if (m.length > 4) {
      n = [0, 0, 0]; for (let i = 1; i < m.length - 1; i++) n = A(n, X(S(m[i], m[0]), S(m[i + 1], m[0]))); n = N(n); const [p, q] = base(n), d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dos = m.map((w) => new THREE.Vector2(d(w, p), d(w, q)));
      if (o.alza) m = m.map((w) => A(w, n, o.alza)); for (const t of THREE.ShapeUtils.triangulateShape(dos, [])) poli(t.map((i) => m[i]), [n], col, null, o.em); return;
    }
    poli(o.alza ? m.map((q) => A(q, n, o.alza)) : m, [n], col, null, o.em);
  };
  const fotos = [];
  const base = (e) => { const p = N(X(e, Math.abs(e[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])); return [p, X(e, p)]; };
  const k = {
    cara,
    con(g, f) { const a = extra; extra = g; f(k); extra = a; },
    pila(f) { conPila = true; f(k); conPila = false; },  // sigue prendido en el apagón
    pieza(nombre, datos, f) { const listas = [solido, luz, luzP], de = listas.map((l) => l.p.length / 3), df = fotos.length; f(k); piezas.push({ nombre, datos, rangos: listas.map((l, i) => [de[i], l.p.length / 3]), fotos: [df, fotos.length] }); },
    // una imagen aparte, con su propio material
    imagen(p0, U, V, mat) { const q = [p0, A(p0, U), A(A(p0, U), V), A(p0, V)].map(T), n = N(X(S(q[1], q[0]), S(q[2], q[1]))), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((i) => q[i]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill(n).flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); fotos.push(new THREE.Mesh(g, mat)); },
    caja(x, y, z, a, l, al, c, o = {}) { const x0 = x - a / 2, x1 = x + a / 2, y0 = y - l / 2, y1 = y + l / 2, z1 = z + al, s = o.lados ?? c; cara([[x0, y0, z], [x0, y0, z1], [x0, y1, z1], [x0, y1, z]], s, o); cara([[x1, y0, z], [x1, y1, z], [x1, y1, z1], [x1, y0, z1]], s, o); cara([[x0, y0, z], [x1, y0, z], [x1, y0, z1], [x0, y0, z1]], s, o); cara([[x1, y1, z], [x0, y1, z], [x0, y1, z1], [x1, y1, z1]], s, o); cara([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c, o); if (z > 0.02) cara([[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], s, o); },
    cil(a, b, r, c, o = {}) {
      const [p, q] = base(N(S(b, a))), n = o.n ?? 18, r2 = o.r2 ?? r, dir = (i) => { const g = (i / n) * 6.2832; return A(p.map((h) => h * Math.cos(g)), q, Math.sin(g)); }, O = T([0, 0, 0]), nor = (i) => N(S(T(dir(i)), O));
      for (let i = 0; i < n; i++) poli([A(a, dir(i), r), A(a, dir(i + 1), r), A(b, dir(i + 1), r2), A(b, dir(i), r2)].map(T), [nor(i), nor(i + 1), nor(i + 1), nor(i)], rgb(c), null, o.em);
      if (o.sinTapas) return; const t2 = [...Array(n).keys()]; cara(t2.map((i) => A(b, dir(i), r2)), o.tapa ?? c, o); cara(t2.map((i) => A(a, dir(i), r)).reverse(), o.tapa ?? c, o);
    },
    disco(c, n0, r, col, o = {}) { const [p, q] = base(N(n0)), n = o.n ?? (r < 0.003 ? 10 : 20); cara([...Array(n).keys()].map((i) => A(A(c, p, Math.cos((i / n) * 6.2832) * r), q, Math.sin((i / n) * 6.2832) * r)), col, { ...o, alza: 0.00025 }); },
    plano(o0, U, V) {  // lo que se encima en el mismo plano sube una capa, para que no parpadee
      const m = (x, y) => A(A(o0, U, x), V, y), capas = [], alza = (x0, y0, x1, y1) => { let c = 1; for (const q of capas) if (x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]) c = Math.max(c, q[4] + 1); capas.push([x0, y0, x1, y1, c]); return c * 0.00007; };
      return {
        m, r: (x, y, a, b, c, o) => cara([m(x, y), m(x + a, y), m(x + a, y + b), m(x, y + b)], c, { ...o, alza: alza(x, y, x + a, y + b) }),
        p: (l, c, o) => { const u = l.map((q) => q[0]), w = l.map((q) => q[1]); let area = 0; l.forEach((q, i) => { const s = l[(i + 1) % l.length]; area += q[0] * s[1] - s[0] * q[1]; }); cara((area < 0 ? [...l].reverse() : l).map((q) => m(...q)), c, { ...o, alza: alza(Math.min(...u), Math.min(...w), Math.max(...u), Math.max(...w)) }); },
        t: (x, y, s, tam, c, o) => k.texto(m(x, y), U, V, s, tam, c, { ...o, alza: alza(x - 0.02, y - 0.02, x + 0.3, y + 0.05) }),
        l: (l, r, c) => k.cable(l.map((q) => m(...q)), r, c, { recto: 1, lados: 3 }),
      };
    },
    texto(p, U, V, s, tam, c, o = {}) {
      const L = letrero(s, tam, o.mano, o.tope), uu = N(U), vv = N(V), dx = o.ancla === 'middle' ? -L.ancho / 2 : o.ancla === 'end' ? -L.ancho : 0, q = (x, y) => T(A(A(p, uu, (x + dx) * tam), vv, y * tam));
      const m = [q(L.x0, L.y0), q(L.x1, L.y0), q(L.x1, L.y1), q(L.x0, L.y1)], n = N(X(S(m[1], m[0]), S(m[2], m[1])));
      poli(m.map((a) => A(a, n, (o.alza ?? 0) + 0.0001)), [n], rgb(c), [[L.u0, L.v0], [L.u1, L.v0], [L.u1, L.v1], [L.u0, L.v1]], o.em);
    },
    cable(l, r, c, o = {}) {
      let s = l; if (!o.recto) { s = []; for (let i = 0; i < l.length - 1; i++) { const a = l[Math.max(0, i - 1)], b = l[i], d = l[i + 1], e = l[Math.min(l.length - 1, i + 2)]; for (let h = 0; h < 6; h++) { const w = h / 6; s.push(b.map((_, j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * w + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * w * w + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * w ** 3))); } } s.push(l.at(-1)); }
      for (let i = 0; i < s.length - 1; i++) if (Math.hypot(...S(s[i], s[i + 1])) > 1e-6) k.cil(s[i], s[i + 1], r, c, { n: o.lados ?? 5, sinTapas: 1, em: o.em });
    },
    sombra(x, y, z, a, b, op = 0.5) { const n = 20, q = (i) => T([x + Math.cos((i / n) * 6.2832) * a * 1.35, y + Math.sin((i / n) * 6.2832) * b * 1.35, z + 0.0004]); for (let i = 0; i < n; i++) { som.p.push(...T([x, y, z + 0.0004]), ...q(i), ...q(i + 1)); som.c.push(0, 0, 0, op * 0.95, 0, 0, 0, 0, 0, 0, 0, 0); } },
    brillo(p, r, c, op = 0.8) { const q = T(p), e = [[-1, -1], [1, -1], [1, 1], [-1, 1]], t2 = rgb(c).map((h) => h * op * 0.55); for (const j of [0, 1, 2, 0, 2, 3]) { bri.p.push(...q); bri.e.push(...e[j], r * escala); bri.c.push(...t2); } },
  };
  fn(k);
  const grupo = new THREE.Group(), geo = (at) => { const g = new THREE.BufferGeometry(); for (const [n, [a, m]] of Object.entries(at)) g.setAttribute(n, new THREE.Float32BufferAttribute(a, m)); return g; };
  [[solido, mSolido], [luz, red ? mRed : mPila], [luzP, mPila]].forEach(([d, m], i) => { if (!d.p.length) return; const h = new THREE.Mesh(geo({ position: [d.p, 3], normal: [d.n, 3], color: [d.c, 3], uv: [d.u, 2] }), m); if (i) h.userData.luce = true; if (piezas.length) h.userData.piezas = piezas.map((q) => ({ nombre: q.nombre, datos: q.datos, de: q.rangos[i][0], a: q.rangos[i][1] })).filter((q) => q.a > q.de); grupo.add(h); });
  fotos.forEach((h, i) => { const q = piezas.find((z) => i >= z.fotos[0] && i < z.fotos[1]); if (q) h.userData.piezas = [{ nombre: q.nombre, datos: q.datos, de: 0, a: 6 }]; });
  if (fotos.length) grupo.add(...fotos);
  // adorno: ni proyecta sombra ni se escribe en binario
  if (som.p.length) { const m = new THREE.Mesh(geo({ position: [som.p, 3], color: [som.c, 4] }), mSombra); m.userData.adorno = m.userData.sombra = true; m.renderOrder = 1; grupo.add(m); }
  if (bri.p.length) { const m = new THREE.Mesh(geo({ position: [bri.p, 3], esquina: [bri.e, 3], tono: [bri.c, 3] }), red ? bRed : bPila); m.userData.adorno = true; m.renderOrder = 2; m.frustumCulled = false; grupo.add(m); }
  return grupo;
}
