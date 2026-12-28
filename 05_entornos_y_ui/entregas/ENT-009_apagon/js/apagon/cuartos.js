// Las tres versiones del cuarto de esta entrega. Cada una es una escena aparte:
//   escena > marco (en qué puerta está) > interior (espejo: escala x de 1 o -1)
import * as THREE from '../../libs/three.module.js';
import { construir } from '../../escena/construir.js';
import { ponerLuces } from '../luces.js';
import { v, GRADOS } from '../unidades.js';
import { FIN } from './mundo.js';
import { ponerCorriente } from '../../escena/pincel.js';
import { ponerReflejo, ubicarReflejo } from '../reflejo.js';

// c.bateria(min, aguanta): lo que marca el rack. Dice si la pantalla cambió
function ponerBateria(c) { const l = c.raiz.children.filter((o) => o.userData.bateria); let ya; c.bateria = (min, aguanta) => { for (const o of l) o.userData.bateria(min, aguanta); const otra = ya !== min; ya = min; return otra; }; }
export const TABLERO = { x: -2.36, y: -1.95, z: 1.2 };  // solo existe en el cuarto binario
// La lluvia se vuelve a pintar 'veces' por segundo, no en cada cuadro: subir su textura cuesta
const aRitmo = (raiz, veces) => { let ultimo = -1; return (t) => { const n = Math.floor(t * veces); if (n !== ultimo) { ultimo = n; raiz.userData.animar(n / veces); } }; };
const nombreDe = (o) => o.userData.nombre ?? o.children[0]?.userData.nombre;
const claseDe = (o) => o.userData.clase ?? o.children[0]?.userData.clase;

function base() {
  const escena = new THREE.Scene(), marco = new THREE.Group(), interior = new THREE.Group(), raiz = construir('realista', { sombraRayo: false });
  escena.add(marco); marco.add(interior); interior.add(raiz);
  // El rayo queda fuera de esta entrega (destellos): es el segundo grupo sin nombre propio
  const rayo = raiz.children.find((o) => o.children.some((h) => h.userData?.nombre === 'rayo'));
  if (rayo) raiz.remove(rayo);
  const mural = raiz.children.find((o) => nombreDe(o) === 'mural_ojo');
  return { escena, marco, interior, raiz, mural };
}
// El mural se muda con su pared y se ve según la etapa (píxeles, código o binario), pero su dibujo no se voltea: es la pista.
function fijarMural(c, espejo) {
  const { mural } = c, t = mural.material.map, L = mural.userData.limites;
  c.uv ??= { r: t.repeat.x, o: t.offset.x };
  t.repeat.x = c.uv.r * espejo; t.offset.x = espejo === 1 ? c.uv.o : c.uv.o + c.uv.r * (L.s0 + L.s1);
}
export function colocar(c, lugar, espejo) {
  if (lugar === 'fin') { c.marco.position.copy(v(FIN.x, FIN.y, 0)); c.marco.rotation.y = Math.PI; } else { c.marco.position.set(0, 0, 0); c.marco.rotation.y = 0; }
  c.interior.scale.x = espejo;
  fijarMural(c, espejo);
  c.escena.updateMatrixWorld(true); if (c.pantalla) ubicarReflejo(c.interior);
}

