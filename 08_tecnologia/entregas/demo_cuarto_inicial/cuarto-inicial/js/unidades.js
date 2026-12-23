// Paso de coordenadas del motor (x este, y norte, z arriba) a las de Three.js
// (x este, y arriba, z sur), y los colores de cada clase de pieza.
import * as THREE from '../libs/three.module.js';

export function v(x, y, z) {
  return new THREE.Vector3(x, z, -y);
}

export const GRADOS = Math.PI / 180;

// Colores del modo de líneas: uno por clase de pieza del motor.
export const COLOR_CLASE = {
  muro: '#7b6cff',
  piso_techo: '#4a5fa8',
  solido: '#ff9a3c',
  piezas: '#6cff8a',
  malla: '#c08cff',
  plano_pared: '#ff3ccf',
  plano_piso: '#3cf0ff',
  sprite: '#ffe03c',
  ventana: '#ffffff',
};

export const NOMBRE_CLASE = {
  muro: 'muros del sector',
  piso_techo: 'piso y techo',
  solido: 'sólido (caja que choca)',
  piezas: 'piezas que giran',
  malla: 'malla o voxel',
  plano_pared: 'plano de pared',
  plano_piso: 'plano de piso',
  sprite: 'sprite a la cámara',
  ventana: 'hueco de ventana',
};
