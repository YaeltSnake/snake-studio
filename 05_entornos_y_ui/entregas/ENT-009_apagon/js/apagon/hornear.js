// Convierte los modelos 3D de la demo en arte 2.5D: objetos planos de 8 vistas y cajas con
// una textura por cara. Los píxeles salen de los modelos, así el cuarto sigue siendo el mismo.
import * as THREE from '../../libs/three.module.js';

const luces = () => {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight('#ffffff', '#55506a', 2.6));
  const d = new THREE.DirectionalLight('#ffffff', 1.8); d.position.set(-1.5, 3, 2.5); g.add(d);
  return g;
};
let render;
export const usarRender = (r) => { render = r; };

function blanco(w, h) {
  return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
}
function preparar(obj) {
  const escena = new THREE.Scene(), sombras = []; obj.traverse((o) => { if (o.userData.sombra) sombras.push(o); }); for (const o of sombras) o.removeFromParent();  // agrandaría la caja
  obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0);
  escena.add(obj, luces());
  escena.updateMatrixWorld(true);
  return { escena, caja: new THREE.Box3().setFromObject(obj, true) };
}
function foto(escena, rt, x, w, h, centro, dir, arriba, mw, mh, limpiar) {
  const R = 6, cam = new THREE.OrthographicCamera(-mw / 2, mw / 2, mh / 2, -mh / 2, 0.01, 2 * R);
  cam.layers.enableAll();
  cam.up.copy(arriba);
  cam.position.copy(centro).addScaledVector(dir, R);
  cam.lookAt(centro);
  rt.viewport.set(x, 0, w, h); rt.scissor.set(x, 0, w, h); rt.scissorTest = true;
  const color = render.getClearColor(new THREE.Color()), alfa = render.getClearAlpha(), auto = render.autoClear, sombras = render.shadowMap.enabled;
  render.setClearColor(0x000000, 0); render.autoClear = false;
  render.setRenderTarget(rt);
  render.clear();
  render.render(escena, cam);
  render.setRenderTarget(null);
  render.setClearColor(color, alfa); render.autoClear = auto;
}
const px = (m, dens, min = 4) => Math.max(min, Math.round(m * dens));
const densidad = (caja, pedida) => { if (pedida) return pedida; const t = caja.getSize(new THREE.Vector3()), M = Math.max(t.x, t.y, t.z); return Math.min(150, Math.max(44, 20 / M)); };
const Y = new THREE.Vector3(0, 1, 0);

// Objeto plano que mira a la cámara, con 8 vistas. Devuelve una malla con userData.girar(camLocal).
export function spriteDe(obj, giro = 0, pedida = 0) {
  const { escena, caja } = preparar(obj), c = caja.getCenter(new THREE.Vector3()), t = caja.getSize(new THREE.Vector3());
  const dens = densidad(caja, pedida), mw = Math.hypot(t.x, t.z) + 2 / dens, mh = t.y + 2 / dens, w = px(mw, dens), h = px(mh, dens);
  const rt = blanco(w * 8, h);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    foto(escena, rt, k * w, w, h, c, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), Y, mw, mh);
  }
  const mapa = rt.texture; mapa.repeat.set(1 / 8, 1);
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshBasicMaterial({ map: mapa, alphaTest: 0.5, side: THREE.DoubleSide }));
  const grupo = new THREE.Group();
  grupo.add(malla); grupo.rotation.y = giro;
  malla.position.copy(c);
  grupo.userData.girar = (camLocal) => {  // camLocal: la cámara en el espacio del padre
    const p = malla.position.clone().applyAxisAngle(Y, giro).add(grupo.position);
    const a = Math.atan2(camLocal.x - p.x, camLocal.z - p.z) - giro;
    malla.rotation.y = a;
    mapa.offset.x = (((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8) / 8;
  };
  grupo.userData.tinte = (col) => malla.material.color.copy(col);
  return grupo;
}

// Caja con cada cara fotografiada. caras: cuáles se dibujan.
export function cajaDe(obj, { dens: pedida = 0, mete = {}, caras = ['+z', '-z', '+x', '-x', '+y'], material = (m) => new THREE.MeshLambertMaterial({ map: m, alphaTest: 0.5, side: THREE.DoubleSide }) } = {}) {
  const { escena, caja } = preparar(obj), c = caja.getCenter(new THREE.Vector3()), t = caja.getSize(new THREE.Vector3());
  const dens = densidad(caja, pedida), grupo = new THREE.Group();
  const D = {
    '+z': [[0, 0, 1], t.x, t.y, 0, 0], '-z': [[0, 0, -1], t.x, t.y, Math.PI, 0],
    '+x': [[1, 0, 0], t.z, t.y, Math.PI / 2, 0], '-x': [[-1, 0, 0], t.z, t.y, -Math.PI / 2, 0],
    '+y': [[0, 1, 0], t.x, t.z, 0, -Math.PI / 2],
  };
  for (const k of caras) {
    const [d, mw, mh, ry, rx] = D[k], w = px(mw, dens, 2), h = px(mh, dens, 2), rt = blanco(w, h), dir = new THREE.Vector3(...d);
    foto(escena, rt, 0, w, h, c, dir, k === '+y' ? new THREE.Vector3(0, 0, -1) : Y, mw, mh);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), material(rt.texture));
    m.rotation.set(rx, ry, 0);
    m.position.copy(c).add(dir.multiply(t).multiplyScalar(0.5)).addScaledVector(new THREE.Vector3(...d), -(mete[k] ?? 0));
    grupo.add(m);
  }
  return grupo;
}
