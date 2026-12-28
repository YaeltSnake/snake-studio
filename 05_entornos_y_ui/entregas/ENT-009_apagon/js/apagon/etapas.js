// Etapas de código y binario [boceto etapas.svg, aprobado 2026-12-27]: el MISMO cuarto, reconstruido con caracteres.
// 1. El cuarto normal se dibuja con sus luces en una imagen chica: de ahí sale el color de cada letra.
// 2. Toda la geometría, en una sola malla, escribe por píxel hacia dónde mira y de qué cosa es; dónde está sale de la profundidad.
// 3. Un solo sombreador de pantalla completa pone las letras. La letra vive pegada a la superficie, pero su tamaño
//    EN PANTALLA casi no cambia con la distancia: así no se pierde detalle a lo lejos.
// Código: cada cosa se escribe con su propio programa. Binario: con los bits ASCII de su nombre, 8 por letra.
// Coordenadas del sombreador: las del motor (x este, y norte, z arriba).
import * as THREE from '../../libs/three.module.js';
import { NOMBRES, nombrar, programa, clases } from './nombres.js';
import { v } from '../unidades.js';

const NC = 96, NL = 48;                       // texto de cada cosa: columnas y renglones
const VIVO = 1, MURAL = 2, CIELO = 4, CASCO = 8, PAPEL = 16;  // banderas por triángulo; PAPEL = portada de cómic: impresa, no brilla
const INTRO = 0.35;                           // cascada: segundos en que solo cambia la laptop
const ESCALA_COLOR = 0.5;                     // lado de la imagen de color contra la pantalla
const motor = (p) => [p.x, -p.z, p.y];

// ---------------------------------------------------------------- la malla con todo
class Malla {
  // pre: prefijo de sus claves. marco: 0 cuarto, 1 hoja de la puerta. Las letras van pegadas a su marco: si gira, giran con él
  constructor(pre = '', marco = 0) { this.pre = pre; this.fr = marco; this.pos = []; this.nor = []; this.obj = []; this.tam = []; this.ban = []; this.alza = []; this.cosas = []; this.indice = new Map(); }
  cosa(clave, id, tipo, que, titulo) { clave = this.pre + clave; if (!this.indice.has(clave)) { this.indice.set(clave, this.cosas.length); this.cosas.push({ fr: this.fr, fu: this, clave, id, tipo, que, titulo, min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9], n: 0, tris: [], marco: null }); } return this.indice.get(clave); }
  // tri: 9 números en coordenadas del motor
  caras(o, P, banderas, alza = 0) {
    const n = P.length / 9, N = new Float32Array(n * 3), D = new Float32Array(n), A = new Float32Array(n), padre = new Int32Array(n), raizDe = (i) => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; }, ya = new Map();
    for (let i = 0; i < n; i++) {
      const q = i * 9, ax = P[q + 3] - P[q], ay = P[q + 4] - P[q + 1], az = P[q + 5] - P[q + 2], bx = P[q + 6] - P[q], by = P[q + 7] - P[q + 1], bz = P[q + 8] - P[q + 2];
      let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const l = Math.hypot(x, y, z) || 1e-12; x /= l; y /= l; z /= l;
      N[i * 3] = x; N[i * 3 + 1] = y; N[i * 3 + 2] = z; A[i] = l / 2; padre[i] = i;
      // el tamaño que cuenta es el de la cara plana completa: se juntan los triángulos vecinos del mismo plano
      const s = Math.abs(x) > 0.01 ? Math.sign(x) : Math.abs(y) > 0.01 ? Math.sign(y) : Math.sign(z), h = (Math.round(x * s * 20) * 41 + Math.round(y * s * 20)) * 41 + Math.round(z * s * 20);
      for (let k = 0; k < 3; k++) { const c = `${Math.round(P[q + k * 3] * 5e3)},${Math.round(P[q + k * 3 + 1] * 5e3)},${Math.round(P[q + k * 3 + 2] * 5e3)},${h}`, j = ya.get(c); if (j === undefined) ya.set(c, i); else padre[raizDe(i)] = raizDe(j); }
    }
    for (let i = 0; i < n; i++) D[raizDe(i)] += A[i];
    const c = this.cosas[o], de = this.obj.length; c.ban = (c.ban ?? 0) | banderas;
    for (let i = 0; i < n; i++) { const t = Math.sqrt(D[raizDe(i)]); for (let k = 0; k < 3; k++) { for (let e = 0; e < 3; e++) { const p = P[i * 9 + k * 3 + e]; this.pos.push(p); this.nor.push(N[i * 3 + e]); if (p < c.min[e]) c.min[e] = p; if (p > c.max[e]) c.max[e] = p; } this.obj.push(o); this.tam.push(t); this.ban.push(banderas); this.alza.push(alza); } }
    c.n += n; c.tris.push([de, this.obj.length]);
  }
  geometria() {
    // las esquinas repetidas se guardan una vez: son la mitad
    const ya = new Map(), I = new Uint32Array(this.obj.length), u = []; for (let i = 0; i < I.length; i++) { const a = i * 3, k = `${this.pos[a].toFixed(5)},${this.pos[a + 1].toFixed(5)},${this.pos[a + 2].toFixed(5)},${Math.round(this.nor[a] * 127)},${Math.round(this.nor[a + 1] * 127)},${Math.round(this.nor[a + 2] * 127)},${this.obj[i]},${this.tam[i].toFixed(4)},${this.ban[i]}`; let j = ya.get(k); if (j === undefined) { j = u.length; ya.set(k, j); u.push(i); } I[i] = j; }
    const g = new THREE.BufferGeometry(), p = Float32Array.from(u.flatMap((i) => [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]])), nn = Int8Array.from(u.flatMap((i) => [this.nor[i * 3], this.nor[i * 3 + 1], this.nor[i * 3 + 2]]), (x) => Math.round(x * 127));
    for (const a of [p, nn]) for (let i = 0; i < a.length; i += 3) { const y = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = -y; }  // de motor a Three.js
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true));
    g.setAttribute('dato', new THREE.BufferAttribute(Float32Array.from(u.flatMap((i) => [this.obj[i], this.tam[i], this.ban[i], this.alza[i]])), 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
  }
}
const ALTO_HOJA = 1664;  // la hoja con lo que dice cada pantalla
const LISO = 4 / 2048;  // la esquina blanca de la hoja de letreros (escena/pincel.js)
const triangulos = (m, a = 0, b = Infinity) => {
  const g = m.geometry, P = g.attributes.position, I = g.index, n = Math.min(b, I ? I.count : P.count), r = new Float32Array(Math.max(0, n - a) * 3), q = new THREE.Vector3();
  const U = g.attributes.color && g.attributes.uv; if (U) {  // los letreros del pincel son recortes: su dibujo ya sale en el color
    const l = []; for (let i = a; i < n; i += 3) if (Math.abs(U.getX(i) - LISO) < 1e-5) for (let k = 0; k < 3; k++) { q.fromBufferAttribute(P, i + k).applyMatrix4(m.matrixWorld); l.push(q.x, -q.z, q.y); } return Float32Array.from(l);
  }
  for (let i = a; i < n; i++) { q.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m.matrixWorld); const j = (i - a) * 3; r[j] = q.x; r[j + 1] = -q.z; r[j + 2] = q.y; } return r;
};
// Una imagen puesta sobre un plano: origen y ejes, para leerla a resolución completa. uv = cómo se corren sus coordenadas
function marcoDe(m, uv = (a, b) => [a, b]) {
  const P = m.geometry.attributes.position, U = m.geometry.attributes.uv, e = [[0, 0], [1, 0], [0, 1]].map(() => ({ d: 1e9 })), l = []; let mu = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < P.count; i++) { const [a, b] = uv(U.getX(i), U.getY(i)); l.push([a, b, i]); mu = [Math.min(mu[0], a), Math.min(mu[1], b), Math.max(mu[2], a), Math.max(mu[3], b)]; }
  const esq = [[mu[0], mu[1]], [mu[2], mu[1]], [mu[0], mu[3]]]; for (const [a, b, i] of l) esq.forEach((c, j) => { const d = Math.hypot(a - c[0], b - c[1]); if (d < e[j].d) e[j] = { d, i, a, b }; });
  const [o, x, y] = e.map((c) => motor(new THREE.Vector3().fromBufferAttribute(P, c.i).applyMatrix4(m.matrixWorld))), eje = (p, k) => { const w = p.map((q, i) => (q - o[i]) / k), s = w[0] ** 2 + w[1] ** 2 + w[2] ** 2; return w.map((q) => q / s); };
  const A = eje(x, e[1].a - e[0].a), B = eje(y, e[2].b - e[0].b), pt = (E) => E[0] * o[0] + E[1] * o[1] + E[2] * o[2];
  return { u: [...A, e[0].a - pt(A)], v: [...B, e[0].b - pt(B)] };
}

