// Rayo: destello en el cielo, la silueta del rayo y la luz fría que entra por la persiana.
// Cae con la tecla Espacio (usuario, 2026-12-17: con tecla, para probarlo). Todo es función
// del tiempo t y del instante en que cayó, y la forma sale de una semilla por cada rayo: el
// mismo par (t, instante) da el mismo cuadro, así las capturas salen iguales.
// Tiempos y medidas en RAYO (datos.js); la luz se arma en luces.js.
//
// En el motor (propuesta): la silueta y el resplandor serían carteles que brillan, el cielo
// cambia el color de su toma, y la luz es una Luz dinámica con sombra. Todo es cosmético.
import * as THREE from '../libs/three.module.js';
import { CUARTO, VENTANA, RAYO } from '../escena/datos.js';
import { v } from './unidades.js';
import { crearLuzRayo } from './luces.js';

function azar(semilla) {
  let s = 0;
  for (const ch of String(semilla)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Cuánto se aclara cada cosa de la ventana en pleno destello (1 = el doble). Constantes de
// dibujo: el cielo es lo que más; los edificios casi nada, para que queden como siluetas.
const ACLARA = {
  ciudad_cielo: 1.8, ciudad_lejanos: 0.15, ciudad_medios: 0.2, ciudad_cercanos: 0.3, ciudad_tras: 0.25, ciudad_piezas: 0.3, ciudad_cables: 0.1,
  lluvia_lejos: 2.5, lluvia_cerca: 2.5, vidrio: 1.2,
};

// Un destello: sube en línea recta y se apaga solo.
const pulso = (d, sube, apaga) => (d < 0 ? 0 : d < sube ? d / sube : Math.exp(-(d - sube) / apaga));

// Brillo del rayo, de 0 a 1, a x segundos de que cayó.
export function brillo(x) {
  let b = 0;
  for (const [desde, fuerza] of RAYO.destellos) b = Math.max(b, fuerza * pulso(x - desde, RAYO.sube, RAYO.apaga));
  return b;
}
// El cielo: el rayo, más la nube que se queda encendida un poco más.
const brilloCielo = (x) => Math.max(brillo(x), RAYO.cielo.fuerza * pulso(x, RAYO.sube, RAYO.cielo.apaga));

// ---------------------------------------------------------------- la silueta
// Un camino quebrado: se parte cada tramo a la mitad y se corre la mitad un poco al azar,
// cada vez menos.
function quebrar(a, b, desvio, r, veces = 7) {
  let puntos = [a, b];
  for (let k = 0; k < veces; k++, desvio *= 0.55) {
    const nuevos = [puntos[0]];
    for (let i = 1; i < puntos.length; i++) {
      const [p, q] = [puntos[i - 1], puntos[i]];
      nuevos.push([(p[0] + q[0]) / 2 + (r() - 0.5) * desvio, (p[1] + q[1]) / 2 + (r() - 0.5) * desvio * 0.3], q);
    }
    puntos = nuevos;
  }
  return puntos;
}

// Se deja un margen transparente: fuera del dibujo la textura repite su orilla (ver PLANO).
const MARGEN = 24;
function dibujarRayo(c, semilla) {
  const g = c.getContext('2d'), r = azar(semilla);
  g.clearRect(0, 0, c.width, c.height);
  g.save();
  g.translate(MARGEN, MARGEN);
  const W = c.width - 2 * MARGEN, H = c.height - 2 * MARGEN;
  g.beginPath(); g.rect(0, 0, W, H); g.clip();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = g.lineJoin = 'round';
  // Cada trazo: resplandor ancho y tenue, luego medio, luego el centro casi blanco
  const trazo = (puntos, k) => {
    for (const [ancho, color] of [[16, 'rgba(120,110,255,0.07)'], [6, 'rgba(170,160,255,0.22)'], [2.2, 'rgba(244,240,255,1)']]) {
      g.strokeStyle = color.replace(/[\d.]+\)$/, (a) => `${Number(a.slice(0, -1)) * k})`);
      g.lineWidth = ancho * Math.sqrt(k);
      g.beginPath(); g.moveTo(...puntos[0]); for (const p of puntos) g.lineTo(...p); g.stroke();
    }
  };
  const tronco = quebrar([W * (0.4 + r() * 0.2), 0], [W * (0.25 + r() * 0.5), H], W * 0.35, r);
  trazo(tronco, 1);
  // Ramas: salen del tronco hacia abajo y a un lado; algunas tienen ramitas
  const ramas = 4 + Math.floor(r() * 4);
  for (let i = 0; i < ramas; i++) {
    const desde = tronco[Math.floor((0.05 + r() * 0.6) * tronco.length)];
    const lado = r() < 0.5 ? -1 : 1, largo = H * (0.12 + r() * 0.25);
    const hasta = [desde[0] + lado * largo * (0.3 + r() * 0.5), desde[1] + largo];
    const rama = quebrar(desde, hasta, largo * 0.35, r, 5);
    trazo(rama, 0.45);
    if (r() < 0.5) {
      const d2 = rama[Math.floor(rama.length * (0.3 + r() * 0.4))], l2 = largo * 0.4;
      trazo(quebrar(d2, [d2[0] + lado * l2 * 0.6, d2[1] + l2], l2 * 0.35, r, 4), 0.25);
    }
  }
  g.restore();
}

// El plano del rayo es mucho más grande que el dibujo, para que sus orillas nunca se vean por
// la ventana: en las capturas, la orilla de este plano transparente dejaba una línea oscura de
// un píxel aunque su opacidad fuera 0 (la causa exacta no se encontró: sospecha de Three.js).
// Metros: cubre lo que se ve a 400 m desde cualquier punto del cuarto.
const PLANO = { ancho: 1400, z0: -300, z1: 360 };
// Lo mismo con el resplandor de las nubes: el dibujo mide 700 × 520 m (con su margen) y el
// plano, 2000 × 1000, para cubrir lo que se ve a 590 m.
const MANCHA = { ancho: 700, alto: 520, plano: [2000, 1000] };

// Mancha redonda que se desvanece: la nube iluminada por dentro. Deja un margen transparente
// (radio 112 de 128): fuera del dibujo la textura repite su orilla (ver MANCHA).
function resplandor() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 112);
  gr.addColorStop(0, 'rgba(200,190,255,0.9)'); gr.addColorStop(0.4, 'rgba(150,130,230,0.35)'); gr.addColorStop(1, 'rgba(100,80,180,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return c;
}