// Separa la hoja (con sus cerrojos y la camarita) para que gire. De adentro: bisagra a la izquierda, perilla a la derecha. 'convertir' la cambia de aspecto.
function armarPuerta(c, convertir = (o) => o) {
  const buscar = (n) => c.raiz.children.find((o) => nombreDe(o) === n), puerta = buscar('puerta');
  c.escena.updateMatrixWorld(true);
  const hoja = new THREE.Group(); hoja.position.copy(puerta.position); hoja.rotation.copy(puerta.rotation); c.interior.add(hoja); hoja.updateMatrixWorld(true);
  for (const o of [...puerta.children.slice(3), buscar('cerrojos'), buscar('mirilla')]) hoja.attach(o);
  const pivote = new THREE.Group(); pivote.position.copy(v(0.45, -2.4, 0)); c.interior.add(pivote);
  const lista = convertir(hoja); lista.rotation.y = Math.PI; lista.position.set(-0.45, 0, 0); pivote.add(lista);
  c.pivote = pivote;
}
// El cable de la mirilla: nace en la cinta de la hoja, rodea el marco y cuelga hasta el banquito. Se rehace mientras la puerta gira.
function armarCable(c) {
  const viejo = c.raiz.children.find((o) => nombreDe(o) === 'cable_mirilla'), g = new THREE.BufferGeometry(), N = 64, L = 7, m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#d8dade', roughness: 0.6 }));
  Object.assign(m.userData, viejo.userData); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; c.raiz.remove(viejo); c.raiz.add(m);
  const R = (p, a) => [0.45 + p[0] * Math.cos(a) - p[1] * Math.sin(a), -2.4 + p[0] * Math.sin(a) + p[1] * Math.cos(a)], mz = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k); let antes = null;
  c.cablear = () => {
    const a = c.pivote.rotation.y; if (a === antes) return; antes = a;
    const k = Math.min(1, Math.max(0, -a / 1.72));  // hacia adentro, la hoja tapa el marco: el cable se aparta hacia el muro
    const P = [[...R([-0.13, 0.04], a), 1.178], [...R([-0.09, 0.047], a), 1.165], mz([...R([-0.035, 0.05], a), 1.125], [0.53, -2.315, 1.125], k), mz([0.432, -2.338, 1.075], [0.55, -2.328, 1.08], k), mz([0.49, -2.342, 1.0], [0.55, -2.34, 1.0], k), [0.54, -2.35, 0.88], [0.555, -2.33, 0.70], [0.61, -2.28, 0.52], [0.69, -2.17, 0.47], [0.753, -2.092, 0.492]];
    const t = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => v(...p)), false, 'centripetal'), N, 0.0042, L);
    if (!g.index) { g.setIndex(t.index); for (const n of ['position', 'normal', 'uv']) g.setAttribute(n, t.attributes[n]); } else for (const n of ['position', 'normal']) { g.attributes[n].copy(t.attributes[n]); g.attributes[n].needsUpdate = true; }
  };
  c.cablear();
}
// Algo pasa por fuera: dos sombras cruzan la luz de la rendija
function armarPatas(c) {
  const g = new THREE.Group();
  for (const s of [-0.07, 0.06]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.3), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.85 })); m.rotation.x = -Math.PI / 2; m.position.set(s, 0, 0); g.add(m); }
  g.position.copy(v(0, -2.27, 0.012)); g.visible = false; c.interior.add(g); c.patas = g;
}

// Vuelta 0: el cuarto de la demo. energia: 1 = con luz, 0 = apagón
export function cuartoActual() {
  const c = base(), L = ponerLuces(c.interior, 'realista'), luz = [...L.children], brillan = new Map();
  c.escena.add(luz[0]);  // la ambiental apunta según su posición: si se mudara con el cuarto, alumbraría de lado
  c.raiz.traverse((o) => { if (!o.isMesh) return; for (const m of [o.material].flat()) if (m.emissive && nombreDe(o) !== 'luz_bajo_puerta' && m.emissive.getHex() && !brillan.has(m)) brillan.set(m, m.emissiveIntensity); });
  // El rack tiene batería: ni el router ni su pantalla se apagan con la luz
  for (const o of c.raiz.children) if (['router', 'pantalla_bateria'].includes(nombreDe(o))) o.traverse((h) => { if (h.isMesh) brillan.delete(h.material); });
  ponerBateria(c); const ambar = new THREE.PointLight('#ffb040', 0, 1.5, 2); ambar.position.copy(v(1.5, 1.08, 0.3)); c.interior.add(ambar);
  const orig = luz.map((l) => l.intensity), ciudad = []; let realce = 1;
  c.raiz.traverse((o) => { if (o.userData.vigia) c.vigia = o; });
  const brilloVigia = new THREE.PointLight('#b8d49a', 0.1, 1.3, 2); brilloVigia.position.copy(v(0.84, -1.93, 0.66)); c.interior.add(brilloVigia);  // la pantallita tiene batería: sigue prendida en el apagón
  const DIA = new THREE.Color('#8f8a9c'), NOCHE = new THREE.Color('#6a5a9a');
  for (const o of c.raiz.children) {
    const n = nombreDe(o) ?? '';
    if (n.startsWith('ciudad_')) ciudad.push([o.material, o.material.color.clone()]);
  }
  armarPuerta(c); armarCable(c); armarPatas(c); armarTablero(c);
  // en código y binario la silla ya mira a la puerta; dice si cambió, para rehacer las sombras
  const silla = c.raiz.children.find((o) => nombreDe(o) === 'silla_root'), comoEstaba = silla.rotation.y;
  c.voltearSilla = (si) => { const g = si ? 205 * GRADOS : comoEstaba; if (silla.rotation.y === g) return false; silla.rotation.y = g; return true; };
  const foco = new THREE.SpotLight('#ffcf94', 0, 8, 0.62, 0.35, 1.2);  // la luz del pasillo que entra al abrir
  foco.position.copy(v(0, -4.0, 2.3)); foco.target.position.copy(v(0, -0.3, 0.2)); foco.castShadow = true; foco.shadow.mapSize.set(1024, 1024); foco.shadow.bias = -0.002; foco.shadow.camera.near = 0.3;
  c.interior.add(foco, foco.target);
  const luna = new THREE.SpotLight('#7f9cff', 0, 7, 0.75, 0.8, 1); luna.position.copy(v(0, 2.3, 2.0)); luna.target.position.copy(v(0, -1.2, 0)); c.interior.add(luna, luna.target);
  c.energia = (k, pantalla = k) => {
    for (const [m, i] of brillan) m.emissiveIntensity = i * k;
    ponerCorriente(k); ponerReflejo(k); brilloVigia.intensity = 0.12 + (1 - k) * 0.16;
    realce = 1 + (1 - k) * 0.9;  // al quedar a oscuras, la ciudad resalta
    luz.forEach((l, i) => { if (l.isLight) l.intensity = orig[i] * k; });
    luz[0].intensity = 0.8 + (1 - k) * 1.48; luz[0].color.lerpColors(NOCHE, DIA, k);  // con luz, cálido; a oscuras, azulado: se camina sin perderse
    luz[4].intensity = 0.45 + 0.75 * k;             // el mural sigue dando su luz
    luz[9].intensity = orig[9] + (1 - k) * 2.2;     // la ciudad manda
    luz[10].intensity = orig[10] * 0.6;                   // el pasillo tiene corriente
    luna.intensity = (1 - k) * 7; ambar.intensity = (1 - k) * 0.22; ambar.visible = k < 1;
    for (const l of luz) if (l.isLight) l.visible = l.intensity > 0;  // una luz en 0 cuesta igual
    if (c.pantalla) c.pantalla.emissiveIntensity = 0.9 * pantalla;
  };
  c.alAbrir = (f) => { foco.intensity = 26 * f; c.cablear(); };
  // La pantalla de la laptop se reemplaza por una que escribe la secuencia
  const lap = c.raiz.children.find((o) => nombreDe(o) === 'laptop');
  lap.traverse((o) => { if (o.isMesh && o.material.emissiveMap && !c.pantalla) { o.material = o.material.clone(); c.pantalla = o.material; } });
  brillan.delete([...brillan.keys()].find((m) => c.pantalla && m.emissiveMap === c.pantalla.emissiveMap));
  const lluvia = aRitmo(c.raiz, 20);
  // El realce va después: js/rayo.js repone el color de la ciudad cada vez que anima
  c.animar = (t) => { lluvia(t); for (const [m, col] of ciudad) m.color.copy(col).multiplyScalar(realce); };
  return c;
}

