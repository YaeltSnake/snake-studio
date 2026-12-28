// Con la cámara ya fija, dice dónde está en el cuarto lo que se ve en un píxel.
// Lanza un rayo desde la cámara por ese píxel y lo corta con un plano conocido:
// el piso (z = 0), la tapa de un mueble (z = alto) o una pared (y = 2.4, x = -2.4...).
//   node herramientas/ubicar.mjs calibracion/entrada-ubicar.json
import { readFileSync } from 'node:fs';
import { proyectar } from './calibrar.mjs';

const G = Math.PI / 180;

export function rayo(cam, px, W, H) {
  const r = cam.rumbo * G, i = cam.incl * G;
  const d = [Math.sin(r) * Math.cos(i), Math.cos(r) * Math.cos(i), Math.sin(i)];
  const n = Math.hypot(d[1], d[0]);
  const der = [d[1] / n, -d[0] / n, 0];
  const arr = [der[1] * d[2] - der[2] * d[1], der[2] * d[0] - der[0] * d[2], der[0] * d[1] - der[1] * d[0]];
  const f = (H / 2) / Math.tan((cam.fov * G) / 2);
  const a = (px[0] - W / 2) / f, b = (H / 2 - px[1]) / f;
  return [0, 1, 2].map((k) => d[k] + a * der[k] + b * arr[k]);
}

export function cortar(cam, px, plano, W, H) {
  const o = [cam.x, cam.y, cam.z];
  const dir = rayo(cam, px, W, H);
  const [eje, valor] = Object.entries(plano)[0];
  const k = { x: 0, y: 1, z: 2 }[eje];
  const t = (valor - o[k]) / dir[k];
  if (!(t > 0)) return null;
  return o.map((c, j) => c + t * dir[j]);
}

if (process.argv[2]) {
  const datos = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  const { camara: cam, ancho: W, alto: H } = datos;
  for (const p of datos.puntos) {
    const q = cortar(cam, p.px, p.plano, W, H);
    if (!q) { console.log(`${p.nombre.padEnd(32)} no corta el plano`); continue; }
    // Control: el punto encontrado debe proyectarse otra vez en el mismo píxel.
    const [u, w] = proyectar(cam, q, W, H);
    const err = Math.hypot(u - p.px[0], w - p.px[1]);
    console.log(`${p.nombre.padEnd(32)} x ${q[0].toFixed(2).padStart(6)}  y ${q[1].toFixed(2).padStart(6)}  z ${q[2].toFixed(2).padStart(5)}   (vuelta ${err.toExponential(1)} px)`);
  }
}
