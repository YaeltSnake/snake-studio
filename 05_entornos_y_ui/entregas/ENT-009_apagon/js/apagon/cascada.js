// El chorro: 0 y 1 que salen de la pantalla de la laptop, corren por el escritorio, caen por la orilla y se riegan en el piso.
// Son placas chicas con las mismas letras del cuarto binario. El frente que transforma las superficies está en etapas.js (llega).
import * as THREE from '../../libs/three.module.js';
import { INTRO_CASCADA } from './etapas.js';

const CUANTAS = 1500, CARRILES = 30, PASO = 1.45;  // PASO: qué tan rápido corre el chorro contra el reloj de la cascada
const VS = `precision highp float; in vec4 dato; uniform float T, suave; uniform vec3 O, X, Y, S, der, arr; out vec2 u; flat out float bit, brillo;
  float h1(float x) { return fract(sin(x * 91.7 + 3.1) * 43758.5453); }
  void main() {
    float per = 2.5 + dato.z * .9, tau = mod(T - dato.y * per + 40. * per, per), nace = T - tau; float t1 = .30, t2 = .88, t3 = 1.30, fin = per;
    float a = dato.x - .5; vec3 p, ex = der, ey = arr; float lado = .013, k; vec3 orilla = vec3(-.27 + a * .82, 1.405, .765);
    if (tau < t1) { k = tau / t1; p = O + X * dato.x + Y * mix(.15 + .8 * dato.z, .02, k) + S * (.004 + .05 * k * k); lado = mix(.010, .015, k); ex = normalize(X); ey = normalize(Y); }
    else if (tau < t2) { k = (tau - t1) / (t2 - t1); vec3 d = O + X * dato.x + S * .054; p = mix(d, orilla, vec3(k, k, smoothstep(0., .35, k))); p.z += .012 * h1(dato.w); lado = mix(.015, .021, k); }
    else if (tau < t3) { k = (tau - t2) / (t3 - t2); p = orilla + vec3(0., -.05 * k, -.75 * k * k); lado = .023; }
    else { k = tau - t3; float g = -1.5708 + a * 2.9 + (h1(dato.w + 7.) - .5) * .3; vec2 d = vec2(cos(g), sin(g)); p = vec3(orilla.x, 1.355, .012) + vec3(d * k * (.75 + .6 * h1(dato.w)), 0.); ey = vec3(-d, 0.); ex = vec3(-d.y, d.x, 0.); lado = .026; }
    float vivo = step(0., nace) * step(nace, 4.2), final = tau < t3 ? 1. : exp(-(tau - t3) * 1.7);
    brillo = vivo * final * (.35 + .9 * pow(h1(dato.w + 2.), 3.)) * mix(1., .55, suave); bit = step(.5, h1(dato.w + floor(tau * 7.)));
    u = position.xy + .5; vec3 q = p + (ex * position.x * .68 + ey * position.y) * lado * 1.7;
    gl_Position = brillo < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(q.x, q.z, -q.y, 1.); }`;
const FS = `precision highp float; precision highp sampler2DArray; in vec2 u; flat in float bit, brillo; uniform sampler2DArray uF; uniform sampler2D uP; out vec4 o;
  void main() { if (gl_FragCoord.z > texelFetch(uP, ivec2(gl_FragCoord.xy), 0).r + .0009) discard; float a = texture(uF, vec3(u.x, 1. - u.y, 16. + bit)).r; if (a < .05) discard; o = vec4(mix(vec3(.10, .85, .38), vec3(.80, 1., .88), clamp(brillo - .35, 0., 1.)) * a * brillo, 1.); }`;

// malla: la pantalla de la laptop (plano con uv). fuentes: lo que da crearEtapas
export function crearCascada(render, malla, fuentes) {
  malla.updateWorldMatrix(true, false); const P = malla.geometry.attributes.position, uv = malla.geometry.attributes.uv, esq = (a, b) => { let m = 1e9, r; for (let i = 0; i < P.count; i++) { const d = Math.hypot(uv.getX(i) - a, uv.getY(i) - b); if (d < m) { m = d; r = i; } } const q = new THREE.Vector3().fromBufferAttribute(P, r).applyMatrix4(malla.matrixWorld); return new THREE.Vector3(q.x, -q.z, q.y); };
  const O = esq(0, 0), X = esq(1, 0).sub(O), Y = esq(0, 1).sub(O), S = X.clone().cross(Y).normalize(); if (S.y > 0) S.negate();  // hacia quien la mira
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = CUANTAS;
  let sem = 41; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647, d = new Float32Array(CUANTAS * 4);
  for (let i = 0; i < CUANTAS; i++) { const c = i % CARRILES; d.set([(c + 0.5 + (r() - 0.5) * 0.25) / CARRILES, r(), r(), i % 977], i * 4); }
  g.setAttribute('dato', new THREE.InstancedBufferAttribute(d, 4));
  const U = { T: { value: 0 }, suave: { value: 0 }, O: { value: O }, X: { value: X }, Y: { value: Y }, S: { value: S }, der: { value: new THREE.Vector3() }, arr: { value: new THREE.Vector3() }, uF: { value: fuentes.letras }, uP: { value: fuentes.profundidad } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: U, vertexShader: VS, fragmentShader: FS, blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.frustumCulled = false;
  const escena = new THREE.Scene(), e = new THREE.Vector3(); escena.add(m);
  return { pantalla: O.clone().addScaledVector(X, 0.5).addScaledVector(Y, 0.5).toArray(), dibujar(camara, t, suave) { U.T.value = (t - INTRO_CASCADA) * PASO + 0.35; U.suave.value = suave ? 1 : 0; for (const [k, i] of [['der', 0], ['arr', 1]]) { e.setFromMatrixColumn(camara.matrixWorld, i); U[k].value.set(e.x, -e.z, e.y); } if (U.T.value > 0) render.render(escena, camara); } };
}
