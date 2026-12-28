// La mirilla casera: el pasillo de verdad, visto por el ojo de la puerta, en la pantallita del banquito.
// La cámara va pegada a la hoja: si abres, la imagen gira con ella. Se dibuja pocas veces por segundo.
import * as THREE from '../../libs/three.module.js';

const LADO = 384, MEDIO = 66, VECES = 10;  // ojo de pez de 132 grados
const foto = new THREE.WebGLRenderTarget(LADO, LADO);
// Misma salida que la pantalla: si no, el cuarto entero se compilaría otra vez para esta foto (15 s más de carga)
foto.isXRRenderTarget = true; foto.texture.colorSpace = THREE.SRGBColorSpace; foto.texture.internalFormat = 'RGBA8';
const cam = new THREE.PerspectiveCamera(MEDIO * 2, 1, 0.03, 60); cam.layers.enableAll();
const material = new THREE.ShaderMaterial({
  uniforms: { t: { value: foto.texture } }, side: THREE.DoubleSide,
  vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D t; varying vec2 u;
    void main() {
      vec2 p = (u - 0.5) * 2.0 * vec2(1.0526, 1.0) * 1.03; float r = length(p), a = r * ${(MEDIO * Math.PI / 180).toFixed(4)};
      if (r > 1.0) discard; vec2 q = r > 0.001 ? p / r * tan(a) / ${Math.tan(MEDIO * Math.PI / 180).toFixed(4)} : vec2(0.0);
      vec3 c = texture2D(t, clamp(q * 0.5 + 0.5, 0.0, 1.0)).rgb * vec3(1.12, 1.17, 1.06) + vec3(0.03, 0.045, 0.03);
      c *= 1.0 - 0.55 * smoothstep(0.55, 1.0, r);
      gl_FragColor = vec4(mix(c, vec3(0.002, 0.003, 0.004), smoothstep(0.97, 1.0, r)), 1.0);
    }`,
});
const a = new THREE.Vector3(), b = new THREE.Vector3(), LENTE = new THREE.Vector3(-0.45, 1.55, 0.14), FRENTE = new THREE.Vector3(-0.45, 1.5, 1.14);  // desde la bisagra, hacia afuera
let ultimo = -1;
export const estrenar = (malla) => { malla.material = material; };
// escenas: las que se ven por la mirilla (el pasillo; con la puerta abierta, también el cuarto)
export function mirar(render, reloj, pivote, escenas, malla) {
  const n = Math.floor(reloj * VECES); if (n === ultimo) return; ultimo = n;
  pivote.updateWorldMatrix(true, false); cam.position.copy(a.copy(LENTE).applyMatrix4(pivote.matrixWorld)); cam.lookAt(b.copy(FRENTE).applyMatrix4(pivote.matrixWorld)); cam.updateMatrixWorld(true);
  render.shadowMap.needsUpdate = false; malla.visible = false;
  render.setRenderTarget(foto); render.clear(); for (const e of escenas) render.render(e, cam); render.setRenderTarget(null); malla.visible = true;
}