// ---------------------------------------------------------------- texturas de letras y de texto
function fuente() {
  const w = 40, h = 64, c = Object.assign(document.createElement('canvas'), { width: w, height: h * 128 }), x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h * 128); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.font = '700 58px Consolas, "Courier New", monospace'; for (let i = 33; i < 127; i++) { x.save(); x.beginPath(); x.rect(0, i * h, w, h); x.clip(); x.fillText(String.fromCharCode(i), w / 2, i * h + 48); x.restore(); }
  x.font = '700 74px Consolas, "Courier New", monospace'; for (const i of [16, 17]) x.fillText(String(i - 16), w / 2, i * h + 57);
  const d = x.getImageData(0, 0, w, h * 128).data, u = new Uint8Array(w * h * 128); for (let i = 0; i < u.length; i++) u[i] = d[i * 4];
  const t = new THREE.DataArrayTexture(u, w, h, 128); t.format = THREE.RedFormat; t.unpackAlignment = 1; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function textos(cosas) {
  const d = new Uint8Array(NC * NL * cosas.length * 4);
  cosas.forEach((o, j) => {
    const c = o.min.map((q, i) => (q + o.max[i]) / 2), m = o.min.map((q, i) => o.max[i] - q); o.lineas = programa(o.id, { c, d: m, n: o.n, t: o.titulo });
    let f = 0, x = 0; for (let i = 0; f < NL; i = (i + 1) % o.lineas.length) { const l = o.lineas[i], k = clases(l); if (x && x + l.length * 0.6 > NC) { x = 0; if (++f >= NL) break; } for (let q = 0; q < l.length && x + q < NC - 2; q++) { const z = ((j * NL + f) * NC + x + q) * 4; d[z] = l.charCodeAt(q); d[z + 1] = k[q]; } x += l.length + 2; if (x > NC * 0.9) { x = 0; f++; } }
    for (let i = 0; i < NC * NL; i++) d[(j * NL * NC + i) * 4 + 2] = bitEn(o.id, i % NC, (i / NC) | 0);
  });
  const t = new THREE.DataTexture(d, NC, NL * cosas.length); t.needsUpdate = true; return t;
}
// Cada renglón empieza tres letras más adelante, para que el nombre se encuentre en cualquier parte
export const bitEn = (id, col, fila) => { const s = `${id}.`, q = col + fila * 24; return (s.charCodeAt((q >> 3) % s.length) >> (7 - (q & 7))) & 1; };

// ---------------------------------------------------------------- sombreadores
const VS_G = `in vec4 dato; uniform float sube; uniform mat4 lm; flat out vec3 N; flat out vec4 F;
  void main() { vec3 q = position; q.y += dato.w * sube; vec4 m = modelMatrix * vec4(q, 1.0); vec3 n = mat3(lm) * normal; N = vec3(n.x, -n.z, n.y); F = dato; gl_Position = projectionMatrix * viewMatrix * m; if ((int(dato.z + 0.5) & ${VIVO}) == 1) gl_Position.z -= 0.00015 / max(gl_Position.w, 0.2); }`;
const FS_G = `precision highp float; flat in vec3 N; flat in vec4 F; layout(location = 0) out vec4 o0;
  void main() { vec3 n = normalize(N); vec2 o = n.xy / (abs(n.x) + abs(n.y) + abs(n.z)); if (n.z < 0.0) o = (1.0 - abs(o.yx)) * vec2(o.x >= 0.0 ? 1.0 : -1.0, o.y >= 0.0 ? 1.0 : -1.0); o0 = vec4(o, (int(F.z + 0.5) & ${VIVO | PAPEL}) > 0 ? -F.y : F.y, F.x + 1.0); }`;
