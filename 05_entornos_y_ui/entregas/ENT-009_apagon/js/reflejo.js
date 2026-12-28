// Vidrio de los monitores: refleja el cuarto de verdad. Se fotografía una vez desde el escritorio (con luz y a oscuras)
// y se corrige con la caja del cuarto, para que el reflejo se mueva como debe al caminar. Solo suma luz: no tapa la pantalla.
// En el motor: una sonda de reflejo fija por cuarto, con corrección de caja.
import * as THREE from '../libs/three.module.js';
import { v } from './unidades.js';
import { CUARTO } from '../escena/datos.js';

const DESDE = v(-0.05, 1.0, 1.25), m = CUARTO.mitad;
const u = { dia: { value: null }, noche: { value: null }, k: { value: 1 }, g: { value: 0.42 }, inv: { value: new THREE.Matrix4() }, desde: { value: DESDE } };
export const VIDRIO = new THREE.ShaderMaterial({
  uniforms: u, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: 'uniform mat4 inv; varying vec3 p, n, o; void main() { mat4 a = inv * modelMatrix; p = (a * vec4(position, 1.0)).xyz; n = mat3(a) * normal; o = (inv * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform samplerCube dia, noche; uniform float k, g; uniform vec3 desde; varying vec3 p, n, o;
    void main() {
      vec3 V = normalize(p - o), N = normalize(n); if (dot(N, V) > 0.0) N = -N;
      vec3 r = reflect(V, N), q = (mix(vec3(${(-m).toFixed(1)}, 0.0, ${(-m).toFixed(1)}), vec3(${m.toFixed(1)}, ${CUARTO.techo.toFixed(1)}, ${m.toFixed(1)}), step(0.0, r)) - p) / r;
      vec3 d = p + r * min(q.x, min(q.y, q.z)) - desde;
      vec3 c = pow(mix(textureCube(noche, d).rgb, textureCube(dia, d).rgb, k), vec3(2.2));
      float f = g + 2.0 * pow(1.0 - max(dot(-V, N), 0.0), 4.0);
      gl_FragColor = vec4(c * f, 1.0);
      #include <colorspace_fragment>
    }`,
});
export const ponerReflejo = (k) => { u.k.value = k; };
export const ubicarReflejo = (interior) => { u.inv.value.copy(interior.matrixWorld).invert(); };
export function fotografiar(render, escena, cual) {
  const t = new THREE.WebGLCubeRenderTarget(256);
  // Misma salida que la pantalla, para no compilar todo otra vez (igual que la mirilla)
  t.isXRRenderTarget = true; t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8';
  const c = new THREE.CubeCamera(0.08, 30, t); c.layers.enableAll(); c.children.forEach((h) => h.layers.enableAll()); c.position.copy(DESDE);
  VIDRIO.visible = false; const a = render.autoClear; render.autoClear = true; c.update(render, escena); render.autoClear = a; VIDRIO.visible = true;
  u[cual].value = t.texture;
}