// capas: los planos de la ventana (ciudad, lluvia y vidrio) que se aclaran con el destello.
// sombra: false para ver cómo se vería con la calidad baja (sin las franjas de la persiana).
export function crearRayo({ capas = [], sombra = true } = {}) {
  const grupo = new THREE.Group(), m = CUARTO.mitad, S = RAYO.silueta;
  const centro = [(VENTANA.u0 + VENTANA.u1) / 2, m, (VENTANA.z0 + VENTANA.z1) / 2];

  // Silueta, entre el cielo y los edificios lejanos: los edificios la tapan por abajo
  const lienzo = document.createElement('canvas');
  lienzo.width = 512; lienzo.height = 1024;
  const texRayo = new THREE.CanvasTexture(lienzo);
  texRayo.colorSpace = THREE.SRGBColorSpace;
  // El dibujo (sin su margen) ocupa S.ancho × (S.z1 - S.z0) metros en medio del plano
  const mx = MARGEN / lienzo.width, mz = MARGEN / lienzo.height;
  const anchoTex = S.ancho / (1 - 2 * mx), altoTex = (S.z1 - S.z0) / (1 - 2 * mz);
  texRayo.repeat.set(PLANO.ancho / anchoTex, (PLANO.z1 - PLANO.z0) / altoTex);
  texRayo.offset.set(0.5 - texRayo.repeat.x / 2, (PLANO.z0 - (S.z0 - mz * altoTex)) / altoTex);
  const silueta = new THREE.Mesh(new THREE.PlaneGeometry(PLANO.ancho, PLANO.z1 - PLANO.z0),
    new THREE.MeshBasicMaterial({ map: texRayo, transparent: true, opacity: 0, depthWrite: false }));
  silueta.renderOrder = -S.d;
  silueta.userData = { clase: 'ventana', nombre: 'rayo' };

  // Resplandor en las nubes, justo delante del cielo y detrás del rayo, visto desde el cuarto
  const cielo = 600 - 10, k = cielo / S.d;
  const texNube = new THREE.CanvasTexture(resplandor());
  texNube.repeat.set(MANCHA.plano[0] / MANCHA.ancho, MANCHA.plano[1] / MANCHA.alto);
  texNube.offset.set(0.5 - texNube.repeat.x / 2, 0.5 - texNube.repeat.y / 2);
  const mancha = new THREE.Mesh(new THREE.PlaneGeometry(...MANCHA.plano),
    new THREE.MeshBasicMaterial({ map: texNube, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  mancha.renderOrder = -cielo;
  mancha.userData = { clase: 'ventana', nombre: 'rayo_nube' };
  grupo.add(mancha, silueta);

  const luz = crearLuzRayo(RAYO.luz, centro, RAYO.luz.desde, sombra);
  grupo.add(luz.grupo);

  // Lo que se aclara, con su color de antes
  const aclarar = capas.filter((p) => ACLARA[p.userData.nombre] !== undefined)
    .map((p) => ({ p, base: p.material.color.clone(), k: ACLARA[p.userData.nombre] }));

  let instante = null, cual = -1;
  // Cae un rayo en el segundo t0. Cada rayo tiene su número y su semilla.
  const disparar = (t0) => {
    instante = t0; cual++;
    dibujarRayo(lienzo, `rayo-${cual}`);
    texRayo.needsUpdate = true;
    const r = azar(`rayo-lugar-${cual}`);
    const x = cual === 0 ? S.x : S.azar[0] + r() * (S.azar[1] - S.azar[0]);
    silueta.position.copy(v(x, m + S.d, (PLANO.z0 + PLANO.z1) / 2));
    mancha.position.copy(v(x * k, m + cielo, S.z1 * k * 0.8));
  };

  const animar = (t) => {
    const x = instante === null ? -1 : t - instante;
    const b = brillo(x), bc = brilloCielo(x);
    // Sin brillo no se dibujan: así, antes del rayo, el cuadro es el mismo que sin él
    silueta.material.opacity = b; silueta.visible = b > 0;
    mancha.material.opacity = bc; mancha.visible = bc > 0;
    for (const { p, base, k: a } of aclarar) p.material.color.copy(base).multiplyScalar(1 + a * (p.userData.nombre === 'ciudad_cielo' ? bc : b));
    luz.poner(b);
  };
  return { grupo, animar, disparar };
}
