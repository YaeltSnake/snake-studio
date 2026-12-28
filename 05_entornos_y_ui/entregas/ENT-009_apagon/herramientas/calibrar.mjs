// Calcula la cámara de una referencia a partir de puntos conocidos.
// Cada punto dice dónde está en el cuarto (coordenadas del motor) y dónde se ve en la
// imagen (píxeles). Una coordenada puede ser el nombre de una incógnita, como "techo".
// Se resuelve por mínimos cuadrados (Levenberg-Marquardt) y se reporta el error de
// cada punto: si es grande, ese punto o la referencia no son consistentes.
//
//   node herramientas/calibrar.mjs calibracion/entrada.json
//   node herramientas/calibrar.mjs --prueba     control con una cámara inventada
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const G = Math.PI / 180;

export function proyectar(cam, p, W, H) {
  const r = cam.rumbo * G, i = cam.incl * G;
  const d = [Math.sin(r) * Math.cos(i), Math.cos(r) * Math.cos(i), Math.sin(i)];
  let der = [d[1], -d[0], 0];
  const n = Math.hypot(der[0], der[1]);
  der = [der[0] / n, der[1] / n, 0];
  const arr = [der[1] * d[2] - der[2] * d[1], der[2] * d[0] - der[0] * d[2], der[0] * d[1] - der[1] * d[0]];
  const rel = [p[0] - cam.x, p[1] - cam.y, p[2] - cam.z];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const zc = punto(rel, d);
  const f = (H / 2) / Math.tan((cam.fov * G) / 2);
  return [W / 2 + (punto(rel, der) / zc) * f, H / 2 - (punto(rel, arr) / zc) * f, zc];
}

function residuos(vals, nombres, datos) {
  const v = Object.fromEntries(nombres.map((n, k) => [n, vals[k]]));
  const cam = { x: v.x, y: v.y, z: v.z, rumbo: v.rumbo, incl: v.incl, fov: v.fov };
  const sal = [];
  for (const o of datos.puntos) {
    const p = o.en.map((c) => (typeof c === 'string' ? v[c] : c));
    const [u, w, zc] = proyectar(cam, p, datos.ancho, datos.alto);
    const castigo = zc > 0.05 ? 0 : 1e4;  // detrás de la cámara
    if (o.px[0] !== null) sal.push(u - o.px[0] + castigo);
    if (o.px[1] !== null) sal.push(w - o.px[1] + castigo);
  }
  // Lo que se sabe de antes de una incógnita (valor ± tolerancia) pesa como un punto más.
  for (const [n, [centro, tol]] of Object.entries(datos.previo ?? {})) sal.push((v[n] - centro) / tol);
  return sal;
}

