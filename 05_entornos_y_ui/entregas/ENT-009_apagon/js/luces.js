// Luz PROVISIONAL de ambiente, para juzgar materiales y volumen. La luz de verdad,
// por grupos, se diseña en su fase. Intensidades en candelas (Three.js físico).
import * as THREE from '../libs/three.module.js';
import { v, GRADOS } from './unidades.js';

// [nombre, color, intensidad, alcance, posición (motor), sombra]
// Con intensidad 0 no se calculan: rebote, CRT ámbar y laptop costaban 7 ms por cuadro y casi no se notaban
const PUNTOS = [
  // ENT-009 [PROPUESTA]: cada luz sale de algo que se ve. El único relleno es el rebote del buró en pared y techo
  ['lámpara del buró', '#ffb870', 2.6, 6, [-2.1, 0.33, 0.86], true],
  ['rebote del buró', '#ffc896', 5.5, 8, [-0.7, -0.4, 1.45], false],
  ['rebote de la ventana', '#a8cfe8', 0, 4.5, [0, 1.7, 1.6], false],
  ['mural', '#b04aff', 1.2, 3, [-1.8, 0.3, 1.2], false],
  ['CRT verde', '#39ff7a', 0.8, 1.8, [-0.50, 1.36, 0.98], false],
  ['CRT ámbar', '#ffb030', 0, 1.4, [-0.80, 1.55, 1.30], false],
  ['monitor con IPs', '#3ce0ff', 0.7, 1.8, [0.27, 1.70, 0.98], false],
  ['laptop', '#7aa0ff', 0, 1.2, [-0.25, 1.42, 0.92], false],
  ['ciudad por la ventana', '#5a7cff', 1.5, 3.5, [0, 2.15, 1.7], false],
  ['luz bajo la puerta', '#ffb060', 1.2, 1.2, [0, -2.28, 0.04], false],
];

export function ponerLuces(escena, estilo) {
  const grupo = new THREE.Group();
  if (estilo === 'gris') {
    grupo.add(new THREE.HemisphereLight(0xe8ecff, 0x303038, 2.2));
    const sol = new THREE.DirectionalLight(0xffffff, 1.2);
    sol.position.set(1.5, 4, 2.5);
    grupo.add(sol);
  } else {
    grupo.add(new THREE.HemisphereLight('#6a5a9a', '#1a1020', 0.18));
    for (const [, color, intensidad, alcance, p, sombra] of PUNTOS) {
      const l = new THREE.PointLight(color, intensidad, alcance, 2);
      l.position.copy(v(...p));
      if (sombra) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; l.shadow.radius = 4; }
      grupo.add(l);
    }
    // Lámpara articulada: cono cálido sobre el escritorio
    const foco = new THREE.SpotLight('#ffc890', 9, 3, 0.7, 0.6, 2);
    foco.position.copy(v(0.96, 1.72, 1.22));
    foco.target.position.copy(v(0.58, 1.66, 0.75));
    foco.castShadow = true;
    foco.shadow.mapSize.set(1024, 1024);
    foco.shadow.bias = -0.001;
    grupo.add(foco, foco.target);
  }
  escena.add(grupo);
  return grupo;
}

// Luz del rayo; js/rayo.js la enciende con poner(b), b de 0 a 1. Un foco frío afuera de la
// ventana, con sombra, para que la persiana deje sus franjas en el cuarto, y un relleno sin
// sombra junto a la ventana (la luz que rebota en el marco). Siempre están puestas, con
// intensidad 0: prenderlas y apagarlas haría que Three.js rehiciera los sombreadores a medio
// destello. En el motor: una Luz dinámica (foco) con sombra; es solo imagen y no cuenta para
// el sigilo (decisión 29).
//   centro = centro de la ventana; desde = vector (motor) hacia donde está el foco.
export function crearLuzRayo(L, centro, desde, sombra) {
  const grupo = new THREE.Group();
  const largo = Math.hypot(...desde), d = desde.map((k) => k / largo);
  const foco = new THREE.SpotLight(L.color, 0, 0, L.abertura * GRADOS, L.penumbra, 0);
  foco.position.copy(v(...centro.map((k, i) => k + d[i] * L.distancia)));
  foco.target.position.copy(v(...centro.map((k, i) => k - d[i] * 3)));
  if (sombra) {
    foco.castShadow = true;
    foco.shadow.mapSize.set(2048, 2048);  // las tablillas miden 4 mm de grueso
    foco.shadow.camera.near = 2;
    foco.shadow.camera.far = L.distancia + 8;
    foco.shadow.bias = -0.0004;
  }
  const relleno = new THREE.PointLight(L.color, 0, 4, 2);
  relleno.position.copy(v(centro[0], centro[1] - 0.4, centro[2]));
  grupo.add(foco, foco.target, relleno);
  const poner = (b) => { foco.intensity = L.intensidad * b; relleno.intensity = L.relleno * b; };
  return { grupo, poner };
}