const VS_CIELO = `out vec2 u; void main() { u = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
const FS_CIELO = `precision highp float; in vec2 u; uniform sampler2D t; uniform float obj, corte; layout(location = 0) out vec4 o0;
  void main() { if (texture(t, u).a < corte) discard; o0 = vec4(0.0, -1.0, 9.0, obj + 1.0); }`;
const VS_Q = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';
const FS_Q = `precision highp float; precision highp sampler2DArray;
  uniform sampler2D uP, uN, uC, uT, uO, uA, uM; uniform sampler2DArray uF; uniform vec2 uPixT; uniform float uLod, mez, alReves; uniform mat4 M_[2]; uniform vec3 ojo_[2], cd_[2], rx_[2], ry_[2], rz_[2], centro; uniform float sesgo, espejo, uMur, uLap;
  mat4 M; vec3 ojo, cd, rx, ry, rz; float esp; /* las del marco de este píxel */ uniform vec2 nf; uniform vec2 R; uniform float onda, tiempo, ola, suave, uK, mira, focal; uniform int modo, crudo, lluvia; out vec4 o;
  float az(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 pan(vec3 p) { vec4 q = M * vec4(p, 1.); return (q.xy / max(q.w, .05) * .5 + .5) * R; }
  vec3 normal(vec2 e) { vec3 n = vec3(e, 1. - abs(e.x) - abs(e.y)); float t = max(-n.z, 0.); n.xy += vec2(n.x >= 0. ? -t : t, n.y >= 0. ? -t : t); return normalize(n); }
  // dónde está el píxel; la ciudad son planos a una distancia conocida
  vec3 donde(ivec2 q, float id) { vec2 u = (vec2(q) + .5) / R * 2. - 1.; vec3 r = rz + rx * u.x + ry * u.y; vec4 k = texelFetch(uO, ivec2(0, int(id - .5)), 0); if ((int(k.w + .5) & ${CIELO}) > 0) return ojo + r * ((k.y - ojo.y) / max(r.y, 1e-3)); float d = texelFetch(uP, q, 0).r * 2. - 1.; return ojo + r * (2. * nf.x * nf.y / (nf.y + nf.x - d * (nf.y - nf.x))); }
  float glifo(vec2 c, float ch, float lod) { if (any(lessThan(c, vec2(0.))) || any(greaterThan(c, vec2(1.)))) return 0.; return textureLod(uF, vec3(c.x, 1. - c.y, ch), lod).r; }
  vec3 TOK(int k) { return k == 1 ? vec3(1., .42, .86) : k == 2 ? vec3(1., .72, .36) : k == 3 ? vec3(.62, 1., .55) : k == 4 ? vec3(.40, .86, 1.) : k == 5 ? vec3(.66, .68, .86) : vec3(.90, .92, 1.); }
  vec3 sube(vec3 c) { float l = max(c.r, max(c.g, c.b)); return c * (pow(l, .76) * 1.2 / max(l, 1e-3)); }  // la luz baja se conserva, pero los oscuros guardan forma
  vec3 aS(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
  const vec3 LUZ = vec3(.3, .55, .15);
  // Lluvia: columnas que caen afuera en tres planos. Las letras se quedan en su sitio y pasa la luz: ligera, no una cortina
  vec3 caida(vec3 d, int md) {
    vec3 s = vec3(0.); if (d.y < .05) return s;
    for (int i = 0; i < 3; i++) {
      float f = float(i), Y = i == 0 ? 4.4 : i == 1 ? 7. : 12., w = i == 0 ? .062 : i == 1 ? .085 : .125; vec3 p = ojo + d * ((Y - ojo.y) / d.y);
      vec2 cel = vec2(w, w * 1.5), q = p.xz * vec2(esp, 1.) / cel, id = floor(q), c = q - id; float h = az(vec2(id.x, f * 7. + 3.)); if (h > .46) continue;
      float h2 = az(vec2(id.x, f * 13. + 5.)), per = 3.2 + 3.4 * h2, vel = (2.1 + 1.5 * az(vec2(id.x, 11. + f))) * mix(1., .45, suave), dist = fract(((id.y + .5) * cel.y + tiempo * vel) / per + h * 9.) * per, largo = .55 + .55 * h2; if (dist > largo) continue;
      vec4 t = texelFetch(uT, ivec2(int(mod(-id.y, ${NC}.)), lluvia * ${NL} + int(mod(id.x, ${NL}.))), 0) * 255.; float ch = md == 2 ? t.b + 16. : max(t.r, 46.), k = 1. - dist / largo, lod = clamp(log2(64. / max(cel.y * focal / max(Y - ojo.y, .3), 4.)) - .35, 0., 5.);
      s += (md == 2 ? vec3(.30, 1., .58) : vec3(.52, .74, 1.)) * glifo(c, ch, lod) * k * k * (dist < cel.y ? 1. : .62) * (1. - .22 * f) * mix(.62, .45, suave);
    } return s; }
  // --- la cascada: de retro a binario. llega() dice en qué segundo alcanza el binario a cada punto, siguiendo superficies:
  // escritorio, caída por la orilla, piso, y de ahí sube por muebles y paredes hasta cerrar el techo. El ojo del mural es lo último.
  float bayer(ivec2 p) { int x = p.x & 3, y = p.y & 3, a = x ^ y; return float(((a & 1) << 3) | ((y & 1) << 2) | ((a & 2)) | ((y & 2) >> 1)) / 16.; }
  // el mismo cuarto con un poco menos de resolución: estética retro
  vec3 pixeles(vec2 u) { return floor(textureLod(uC, (floor(u * uPixT) + .5) / uPixT, 0.).rgb * 40. + .25 + bayer(ivec2(u * uPixT)) * .5) / 40.; }
  vec3 base(vec2 u) { return uPixT.x > 0. ? pixeles(u) : textureLod(uC, u, 0.).rgb; }
  float enPiso(vec2 p) { vec2 d = p - vec2(-.27, 1.40); float r = length(d); return 1.25 + r / 1.12 + (az(vec2(floor(atan(d.y, d.x) * 7.), 3.)) - .5) * .8 * smoothstep(.15, 1., r); }
  float camino(vec3 p, vec3 n, float ob, bool mural, bool cielo) {
    vec3 c = floor(p / .0625); float g = (az(c.xy + c.z * 17.3) - .5) * .16;
    if (ob == uLap) return -.75 + g * 3.;
    if (mural) { vec2 d = (p.yz - vec2(.29, 1.155)) * vec2(.62, 1.); return 8.1 + 1.5 * (1. - min(length(d) / 1.1, 1.)) + g; }
    float col = floor((abs(n.x) > abs(n.y) ? p.y : p.x) / .0625), hilo = (az(vec2(col, abs(n.x) > abs(n.y) ? 1. : 2.)) - .5);
    if (cielo) { vec3 d = p - ojo; p = ojo + d * ((2.4 - ojo.y) / max(d.y, 1e-3)); hilo = az(vec2(floor(p.x / .0625), 5.)) - .5; }
    vec2 m = p.xy - vec2(-.27, 1.70); bool mesa = abs(p.x + .115) < 1.27 && p.y > 1.40;
    if (mesa && p.z > .72) return length(m * vec2(1., 1.25)) / .72 + (p.z - .75) / .5 + (p.z > .77 ? hilo * .5 : 0.) + g;
    if (mesa && p.y < 1.48) return abs(p.x + .27) / .72 + .5 + sqrt(max(.75 - p.z, 0.)) * .8 + hilo * .7 + g;
    if (p.z > 2.40 && abs(n.z) > .5) { float d = 2.4 - max(abs(p.x), abs(p.y)); return 6.2 + d / 1.35 + g * 3.; }
    return enPiso(p.xy) + p.z / (cielo ? .7 : .82) + (abs(n.z) < .7 ? hilo * .95 : 0.) + g; }
  // en segundos: arranca legible en el escritorio y luego acelera; todo el cuarto en menos de 5
  float llega(vec3 p, vec3 n, float ob, bool mural, bool cielo) { float t = camino(p, n, ob, mural, cielo); return t < 0. ? t * .4 : t * .72 / (1. + .052 * t); }
  void main() {
    ivec2 q = ivec2(gl_FragCoord.xy); vec4 h = texelFetch(uN, q, 0);
    if (h.w < .5) for (int i = 0; i < 4; i++) { ivec2 z = q + (i == 0 ? ivec2(1, 0) : i == 1 ? ivec2(-1, 0) : i == 2 ? ivec2(0, 1) : ivec2(0, -1)); vec4 b = texelFetch(uN, z, 0); if (b.w > .5) { h = b; q = z; break; } }  // rayitas entre dos planos: se toma el vecino
    // la profundidad del cuarto queda en la pantalla: el pasillo se dibuja después, encima, sin componer. sesgo: quién gana donde casi se tocan
    float pz = texelFetch(uP, q, 0).r; gl_FragDepth = pz >= 1. ? 1. : clamp(nf.y / (nf.y - nf.x) * (1. - nf.x / max(nf.x * nf.y / (nf.y - pz * (nf.y - nf.x)) + sesgo, nf.x)), 0., 1.);
    vec4 g = vec4(0., 0., 0., h.w); vec2 uv = gl_FragCoord.xy / R; vec3 real = textureLod(uC, uv, uLod).rgb; o = vec4(onda >= 0. || mez >= 0. ? base(uv) : real, 1.); if (g.w < .5) return;
    int io = int(g.w - .5), F = int(texelFetch(uO, ivec2(0, io), 0).w + .5), fr = F >> 6; M = M_[fr]; ojo = ojo_[fr]; cd = cd_[fr]; rx = rx_[fr]; ry = ry_[fr]; rz = rz_[fr]; esp = espejo; g.xyz = donde(q, h.w); float edad = 99.; bool vivo = h.z < 0., papel = vivo && (F & ${PAPEL}) > 0, mural = (F & ${MURAL}) > 0, cielo = (F & ${CIELO}) > 0; float ob = float(io); int md = modo;
    vec3 n = normal(h.xy), V = normalize(ojo - g.xyz), detalle = vec3(0.); if (dot(n, V) < 0.) n = -n;
    if (vivo || mural) {  // la imagen original a resolución completa
      vec4 a = texelFetch(uO, ivec2(1, io), 0), b = texelFetch(uO, ivec2(2, io), 0), r = texelFetch(uO, ivec2(3, io), 0); vec2 t = vec2(dot(a.xyz, g.xyz) + a.w, dot(b.xyz, g.xyz) + b.w); if (esp < 0.) { if (mural) t.x = uMur - t.x; else { t.x = 1. - t.x; real *= .3; } }  // en el espejo, el dibujo y las pantallas no se voltean
      if (mural) real = aS(texture(uM, t).rgb * .45); else if (papel) real = texture(uA, r.xy + clamp(t, 0., 1.) * r.zw).rgb * (.42 + .9 * dot(textureLod(uC, uv, 3. + uLod).rgb, LUZ)); else if (r.z > 0.) real = max(texture(uA, r.xy + clamp(t, 0., 1.) * r.zw).rgb * .96, real * .5); }
    if (onda >= 0.) {
      float T = onda - ${INTRO}, a = T - llega(g.xyz, n, ob, mural, cielo);
      if (a < 0.) {  // todavía retro: la luz se le va, y justo delante del frente se enciende un filo verde
        o = vec4(pixeles(uv) * mix(1., mural ? .8 : .34, smoothstep(.3, 4., T)) + vec3(.10, .62, .30) * mix(1., .4, suave) * smoothstep(-.07, 0., a), 1.); return; }
      edad = a; md = 2; }
    if (ola >= 0.) {  // cierre [PROPUESTA]: el nivel 1 se enciende desde el conmutador
      vec3 p = floor(g.xyz / .12) * .12 + .06; float d = min(distance(p, centro), 9.) + fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5) * .35;
      if (d < ola) { float e = fract(ob * .381 + .13), cara = abs(n.z) > .7 ? (n.z > 0. ? 1.15 : .5) : abs(n.y) > .7 ? 1. : .72; vec3 b = e < .25 ? vec3(.05, .55, .75) : e < .5 ? vec3(.65, .1, .55) : e < .75 ? vec3(.75, .42, .08) : vec3(.2, .55, .2);
        if ((F & ${CASCO | CIELO}) > 0) b = mod(floor(p.x / .6) + floor(p.y / .6) + floor(p.z / .6), 2.) < .5 ? vec3(.10, .08, .26) : vec3(.17, .12, .38);
        if (mural) { vec3 z = floor(g.xyz / .05) * .05 + .025; vec4 a = texelFetch(uO, ivec2(1, io), 0), w = texelFetch(uO, ivec2(2, io), 0); b = textureLod(uM, vec2(dot(a.xyz, z) + a.w, dot(w.xyz, z) + w.w), 3.).rgb * 1.6; cara = 1.; }
        vec3 s = b * cara * .55 * (.75 + .25 * step(.5, fract(sin(dot(p, vec3(39.3, 11.1, 83.1))) * 9358.5))); if (d > ola - .12) s = vec3(.30, .55, .45); o = vec4(aS(s), 1.); return; } }
    // ejes de la superficie; en pisos y techos, el que quede más derecho para quien mira
    vec3 ea, eb; if (abs(n.z) > .8) { ea = abs(cd.x) > abs(cd.y) ? vec3(sign(cd.x), 0., 0.) : vec3(0., sign(cd.y), 0.); eb = cross(n, ea); } else { ea = normalize(cross(vec3(0., 0., 1.), n)) * esp; eb = cross(n, ea); } eb *= esp;
    float H = (md == 2 ? 11.5 : 12.5) * uK, W = H * (md == 2 ? .68 : .56), hp; vec2 c, cel, d2 = vec2(0.), id; if (vivo) { H *= .82; W *= .82; }
    bool chico = false;
    if (cielo) {  // la ciudad: las letras van sobre un plano a 6 m, para que no se hagan de un píxel
      vec3 r = vec3(0., .6, 1.45), p3 = r + (g.xyz - r) * (7.8 / max(g.y - r.y, .1)); vec2 p = p3.xz * vec2(esp, 1.); float s = focal / 7.8; cel = vec2(exp2(floor(log2(W / s / .125) + .5)), exp2(floor(log2(H / s / .125) + .5))) * .125; id = floor(p / cel); c = p / cel - id; hp = cel.y * s; }
    else {
      vec2 p = vec2(dot(g.xyz, ea), dot(g.xyz, eb)); float a0 = abs(n.z) > .8 ? .25 : .5; vec2 t = (floor(p / a0) + .5) * a0; vec3 C = g.xyz + ea * (t.x - p.x) + eb * (t.y - p.y);
      // si el centro del cuadro queda detrás del ojo, se mide en el propio punto
      if (dot(C - ojo, g.xyz - ojo) < .25 * dot(g.xyz - ojo, g.xyz - ojo)) C = g.xyz;
      vec2 s0 = pan(C); float sx = length(pan(C + ea * .01) - s0) * 100., sy = length(pan(C + eb * .01) - s0) * 100.;
      chico = !vivo && !mural && h.z * sqrt(sx * sy) < 34. * uK;
      if (chico) {  // lo chico y lo curvo: letras derechas, que siguen a la cosa cuando se mueve
        H *= .74; W *= .74; vec2 e = gl_FragCoord.xy - pan(texelFetch(uO, ivec2(0, io), 0).xyz); cel = vec2(W, H); id = floor(e / cel); c = e / cel - id; hp = H; }
      else { cel = min(vec2(exp2(floor(log2(W / sx / .125) + .5)), exp2(floor(log2(H / sy / .125) + .5))) * .125, vec2(.125)); id = floor(p / cel); c = p / cel - id; hp = cel.y * sy; d2 = -vec2(dot(V, ea), dot(V, eb)) / max(dot(V, n), .3) * (1.6 * uK / max(sy, 1.)) / cel; } }
    float lod = clamp(log2(64. / max(hp, 4.)) - .35, 0., 5.); int ch, k = 0; float por = 1.;
    // recién llegado, el renglón corre; al asentarse, cada bit queda en su lugar
    if (edad < .35) id.y += floor((.35 - edad) * (suave > .5 ? 6. : 16.));
    int fila = int(mod(-id.y, ${NL}.)), col = int(mod(id.x + (chico ? 0. : floor(-id.y / ${NL}.) * 31.), ${NC}.)); vec4 tx = texelFetch(uT, ivec2(col, io * ${NL} + fila), 0) * 255.;
    if (md == 2) { ch = int(tx.b + .5) + 16; por = ch == 17 ? 1.12 : .8; } else { ch = int(tx.r + .5); k = int(tx.g + .5); }
    if (crudo == 1) { o = vec4(float(col) / 255., float(fila) / 255., (float(ob) + 1.) / 255., (tx.b + 1. + (hp >= 7. ? 2. : 0.)) / 255.); return; }
    float al = glifo(c, float(ch), lod), lado = 0.; if (!chico && !cielo) for (int i = 1; i <= 3; i++) lado = max(lado, glifo(c - d2 * float(i), float(ch), lod) * (1. - .22 * float(i)));
    vec3 borroso = textureLod(uC, uv, 1.5 + uLod).rgb, L = mix(sube(real), sube(borroso), .25), tinta, fondo; if (md == 1) L *= mix(2.1, 1., smoothstep(0., .34, dot(L, LUZ)));  // el cuarto en código está a oscuras: lo más negro se levanta para leerse
    float lu = dot(L, LUZ);
    if (md == 2) {
      // cascada muy ligera: de vez en cuando baja un brillo por una columna de la pared. Las letras no se mueven
      if (!chico && !cielo && !vivo && abs(n.z) < .5) { float a = az(vec2(id.x, ob * 3. + floor(ea.x * 2.))); if (a < .10) { float per = 60. + 50. * az(vec2(id.x, 9.)), y = fract((id.y + tiempo * mix(7., 3., suave)) / per + a * 37.) * per; lu *= 1. + mix(.75, .4, suave) * exp(-y * .22); } }
      tinta = vec3(.22, 1., .52) * lu * 2.24 * por + vec3(.012, .040, .024); fondo = vec3(.22, 1., .52) * lu * .23; }
    else { vec3 T = TOK(k); tinta = mix(L * 1.7, T * lu * 2.1, .58) + T * .055; fondo = L * .30 + vec3(.010, .011, .020); if (ch <= 32) fondo *= 1.12; }
    vec3 s = mix(mix(fondo, tinta * .42, lado), tinta, al);
    // lo fino del original (títulos, vetas, portadas) se nota debajo
    vec3 fino = sube(real) - sube(textureLod(uC, uv, 2.2 + uLod).rgb); if (md == 2) fino = vec3(.22, 1., .52) * dot(fino, LUZ) * 1.1; s = max(s + fino * (vivo ? .5 : .62), vec3(0.));
    if (vivo) { vec3 r = md == 2 ? vec3(.24, 1., .55) * max(real.r, max(real.g, real.b)) : real; if (md == 1 && !papel) s = r * .95 + TOK(k) * al * .24 * (1. - smoothstep(.07, .17, dot(textureLod(uC, uv, 2. + uLod).rgb, LUZ)));  // una pantalla en código ya es texto: las letras llenan los huecos y no lo tapan
      else s = r * (.40 + 1.05 * al) + (md == 2 ? vec3(.22, 1., .52) : TOK(k)) * al * (papel ? .05 : .09); }
    // contornos: donde cambia de mueble o de cara
    float e = 0.; for (int i = 0; i < 4; i++) { ivec2 z = q + (i == 0 ? ivec2(1, 0) : i == 1 ? ivec2(-1, 0) : i == 2 ? ivec2(0, 1) : ivec2(0, -1)); vec4 b = texelFetch(uN, z, 0), a = vec4(0., 0., 0., b.w); if (b.w < .5 || (cielo && b.w == h.w)) continue; a.xyz = donde(z, b.w); float pl = abs(dot(a.xyz - g.xyz, n)); if (a.w != g.w && pl > .004) e = max(e, 1.); else if (!cielo && (abs(dot(normal(b.xy), n)) < .6 || pl > .03)) e = max(e, .75); }
    vec3 fil = (md == 2 ? vec3(.4, 1., .66) * lu : mix(L, vec3(.62, .72, 1.) * lu, .35)) * 2.1 + (md == 2 ? vec3(.02, .06, .035) : vec3(.055, .058, .075)); if (mira == ob) { fil = fil * 1.5 + .12; e = min(1., e * 1.25); s *= 1.12; } s = mix(s, fil, e * (cielo ? .45 : .8));
    if (cielo) s += caida(-V, md);
    if (edad < 3.) s = s * (1. + mix(1.3, .4, suave) * exp(-edad * 4.)) + vec3(.20, 1., .50) * (al * mix(.8, .3, suave) * exp(-edad * 5.) + .12 * exp(-edad * 12.));
    if (edad < .25) s = mix(pixeles(uv) + vec3(.10, .62, .30) * mix(1., .4, suave), s, smoothstep(0., .25, edad));  // el filo se funde, no brinca
    // al entrar al cuarto: un estilo se vuelve el otro poco a poco, desde la puerta hacia la ventana
    if (mez >= 0.) { float d = fr == 1 ? 0. : cielo ? 4.8 : distance(g.xyz, vec3(0., -2.4, 1.)), m = smoothstep(0., 1., (mez * 2.6 - d) / 2.4); s = mix(base(uv), s, alReves > .5 ? 1. - m : m); }
    o = vec4(s, 1.); }`;

// ---------------------------------------------------------------- armado
// c: el cuarto con luz (cuartoActual) ya puesto en su lugar de inicio. pantallas: {nombre: lienzo}
export const INTRO_CASCADA = INTRO;
// El pasillo no pasa por aquí: siempre se ve igual (Joshua, 2026-12-27)
export function crearEtapas(render, c, pantallas) {
  const M = new Malla(), interior = c.interior, raiz = c.raiz, cielos = [], marcos = new Map(); c.escena.updateMatrixWorld(true);
  const casco = /^(piso|techo|muro|tapete)/;
  const agrega = (m, malla, nombre, bandera = 0, alza = 0) => {
    const libre = [], P = m.userData.piezas ?? []; let u = 0; const total = m.geometry.index?.count ?? m.geometry.attributes.position.count;
    for (const p of [...P].sort((a, b) => a.de - b.de)) { if (p.de > u) libre.push([u, p.de]); u = Math.max(u, p.a); } if (u < total) libre.push([u, total]);
    const [id, tipo, que] = nombrar(nombre), clave = /^muro/.test(nombre) ? nombre.replace(/_\d$/, '') : nombre;
    for (const [a, b] of libre) malla.caras(malla.cosa(clave, id, tipo, que), triangulos(m, a, b), bandera | (casco.test(nombre) ? CASCO : 0), alza);
    for (const p of P) { const [i2, t2, q2] = nombrar(p.nombre), t = p.datos.titulo, foto = m.material.map && p.a === 6 && !m.geometry.attributes.color, k = malla.cosa(`${nombre}/${p.nombre}/${t ?? (p.nombre === 'box' || p.nombre === 'papers' ? Math.round(triangulos(m, p.de, p.de + 1)[1] * 2) : '')}`, i2, t2, q2, t); if (foto) marcos.set(k, { ...marcoDe(m), papel: m.material.map.image }); malla.caras(k, triangulos(m, p.de, p.a), bandera | (foto ? PAPEL : 0), alza); }
    return malla.indice.get(malla.pre + clave);
  };
  const otra = (pre, fr) => { const o = new Malla(pre, fr); o.cosas = M.cosas; o.indice = M.indice; return o; }, dentroDe = (m, g) => { for (let q = m; q; q = q.parent) if (q === g) return true; return false; };
  const relativo = (m, inv, f) => { const w = m.matrixWorld; m.matrixWorld = inv.clone().multiply(w); f(); m.matrixWorld = w; };
  // la hoja (por dentro y por fuera) vive en su bisagra; 'sello' cierra la holgura y lleva el cable: solo con la puerta cerrada
  const batiente = otra('hoja:', 1), sello = otra('sello:', 0), invHoja = c.pivote.matrixWorld.clone().invert();
  const mallas = []; interior.traverse((m) => mallas.push(m)); mallas.sort((a, b) => casco.test(a.userData.nombre) - casco.test(b.userData.nombre));  // el casco al final: lo tapado no se pinta
  mallas.forEach((m) => {
    if (!m.isMesh || m.userData.adorno || !m.geometry.attributes.position) return; for (let q = m; q; q = q.parent) if (q === c.patas) return;
    const n = m.userData.nombre; if (!n || n === 'luz_bajo_puerta' || n.startsWith('lluvia') || n === 'vidrio' || n === 'rayo') return;
    if (n.startsWith('ciudad_')) { if (NOMBRES[n] && m.material.map) cielos.push(m); return; }  // autos, gente y cables salen en el color if (m.userData.clase === 'ventana') return;
    if (n === 'mural_ojo') { const t = m.material.map, o = agrega(m, M, n, MURAL); marcos.set(o, { ...marcoDe(m, (a, b) => [a * t.repeat.x + t.offset.x, b * t.repeat.y + t.offset.y]), r: [0, 0, 0, 0] }); M.mural = t; return; }
    if (dentroDe(m, c.pivote)) { relativo(m, invHoja, () => agrega(m, batiente, n)); return; }
    if (n === 'cable_mirilla') { agrega(m, sello, n); return; }
    if (n === 'persiana') { const i = m.parent.children.indexOf(m), k = m.parent.children.length; agrega(m, M, n, 0, Math.max(0, 2.11 - (k - 1 - i) * 0.005 - m.position.y)); return; }
    const em = [m.material].flat().some((q) => q.emissiveMap), o = agrega(m, M, n, em && pantallas[n] || m.userData.vigia ? VIVO : 0);
    if (em && pantallas[n]) marcos.set(o, { ...marcoDe(m), pantalla: n });
  });
  // detrás de la hoja hay 5 mm de holgura: se cierran con un fondo, para que no quede nada sin componer
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.6), new THREE.MeshBasicMaterial()); m.position.set(0, 1.0, 2.425); m.rotation.y = Math.PI; m.updateMatrixWorld(true); agrega(m, sello, 'puerta'); }
  // conmutador: solo existe en binario. La palanca gira aparte
  const T = c.tablero, mesa = otra('', 0), brazo = otra('', 0); T.grupo.updateMatrixWorld(true);
  T.fijo.traverse((m) => { if (m.isMesh) agrega(m, mesa, 'conmutador'); });
  { const g = T.palanca.matrixWorld.clone().invert(); T.palanca.traverse((m) => { if (!m.isMesh) return; const w = m.matrixWorld; m.matrixWorld = g.clone().multiply(w); agrega(m, brazo, 'palanca'); m.matrixWorld = w; }); }
  M.cosas[M.indice.get('palanca')].min = T.centro.map((q) => q - 0.1); M.cosas[M.indice.get('palanca')].max = T.centro.map((q) => q + 0.1);
  const capas = cielos.map((m) => { const [id, tipo, que] = nombrar(m.userData.nombre), o = M.cosa(m.userData.nombre, id, tipo, que); M.caras(o, triangulos(m), CIELO); return [m, o]; });
  const lluvia = M.cosa('lluvia', ...nombrar('lluvia')); Object.assign(M.cosas[lluvia], { min: [-0.92, 2.5, 1.2], max: [0.88, 14, 2.12], n: 1 });

  // hoja con las pantallas
  const hoja = Object.assign(document.createElement('canvas'), { width: 2048, height: ALTO_HOJA }), hg = hoja.getContext('2d'), sitio = { monitor_ip: [0, 0], laptop: [1024, 0], crt_verde: [0, 576], crt_ambar: [512, 576], monitor_vertical: [1024, 576], pantalla_bateria: [0, 1152] };
  let xp = 1440; for (const [o, k] of marcos) if (k.papel) { const a = `papel${o}`, i = k.papel; pantallas[a] = Object.assign(document.createElement('canvas'), { width: Math.round(i.width * 500 / i.height), height: 500 }); pantallas[a].getContext('2d').drawImage(i, 0, 0, pantallas[a].width, 500); sitio[a] = [xp, 600]; xp += pantallas[a].width + 20; k.pantalla = a; }
  for (const [n, l] of Object.entries(pantallas)) hg.drawImage(l, ...sitio[n]);
  const tHoja = new THREE.CanvasTexture(hoja); tHoja.anisotropy = 8;  // sin conversión: ya viene como se ve en pantalla
  const dO = new Float32Array(M.cosas.length * 16);
  M.cosas.forEach((o, i) => { dO.set(o.min.map((q, j) => (q + o.max[j]) / 2), i * 16); dO[i * 16 + 3] = (o.ban ?? 0) + 64 * o.fr; const k = marcos.get(i); if (!k) return; dO.set(k.u, i * 16 + 4); dO.set(k.v, i * 16 + 8); if (k.pantalla) { const l = pantallas[k.pantalla], [x, y] = sitio[k.pantalla]; dO.set([x / 2048, 1 - (y + l.height) / ALTO_HOJA, l.width / 2048, l.height / ALTO_HOJA], i * 16 + 12); } });
  const tO = new THREE.DataTexture(dO, 4, M.cosas.length, THREE.RGBAFormat, THREE.FloatType); tO.needsUpdate = true;
  if (NL * M.cosas.length > render.capabilities.maxTextureSize) throw new Error('Demasiadas cosas para la textura de textos');

  // escena de geometría
  const sG = new THREE.Scene(), uS = { sube: { value: 0 }, lm: { value: new THREE.Matrix4() } }, deG = (u) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: u, vertexShader: VS_G, fragmentShader: FS_G }), mG = deG(uS), uBrazo = { sube: { value: 0 }, lm: { value: new THREE.Matrix4() } };
  const pon = (g, m = mG) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; sG.add(o); return o; }, telones = [];
  for (const [n, [m, o]] of [...capas].sort((a, b) => M.cosas[a[1]].min[1] - M.cosas[b[1]].min[1]).entries()) { const q = pon(m.geometry, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: { t: { value: m.material.map }, obj: { value: o }, corte: { value: m.userData.nombre === 'ciudad_cielo' ? -1 : 0.5 } }, vertexShader: VS_CIELO, fragmentShader: FS_CIELO })); telones.push([q, m.matrixWorld.clone()]); q.renderOrder = 10 + n; }  // de cerca a lejos y después del cuarto
  M.malla = pon((() => { const cielo = Math.min(...capas.map(([, o]) => M.cosas[o].tris[0][0])); const g = M.geometria(); g.setDrawRange(0, cielo); return g; })());
  for (const o of [batiente, sello]) o.malla = pon(o.geometria());
  const gMesa = pon(mesa.geometria()), gBrazo = pon(brazo.geometria(), deG(uBrazo));
  if (M.cosas.length > 253) throw new Error('Demasiadas cosas: la prueba de letras guarda su número en un byte');

  const G = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, depthTexture: new THREE.DepthTexture(4, 4, THREE.FloatType) });
  const color = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
  color.isXRRenderTarget = true; color.texture.colorSpace = THREE.SRGBColorSpace; color.texture.internalFormat = 'RGBA8';  // misma salida que la pantalla: no se compila otra vez el cuarto
  const dos = () => ({ value: [0, 1].map(() => new THREE.Vector3()) });
  const U = { uP: { value: G.depthTexture }, uN: { value: G.texture }, sesgo: { value: 0 }, rx_: dos(), ry_: dos(), rz_: dos(), M_: { value: [0, 1].map(() => new THREE.Matrix4()) }, espejo: { value: 1 }, uMur: { value: 2 * c.uv.o + c.uv.r * (c.mural.userData.limites.s0 + c.mural.userData.limites.s1) }, uLap: { value: M.indice.get('laptop') }, uPixT: { value: new THREE.Vector2() }, uLod: { value: 0 }, mez: { value: -1 }, alReves: { value: 0 }, nf: { value: new THREE.Vector2() }, uC: { value: color.texture }, uT: { value: textos(M.cosas) }, uO: { value: tO }, uA: { value: tHoja }, uM: { value: M.mural }, uF: { value: fuente() }, ojo_: dos(), cd_: dos(), centro: { value: new THREE.Vector3(...T.centro) }, R: { value: new THREE.Vector2() }, onda: { value: -1 }, tiempo: { value: 0 }, ola: { value: -1 }, suave: { value: 0 }, uK: { value: 1 }, mira: { value: -1 }, focal: { value: 800 }, modo: { value: 1 }, crudo: { value: 0 }, lluvia: { value: lluvia } };
  const sQ = new THREE.Scene(), cam0 = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: VS_Q, fragmentShader: FS_Q, depthFunc: THREE.AlwaysDepth, toneMapped: false })); quad.frustumCulled = false; sQ.add(quad);
  const AM = new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1), e = new THREE.Vector3(), K = new THREE.Matrix4();

  // ---------------------------------------------------------------- qué hay bajo la mira
  // cada cosa se busca en su propio marco: el rayo se lleva allá
  for (const o of [M, batiente, sello]) o.fijas = Float32Array.from(o.pos);
  const MARCO = [0, 1].map(() => new THREE.Matrix4()), INV = [0, 1].map(() => new THREE.Matrix4());
  const ubicar = () => { c.pivote.updateWorldMatrix(true, false); MARCO[0].copy(c.interior.matrixWorld); MARCO[1].copy(c.pivote.matrixWorld); MARCO.forEach((m, i) => INV[i].copy(m).invert()); };
  const llevar = (p, i, w) => { const q = new THREE.Vector4(p[0], p[2], -p[1], w).applyMatrix4(INV[i]); return [q.x, -q.z, q.y]; };
  const cosas = M.cosas.map((o, i) => ({ ...o, i, tris: M.indice.get('conmutador') === i || M.indice.get('palanca') === i ? null : o.tris }));
  function apuntar(ojo0, d0, binario) {
    ubicar(); const rayo = [0, 1].map((i) => [llevar(ojo0, i, 1), llevar(d0, i, 0)]);
    let mejor = 1e9, cual = null, cara = 0; const l = [];
    for (const o of cosas) { if (o.i === lluvia || (!o.tris && !binario) || o.fu.malla?.visible === false) continue; const [ojo, d] = rayo[o.fr]; let a = 0, b = 1e9; for (let i = 0; i < 3; i++) { const u = (o.min[i] - 0.002 - ojo[i]) / d[i], w = (o.max[i] + 0.002 - ojo[i]) / d[i]; a = Math.max(a, Math.min(u, w)); b = Math.min(b, Math.max(u, w)); } if (a <= b) l.push([a, o]); }
    l.sort((a, b) => a[0] - b[0]);
    for (const [a, o] of l) { if (a >= mejor) break; const [ojo, d] = rayo[o.fr], pos = o.fu.fijas; if (!o.tris) { mejor = a; cual = o; cara = -1; continue; }
      for (const [de, hasta] of o.tris) for (let i = de; i < hasta; i += 3) {
        const q = i * 3, ax = pos[q], ay = pos[q + 1], az = pos[q + 2], ux = pos[q + 3] - ax, uy = pos[q + 4] - ay, uz = pos[q + 5] - az, wx = pos[q + 6] - ax, wy = pos[q + 7] - ay, wz = pos[q + 8] - az, hx = d[1] * wz - d[2] * wy, hy = d[2] * wx - d[0] * wz, hz = d[0] * wy - d[1] * wx, det = ux * hx + uy * hy + uz * hz; if (Math.abs(det) < 1e-12) continue;
        const f = 1 / det, sx = ojo[0] - ax, sy = ojo[1] - ay, sz = ojo[2] - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, w = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (w < 0 || u + w > 1) continue;
        const t = f * (wx * qx + wy * qy + wz * qz); if (t > 0.01 && t < mejor) { mejor = t; cual = o; cara = i; } } }
    if (!cual) return null; const [ojo, d] = rayo[cual.fr]; const p = ojo.map((q, i) => q + d[i] * mejor), n = cara >= 0 ? cual.fu.nor.slice(cara * 3, cara * 3 + 3) : [1, 0, 0]; return { o: cual, p, n, d: mejor };
  }
  let entero = false;
  // esquinas de la pantalla de la laptop: de ahí sale la cascada (js/apagon/cascada.js)
  const fuentes = { letras: U.uF.value, profundidad: G.depthTexture };
  return {
    fuentes, cosas: M.cosas, apuntar, quad, sQ, cam0, sG, G, color, escena: c.escena, uniformes: U, lluvia,
    repasar(n) { hg.drawImage(pantallas[n], ...sitio[n]); tHoja.needsUpdate = true; },  // una pantalla cambió
    medida(w, h) { G.setSize(w, h); entero = false; color.setSize(Math.round(w * ESCALA_COLOR), Math.round(h * ESCALA_COLOR)); U.R.value.set(w, h); U.uK.value = Math.max(0.8, h / 1080 * 0.94 + 0.06); },
    // op: { modo 1 código | 2 binario, onda, ola, t, suave, sube, mira, palanca }
    // cerrada: la puerta. pix: el tamaño de la imagen retro que tapa la cascada. sesgo: metros que el cuarto se aleja (+) o se acerca (-) frente al pasillo
    dibujar(camara, op, sale = null) {
      sello.malla.visible = op.cerrada ?? true; U.sesgo.value = op.sesgo ?? 0;
      // mientras un estilo se funde en otro, el color va a resolución completa: el original no se nota más borroso
      const quiere = (op.mez ?? -1) >= 0; if (quiere !== entero) { entero = quiere; const k = entero ? 1 : ESCALA_COLOR; color.setSize(Math.round(U.R.value.x * k), Math.round(U.R.value.y * k)); }
      T.grupo.visible = op.modo === 2 && !(op.onda >= 0 && op.onda < INTRO + 3.3); gMesa.visible = gBrazo.visible = op.modo === 2;
      render.setRenderTarget(color); render.clear(); const pm = render.shadowMap.needsUpdate; render.render(c.escena, camara); op.marca?.('color');
      ubicar(); T.palanca.updateWorldMatrix(true, false); gBrazo.matrix.copy(T.palanca.matrixWorld); uBrazo.lm.value.multiplyMatrices(INV[0], T.palanca.matrixWorld); uS.sube.value = op.sube;
      for (const o of [M, sello]) o.malla.matrix.copy(MARCO[0]); gMesa.matrix.copy(MARCO[0]); batiente.malla.matrix.copy(MARCO[1]); for (const [q, m] of telones) q.matrix.multiplyMatrices(MARCO[0], m); sG.updateMatrixWorld(true); render.shadowMap.needsUpdate = false;
      render.getClearColor(FONDO); const alfa = render.getClearAlpha(); render.setClearColor(0x000000, 0); render.setRenderTarget(G); render.clear(); render.render(sG, camara); render.setClearColor(FONDO, alfa); op.marca?.('geometria');
      const p = camara.projectionMatrix.elements; U.nf.value.set(camara.near, camara.far); U.espejo.value = MARCO[0].determinant() < 0 ? -1 : 1;
      for (let i = 0; i < 2; i++) {  // la cámara, vista desde cada marco
        U.M_.value[i].multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse).multiply(MARCO[i]).multiply(AM); K.multiplyMatrices(INV[i], camara.matrixWorld); const pon3 = (v3, col, s) => { e.setFromMatrixColumn(K, col); v3.set(e.x * s, -e.z * s, e.y * s); };
        pon3(U.ojo_.value[i], 3, 1); pon3(U.cd_.value[i], 0, 1); pon3(U.rx_.value[i], 0, 1 / p[0]); pon3(U.ry_.value[i], 1, 1 / p[5]); pon3(U.rz_.value[i], 2, -1); }
      if (op.pix) U.uPixT.value.set(op.pix.width, op.pix.height); else U.uPixT.value.set(0, 0); U.mez.value = op.mez ?? -1; U.alReves.value = op.alReves ? 1 : 0; U.uLod.value = entero ? 1 : 0;
      U.focal.value = U.R.value.y / 2 * camara.projectionMatrix.elements[5]; U.modo.value = op.modo; U.onda.value = op.onda ?? -1; U.ola.value = op.ola ?? -1; U.tiempo.value = op.t; U.suave.value = op.suave ? 1 : 0; U.mira.value = op.mira ?? -1;
      render.setRenderTarget(sale); render.clear(); render.render(sQ, cam0); op.marca?.('letras'); render.shadowMap.needsUpdate = pm;
    },
  };
}
const FONDO = new THREE.Color();
export const medidasTexto = { NC, NL };
