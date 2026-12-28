// Lluvia: hilos que caen afuera, en capas planas a distintas distancias (como la ciudad),
// y un vidrio en la ventana con gotas quietas y gotas que escurren.
// Todo sale de una semilla y del tiempo t (segundos): el mismo t da el mismo cuadro, así
// las capturas salen iguales. Medidas en LLUVIA (datos.js).
import * as THREE from '../libs/three.module.js';
import { CUARTO, VENTANA, LLUVIA } from '../escena/datos.js';
import { v, GRADOS } from './unidades.js';

function azar(semilla) {
  let s = 0;
  for (const ch of String(semilla)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const entre = (r, [a, b]) => a + r() * (b - a);

// ---------------------------------------------------------------- hilos de afuera
// Un cuadro de textura que se repite sin costura: cada hilo se dibuja también corrido un
// cuadro a cada lado, para que lo que sale por una orilla entre por la de enfrente.
function cuadroDeHilos(capa, viento) {
  const N = 512, c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d'), r = azar(`lluvia-${capa.nombre}`), pxm = N / capa.cuadro;
  const inclina = Math.tan(viento * GRADOS);
  g.lineCap = 'round';
  for (let i = 0; i < capa.hilos; i++) {
    const x = r() * N, y = r() * N, largo = entre(r, capa.largo) * pxm, a = capa.alfa * (0.5 + r() * 0.5);
    const dx = largo * inclina;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
      const gr = g.createLinearGradient(x + ox, y + oy, x + ox + dx, y + oy + largo);
      gr.addColorStop(0, 'rgba(200,190,255,0)');
      gr.addColorStop(1, `rgba(215,205,255,${a})`);  // la cabeza, abajo, más clara
      g.strokeStyle = gr; g.lineWidth = capa.grosor;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + dx, y + oy + largo); g.stroke();
    }
  }
  return c;
}

function capaDeHilos(capa, viento) {
  const m = CUARTO.mitad;
  // Tamaño que cubre lo que se ve por la ventana desde cualquier punto del cuarto
  const ancho = (VENTANA.u1 - VENTANA.u0) + capa.d * 6, z0 = VENTANA.z0 - capa.d * 3, z1 = VENTANA.z1 + capa.d * 3;
  const tex = new THREE.CanvasTexture(cuadroDeHilos(capa, viento));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(ancho / capa.cuadro, (z1 - z0) / capa.cuadro);
  tex.colorSpace = THREE.SRGBColorSpace;
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(ancho, z1 - z0),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  plano.position.copy(v((VENTANA.u0 + VENTANA.u1) / 2, m + capa.d, (z0 + z1) / 2));
  plano.renderOrder = -capa.d;  // como la ciudad: lo lejano se pinta primero
  plano.userData = { clase: 'ventana', nombre: `lluvia_${capa.nombre}` };
  const inclina = Math.tan(viento * GRADOS);
  // Caer: el contenido baja (offset.y sube) y el viento lo corre a la derecha (offset.x baja)
  const animar = (t) => {
    const paso = (t * capa.velocidad) / capa.cuadro;
    tex.offset.set(-(paso * inclina) % 1, paso % 1);
  };
  return { plano, animar };
}

