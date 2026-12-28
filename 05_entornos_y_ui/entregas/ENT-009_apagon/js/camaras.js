// Las vistas fijas y la cámara libre para ajustarlas.
// pos en coordenadas del motor. rumbo: 0 = norte, 90 = este. inclinacion: + = arriba.
// fov: campo de visión VERTICAL, en grados. ref: la imagen contra la que se calca.
import * as THREE from '../libs/three.module.js';
import { v, GRADOS } from './unidades.js';
import { CUARTO } from '../escena/datos.js';

export const CAMARAS = {
  entrada: { pos: [-0.355, -2.107, 1.6], rumbo: -10.665, inclinacion: -5.009, fov: 60.084, ref: 'referencias/03-entrada-final.jpg' },
  escritorio: { pos: [-0.291, 0.88, 1.155], rumbo: 6.188, inclinacion: -5.907, fov: 65.24, ref: 'referencias/04-escritorio-final.jpg' },
  lineas: { pos: [0, -2.1, 1.6], rumbo: 0, inclinacion: -5, fov: 75, ref: 'referencias/05-lineas-y-planta.jpg' },
  // Pruebas de paralaje: de pie frente a la ventana, a cada lado (sin referencia)
  ventana_izq: { pos: [-1.0, 1.1, 1.6], rumbo: 37, inclinacion: 3, fov: 60 },
  ventana_der: { pos: [0.9, 1.1, 1.6], rumbo: -35, inclinacion: 3, fov: 60 },
  // Vista desde arriba. El recorte es el cuadro del cuarto dentro de la mini-planta de 05.
  planta: { orto: true, ref: 'referencias/05-lineas-y-planta.jpg', recorte: [1037, 540.75, 220, 219.75] },
  // De pie junto a la ventana, para ver las gotas del vidrio y la lluvia (sin referencia)
  lluvia: { pos: [0.1, 1.7, 1.62], rumbo: 0, inclinacion: 4, fov: 50 },
};

export function direccion(rumbo, inclinacion) {
  const r = rumbo * GRADOS, p = inclinacion * GRADOS;
  return [Math.sin(r) * Math.cos(p), Math.cos(r) * Math.cos(p), Math.sin(p)];
}

export class Vista {
  constructor() {
    this.persp = new THREE.PerspectiveCamera(60, 1, 0.02, 1000);
    this.orto = new THREE.OrthographicCamera(-CUARTO.mitad, CUARTO.mitad, CUARTO.mitad, -CUARTO.mitad, 0.1, 20);
    this.orto.position.set(0, 10, 0);
    this.orto.up.set(0, 0, -1);  // el norte arriba
    this.orto.lookAt(0, 0, 0);
    this.elegir('entrada');
  }

  elegir(nombre) {
    const c = CAMARAS[nombre];
    this.nombre = nombre;
    this.def = c;
    if (!c.orto) {
      this.pos = [...c.pos];
      this.rumbo = c.rumbo;
      this.inclinacion = c.inclinacion;
      this.fov = c.fov;
    }
  }

  get camara() { return this.def.orto ? this.orto : this.persp; }

  aplicar(aspecto) {
    if (this.def.orto) return;
    const cam = this.persp;
    cam.fov = this.fov;
    cam.aspect = aspecto;
    cam.updateProjectionMatrix();
    const [x, y, z] = this.pos;
    const [dx, dy, dz] = direccion(this.rumbo, this.inclinacion);
    cam.position.copy(v(x, y, z));
    cam.lookAt(v(x + dx, y + dy, z + dz));
  }

  // Cámara libre: mover y girar para ajustar el calco.
  mover(teclas, dt) {
    if (this.def.orto) return;
    const vel = teclas.has('Shift') ? 0.3 : 1.2;
    const r = this.rumbo * GRADOS;
    const fx = Math.sin(r), fy = Math.cos(r);
    let ax = 0, ay = 0, az = 0;
    if (teclas.has('w')) { ax += fx; ay += fy; }
    if (teclas.has('s')) { ax -= fx; ay -= fy; }
    if (teclas.has('d')) { ax += fy; ay -= fx; }
    if (teclas.has('a')) { ax -= fy; ay += fx; }
    if (teclas.has('e')) az += 1;
    if (teclas.has('q')) az -= 1;
    this.pos[0] += ax * vel * dt;
    this.pos[1] += ay * vel * dt;
    this.pos[2] += az * vel * dt;
    const giro = teclas.has('Shift') ? 10 : 40;
    if (teclas.has('ArrowLeft')) this.rumbo -= giro * dt;
    if (teclas.has('ArrowRight')) this.rumbo += giro * dt;
    if (teclas.has('ArrowUp')) this.inclinacion += giro * dt;
    if (teclas.has('ArrowDown')) this.inclinacion -= giro * dt;
    if (teclas.has('+')) this.fov = Math.max(10, this.fov - 10 * dt);
    if (teclas.has('-')) this.fov = Math.min(120, this.fov + 10 * dt);
  }

  texto() {
    if (this.def.orto) return `${this.nombre}: vista desde arriba`;
    const f = (n) => n.toFixed(3);
    return `${this.nombre}: pos [${this.pos.map(f).join(', ')}]  rumbo ${this.rumbo.toFixed(2)}  incl ${this.inclinacion.toFixed(2)}  fov ${this.fov.toFixed(2)}`;
  }

  comoDatos() {
    if (this.def.orto) return '';
    const r = (n) => Math.round(n * 1000) / 1000;
    return `${this.nombre}: { pos: [${this.pos.map(r).join(', ')}], rumbo: ${r(this.rumbo)}, inclinacion: ${r(this.inclinacion)}, fov: ${r(this.fov)}, ref: '${this.def.ref}' },`;
  }
}