// Etapas de código y binario: usan el cuarto con luz de cuartoActual(); lo reconstruye js/apagon/etapas.js.
// El conmutador vive en ese mismo cuarto y solo se ve en binario. La palanca gira sobre su perno.
function armarTablero(c) {
  const grupo = new THREE.Group(), fijo = new THREE.Group(), palanca = new THREE.Group(), mat = (color) => new THREE.MeshBasicMaterial({ color });
  const caja = (g, m, w, h, d, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); };
  const placa = mat('#5a6a60'), orilla = mat('#8fa898'), hueco = mat('#0c100e'), claro = mat('#eafff2');
  caja(fijo, orilla, 0.44, 0.56, 0.03, 0, 0, 0); caja(fijo, placa, 0.40, 0.52, 0.03, 0, 0, 0.012); caja(fijo, hueco, 0.07, 0.40, 0.012, 0, 0, 0.026);
  for (const x of [-0.13, 0.13]) for (let i = 0; i < 4; i++) caja(fijo, i ? hueco : orilla, 0.09, 0.05, 0.014, x, 0.15 - i * 0.1, 0.03);
  caja(palanca, claro, 0.035, 0.19, 0.03, 0, -0.095, 0.02); caja(palanca, claro, 0.11, 0.045, 0.05, 0, -0.19, 0.03);
  palanca.position.z = 0.03; grupo.add(fijo, palanca); grupo.position.copy(v(TABLERO.x, TABLERO.y, TABLERO.z + 0.28)); grupo.rotation.y = Math.PI / 2; grupo.visible = false; c.interior.add(grupo);
  c.tablero = { grupo, fijo, palanca, centro: [TABLERO.x, TABLERO.y, TABLERO.z + 0.3] };
  c.subir = (f) => { palanca.rotation.x = -Math.PI * f; };
}
// Un cuarto por etapa, sobre la misma escena que el cuarto con luz
export const cuartoEtapa = (c, modo) => ({ etapa: modo, escena: c.escena, interior: c.interior, raiz: c.raiz, mural: c.mural, vigia: c.vigia, pivote: c.pivote, patas: c.patas, energia: c.energia, bateria: c.bateria, animar: c.animar, alAbrir: c.alAbrir, subir: c.subir });
