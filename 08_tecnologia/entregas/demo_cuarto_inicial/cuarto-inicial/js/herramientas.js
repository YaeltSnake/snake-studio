// Calco, modo de líneas y mini-planta.
import * as THREE from '../libs/three.module.js';
import { COLOR_CLASE, NOMBRE_CLASE, GRADOS } from './unidades.js';
import { CUARTO, VENTANA, COSAS } from '../escena/datos.js';
import { direccion } from './camaras.js';

// --- Calco: la referencia encima de la escena, medio transparente
const imagenes = new Map();
export function cargarImagen(ruta) {
  if (!imagenes.has(ruta)) {
    imagenes.set(ruta, new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => mal(new Error(`No se pudo cargar ${ruta}`));
      img.src = ruta;
    }));
  }
  return imagenes.get(ruta);
}

export function aspectoRef(img, def) {
  return def.recorte ? def.recorte[2] / def.recorte[3] : img.naturalWidth / img.naturalHeight;
}

export function dibujarCalco(lienzo, img, def) {
  const ctx = lienzo.getContext('2d');
  ctx.clearRect(0, 0, lienzo.width, lienzo.height);
  if (def.recorte) {
    const [sx, sy, sw, sh] = def.recorte;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, lienzo.width, lienzo.height);
  } else {
    ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height);
  }
}

// --- Modo de líneas: relleno oscuro y orillas del color de su clase
export class Lineas {
  constructor(escena) {
    this.activo = false;
    this.pares = [];
    escena.traverse((o) => {
      if (!o.isMesh || !o.userData.clase) return;
      const color = new THREE.Color(COLOR_CLASE[o.userData.clase]);
      const orillas = new THREE.LineSegments(
        new THREE.EdgesGeometry(o.geometry, 20),
        new THREE.LineBasicMaterial({ color: 0x202028 }),
      );
      orillas.layers.mask = o.layers.mask;
      o.add(orillas);
      const oscuro = new THREE.MeshBasicMaterial({
        color: color.clone().multiplyScalar(0.18), side: o.material.side,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      });
      this.pares.push({ malla: o, orillas, normal: o.material, oscuro, color });
    });
    this.sprites = [];
    escena.traverse((o) => {
      if (o.isSprite) this.sprites.push({ s: o, normal: o.material.color.clone() });
    });
  }

  poner(activo) {
    this.activo = activo;
    for (const p of this.pares) {
      p.malla.material = activo ? p.oscuro : p.normal;
      p.orillas.material.color.set(activo ? p.color : 0x202028);
    }
    for (const { s, normal } of this.sprites) s.material.color.copy(activo ? new THREE.Color(COLOR_CLASE.sprite) : normal);
  }

  leyenda() {
    const cuenta = {};
    for (const c of COSAS) cuenta[c.clase] = (cuenta[c.clase] ?? 0) + 1;
    cuenta.muro = 8;
    const filas = Object.keys(NOMBRE_CLASE)
      .filter((k) => cuenta[k] || k === 'piso_techo')
      .map((k) => `<span style="color:${COLOR_CLASE[k]}">■</span> ${NOMBRE_CLASE[k]}${cuenta[k] ? ': ' + cuenta[k] : ''}`);
    return filas.join('\n');
  }
}

// --- Mini-planta, desde los mismos datos
export function dibujarPlanta(lienzo, vista) {
  const ctx = lienzo.getContext('2d');
  const W = lienzo.width, borde = 12, m = CUARTO.mitad;
  const k = (W - 2 * borde) / (2 * m);
  const px = (x) => borde + (x + m) * k;
  const py = (y) => borde + (m - y) * k;
  ctx.fillStyle = '#05050c';
  ctx.fillRect(0, 0, W, W);
  ctx.font = '11px Consolas, monospace';
  ctx.fillStyle = '#cfd3ff';
  ctx.fillText('planta · celda = 2.4 m', 4, 10);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = COLOR_CLASE.muro;
  ctx.strokeRect(px(-m), py(m), 2 * m * k, 2 * m * k);
  ctx.beginPath();
  ctx.moveTo(px(0), py(m)); ctx.lineTo(px(0), py(-m));
  ctx.moveTo(px(-m), py(0)); ctx.lineTo(px(m), py(0));
  ctx.stroke();
  ctx.strokeStyle = COLOR_CLASE.ventana;
  ctx.beginPath(); ctx.moveTo(px(VENTANA.u0), py(m) + 2); ctx.lineTo(px(VENTANA.u1), py(m) + 2); ctx.stroke();

  for (const c of COSAS) {
    if (c.techo) continue;
    ctx.strokeStyle = COLOR_CLASE[c.clase];
    ctx.lineWidth = 1;
    if (c.clase === 'plano_pared') {
      const L = { norte: [[c.u0, m], [c.u1, m]], sur: [[c.u0, -m], [c.u1, -m]], oeste: [[-m, c.u0], [-m, c.u1]], este: [[m, c.u0], [m, c.u1]] }[c.pared];
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px(L[0][0]), py(L[0][1])); ctx.lineTo(px(L[1][0]), py(L[1][1])); ctx.stroke();
      continue;
    }
    if (c.clase === 'sprite') {
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px(c.x - c.ancho / 2), py(c.y)); ctx.lineTo(px(c.x + c.ancho / 2), py(c.y)); ctx.stroke();
      continue;
    }
    const g = (c.giro ?? 0) * GRADOS, co = Math.cos(g), si = Math.sin(g);
    const a = c.ancho / 2, b = c.largo / 2;
    ctx.beginPath();
    [[-a, -b], [a, -b], [a, b], [-a, b]].forEach(([u, w], i) => {
      const X = c.x + u * co - w * si, Y = c.y + u * si + w * co;
      i ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y));
    });
    ctx.closePath(); ctx.stroke();
  }

  if (!vista.def.orto) {
    const [x, y] = vista.pos;
    const [dx, dy] = direccion(vista.rumbo, 0);
    ctx.fillStyle = '#eef';
    ctx.beginPath();
    ctx.moveTo(px(x + dx * 0.25), py(y + dy * 0.25));
    ctx.lineTo(px(x - dy * 0.1), py(y + dx * 0.1));
    ctx.lineTo(px(x + dy * 0.1), py(y - dx * 0.1));
    ctx.closePath(); ctx.fill();
  }
}