// ---------------------------------------------------------------- vidrio con gotas
function vidrio() {
  const V = LLUVIA.vidrio, m = CUARTO.mitad;
  const ancho = VENTANA.u1 - VENTANA.u0, alto = VENTANA.z1 - VENTANA.z0;
  const W = V.px, H = Math.round((W * alto) / ancho), pxm = W / ancho;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');

  // Gota vista de frente, de noche: la orilla oscura, el centro deja pasar la luz de la
  // ciudad y abajo un punto brillante (la gota es una lente: lo de arriba se ve abajo).
  const gota = (g, x, y, rad, alfa = 1) => {
    const gr = g.createRadialGradient(x, y - rad * 0.2, rad * 0.1, x, y, rad);
    gr.addColorStop(0, `rgba(230,215,255,${0.10 * alfa})`);
    gr.addColorStop(0.7, `rgba(120,100,170,${0.18 * alfa})`);
    gr.addColorStop(1, `rgba(8,5,18,${0.55 * alfa})`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rad * 0.9, rad, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(255,240,255,${0.75 * alfa})`;
    g.beginPath(); g.arc(x + rad * 0.15, y + rad * 0.45, Math.max(0.6, rad * 0.22), 0, Math.PI * 2); g.fill();
  };

  // Lo que no se mueve se pinta una vez: el tinte del vidrio y las gotas quietas
  const fondo = document.createElement('canvas');
  fondo.width = W; fondo.height = H;
  {
    const f = fondo.getContext('2d'), r = azar('vidrio-quietas');
    f.fillStyle = `rgba(20,16,36,${V.tinte})`; f.fillRect(0, 0, W, H);
    for (let i = 0; i < V.quietas; i++) {
      const rad = entre(r, V.radio) * pxm * (r() < 0.85 ? 0.6 : 1);
      gota(f, r() * W, r() * H, rad, 0.8);
    }
  }

  // Las que escurren: bajan a tirones (se detienen y siguen) y dejan un rastro mojado
  const r = azar('vidrio-escurren');
  const corredoras = Array.from({ length: V.escurren }, () => ({
    x: r() * W, rad: entre(r, V.radio) * pxm * 1.3, fase: r() * 10,
    ritmo: 0.25 + r() * 0.5, tramo: (0.04 + r() * 0.08) * pxm, ladeo: (r() - 0.5) * 0.06,
    rastro: entre(r, V.rastro) * pxm,
  }));
  const ruido = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vuelta = H * 1.4;  // al salir por abajo vuelven a empezar arriba (un poco después)

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  plano.position.copy(v((VENTANA.u0 + VENTANA.u1) / 2, m + V.separacion, (VENTANA.z0 + VENTANA.z1) / 2));
  plano.userData = { clase: 'ventana', nombre: 'vidrio' };

  const animar = (t) => {
    g.clearRect(0, 0, W, H);
    g.drawImage(fondo, 0, 0);
    for (const d of corredoras) {
      const u = t * d.ritmo + d.fase, k = Math.floor(u), f = u - k;
      const recorrido = (k + f * f * f) * d.tramo;  // tirones: arranca lento y acelera
      const vez = Math.floor(recorrido / vuelta), baja = recorrido % vuelta;  // cada vuelta, otro carril
      const y = baja - H * 0.2, x = (d.x + vez * W * 0.37) % W + baja * d.ladeo;
      const y0 = Math.max(0, y - Math.min(baja, d.rastro));
      if (y > 0) {  // rastro corto que se desvanece hacia arriba, con gotitas sueltas
        const gr = g.createLinearGradient(0, y0, 0, y);
        gr.addColorStop(0, 'rgba(170,150,220,0)'); gr.addColorStop(1, 'rgba(170,150,220,0.12)');
        g.strokeStyle = gr; g.lineWidth = d.rad * 0.6;
        g.beginPath(); g.moveTo(x - (y - y0) * d.ladeo, y0); g.lineTo(x, y); g.stroke();
        let n = 0;
        for (let yy = y - d.rad * 3; yy > y0; n++) {
          const h = ruido(d.x + vez, n);
          if (h < 0.55) gota(g, x - (y - yy) * d.ladeo + (h - 0.3) * d.rad, yy, d.rad * (0.2 + h * 0.35), 0.4 + 0.5 * (yy - y0) / (y - y0));
          yy -= d.rad * (1.5 + h * 4);
        }
      }
      gota(g, x, y, d.rad);
    }
    tex.needsUpdate = true;
  };
  return { plano, animar };
}

export function crearLluvia() {
  const grupo = new THREE.Group(), animaciones = [];
  for (const capa of LLUVIA.capas) {
    const { plano, animar } = capaDeHilos(capa, LLUVIA.viento);
    grupo.add(plano); animaciones.push(animar);
  }
  const vi = vidrio();
  grupo.add(vi.plano); animaciones.push(vi.animar);
  return { grupo, animar: (t) => animaciones.forEach((a) => a(t)) };
}