// Resuelve A x = b por eliminación de Gauss con pivote.
function resolver(A, b) {
  const n = b.length, M = A.map((fila, i) => [...fila, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let f = c + 1; f < n; f++) if (Math.abs(M[f][c]) > Math.abs(M[p][c])) p = f;
    [M[c], M[p]] = [M[p], M[c]];
    for (let f = c + 1; f < n; f++) {
      const k = M[f][c] / M[c][c];
      for (let j = c; j <= n; j++) M[f][j] -= k * M[c][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let f = n - 1; f >= 0; f--) {
    let s = M[f][n];
    for (let j = f + 1; j < n; j++) s -= M[f][j] * x[j];
    x[f] = s / M[f][f];
  }
  return x;
}

export function calibrar(datos) {
  const nombres = Object.keys(datos.inicio);
  let vals = nombres.map((n) => datos.inicio[n]);
  const costo = (vs) => residuos(vs, nombres, datos).reduce((s, r) => s + r * r, 0);
  let lambda = 1e-2, actual = costo(vals);
  for (let it = 0; it < 500; it++) {
    const r0 = residuos(vals, nombres, datos);
    const J = r0.map(() => new Array(nombres.length).fill(0));
    nombres.forEach((_, k) => {
      const h = 1e-6 * Math.max(1, Math.abs(vals[k]));
      const vs = [...vals]; vs[k] += h;
      residuos(vs, nombres, datos).forEach((r, i) => { J[i][k] = (r - r0[i]) / h; });
    });
    const JtJ = nombres.map((_, a) => nombres.map((_, b) => J.reduce((s, f) => s + f[a] * f[b], 0)));
    const Jtr = nombres.map((_, a) => J.reduce((s, f, i) => s + f[a] * r0[i], 0));
    let mejoro = false;
    for (let intento = 0; intento < 20 && !mejoro; intento++) {
      const A = JtJ.map((fila, a) => fila.map((x, b) => (a === b ? x * (1 + lambda) + 1e-12 : x)));
      const paso = resolver(A, Jtr.map((x) => -x));
      const nuevos = vals.map((x, k) => x + paso[k]);
      const c = costo(nuevos);
      if (c < actual) { vals = nuevos; mejoro = c < actual - 1e-12; actual = c; lambda /= 3; } else lambda *= 4;
    }
    if (!mejoro) break;
  }
  const resultado = Object.fromEntries(nombres.map((n, k) => [n, vals[k]]));
  const cam = { x: resultado.x, y: resultado.y, z: resultado.z, rumbo: resultado.rumbo, incl: resultado.incl, fov: resultado.fov };
  const errores = datos.puntos.map((o) => {
    const p = o.en.map((c) => (typeof c === 'string' ? resultado[c] : c));
    const [u, w] = proyectar(cam, p, datos.ancho, datos.alto);
    const du = o.px[0] === null ? 0 : u - o.px[0], dw = o.px[1] === null ? 0 : w - o.px[1];
    return { nombre: o.nombre, error: Math.hypot(du, dw), du, dw };
  });
  return { resultado, errores };
}

function informe({ resultado, errores }, datos) {
  const r3 = (n) => n.toFixed(3);
  console.log('Incógnitas:');
  for (const [n, x] of Object.entries(resultado)) console.log(`  ${n.padEnd(14)} ${r3(x)}`);
  console.log(`\nError por punto (px, imagen de ${datos.ancho}×${datos.alto}):`);
  for (const e of errores) console.log(`  ${e.nombre.padEnd(30)} ${e.error.toFixed(1).padStart(6)}   (${e.du.toFixed(1)}, ${e.dw.toFixed(1)})`);
  const media = Math.sqrt(errores.reduce((s, e) => s + e.error ** 2, 0) / errores.length);
  console.log(`\nError cuadrático medio: ${media.toFixed(1)} px = ${((100 * media) / datos.ancho).toFixed(2)} % del ancho`);
  console.log(`\nPara camaras.js:\n  { pos: [${r3(resultado.x)}, ${r3(resultado.y)}, ${r3(resultado.z)}], rumbo: ${r3(resultado.rumbo)}, inclinacion: ${r3(resultado.incl)}, fov: ${r3(resultado.fov)} }`);
}

// Control: con una cámara inventada se fabrican los píxeles y la calibración debe
// encontrarla. Si se desordenan los píxeles, el error debe crecer.
function prueba() {
  const verdad = { x: 0.7, y: -2.0, z: 1.75, rumbo: -12, incl: -6, fov: 64, techo: 2.9 };
  const puntos3d = [[-2.4, 2.4, 2.8], [0.94, 2.4, 2.8], [-0.98, 2.4, 2.3], [0.94, 2.4, 2.3], [-1.21, 1.43, 0.75], [1.11, 1.43, 0.75], [-2.4, 2.4, 1.0], [1.98, 2.4, 2.0]];
  const datos = { ancho: 768, alto: 440, puntos: [], inicio: { x: 0, y: -1.5, z: 1.6, rumbo: 0, incl: 0, fov: 70 } };
  puntos3d.forEach((p, k) => {
    const [u, w] = proyectar(verdad, p, 768, 440);
    datos.puntos.push({ nombre: `p${k}`, en: p, px: [u, w] });
  });
  const a = calibrar(datos);
  const lejos = Math.max(...['x', 'y', 'z', 'rumbo', 'incl', 'fov'].map((n) => Math.abs(a.resultado[n] - verdad[n])));
  console.log(`Prueba: diferencia máxima con la cámara inventada = ${lejos.toExponential(2)}  ${lejos < 1e-3 ? 'BIEN' : 'MAL'}`);
  const mezclado = structuredClone(datos);
  [mezclado.puntos[0].px, mezclado.puntos[5].px] = [mezclado.puntos[5].px, mezclado.puntos[0].px];
  const b = calibrar(mezclado);
  const peor = Math.max(...b.errores.map((e) => e.error));
  console.log(`Control: con dos puntos cambiados, el peor error es ${peor.toFixed(1)} px  ${peor > 10 ? 'BIEN (falla como debe)' : 'MAL (el control no detecta nada)'}`);
}

const principal = resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url);
if (principal && process.argv[2] === '--prueba') prueba();
else if (principal && process.argv[2]) {
  const datos = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  informe(calibrar(datos), datos);
}
