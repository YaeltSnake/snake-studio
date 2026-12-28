// Los anuncios que te contestan (ENT-009, ronda 13) [PROPUESTA]. El que te quedas mirando es el que contesta;
// una mirada rápida no cambia nada. Cuando ya hablaron los dos, las ventanas se apagan y dan las gracias.
import * as THREE from '../../libs/three.module.js';
import { hamburguesa, telefono } from './pintar.js';
const TEXTOS = {
  hambre: { a: 'STILL', b: 'HUNGRY?', pie: '' }, frios: { a: 'STILL', b: 'HUNGRY?', pie: 'Your noodles are cold.' }, gracias: { a: 'THANK YOU.', solo: true },
  volviste: { a: 'WELCOME', b: 'BACK.', pie: 'We kept your table.' }, noMiraste: { a: "YOU DIDN'T", b: 'LOOK.', pie: "It's all right." },
  cel1: { hora: '3:17', l1: "You're", l2: 'awake.', boton: 'Again.' }, cel2: { hora: '3:17', l1: 'Power', l2: 'out?', boton: '' }, cel3: { hora: '3:17', l1: 'Power', l2: 'out?', boton: '• • •' }, cel4: { hora: '3:17', l1: 'Power', l2: 'out?', boton: 'We can help.' }, graciasCel: { solo: true },
}, hechas = {};
function textura(q, w, h) { if (hechas[q]) return hechas[q]; const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; (/^cel|Cel$/.test(q) ? telefono : hamburguesa)(c.getContext('2d'), 0, 0, c.width, c.height, TEXTOS[q]); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (hechas[q] = t); }
export const TIEMPOS = { mirar: 3, baja: 0.45, sigue: 2, pausa: 2.5, chat: [0, 1.1, 2.3, 3.9], voltea: 3, apagar: 3.2, decir: 3, dura: 7, volver: 3 };  // segundos
export function crearAnuncios({ grupo, mats, v, datos, voltear }) {
  const S = 2048 / 104, MURO = 2.4, D = 20.6, k = (D + 1.3) / 23.3, T = TIEMPOS, lugar = {};
  const cartel = (cual, q) => { const [x, y, w, h] = datos.anuncios[cual], m = new THREE.MeshBasicMaterial({ map: textura(q, w, h), transparent: true, depthWrite: false, opacity: 0 }); mats.push(m); const o = new THREE.Mesh(new THREE.PlaneGeometry(w / S * k, h / S * k), m); o.position.copy(v(((x + w / 2) / S - 52) * k, MURO + D - 0.02, 1.6 + (14 - (y + h / 2) / S - 1.6) * k)); o.renderOrder = q.startsWith('gracias') ? -20.4 : /frios|cel/.test(q) ? -20.5 + (Number(q[3]) || 0) * 0.01 : -20.52; o.visible = false; grupo.add(o); lugar[cual] = o; return (a) => { m.opacity = Math.max(0, Math.min(1, a)); o.visible = a > 0.004; }; };
  const pon = { hambre: cartel('hamburguesa', 'hambre'), volviste: cartel('hamburguesa', 'volviste'), noMiraste: cartel('hamburguesa', 'noMiraste'), frios: cartel('hamburguesa', 'frios'), cel1: cartel('celular', 'cel1'), cel2: cartel('celular', 'cel2'), cel3: cartel('celular', 'cel3'), cel4: cartel('celular', 'cel4'), g1: cartel('hamburguesa', 'gracias'), g2: cartel('celular', 'graciasCel') };
  // Ventanas de enfrente: una tapa oscura por cada una, salvo las que quedan a tu altura
  const lejos = (q) => Math.abs(14 - (q[2] + q[4] / 2) / S - 1.6) > 1.75, luces = datos.luces.filter(lejos).map((q, i) => [q, (Math.sin(i * 57.3) * 4375.5 % 1 + 1) % 1]).sort((a, b) => a[1] - b[1]).map((a) => a[0]), mt = new THREE.MeshBasicMaterial({ color: '#0a0d12', transparent: true, depthWrite: false }), tapas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mt, luces.length), J = new THREE.Object3D(); tapas.renderOrder = -21.75; tapas.frustumCulled = false; tapas.visible = false; tapas.count = 0; grupo.add(tapas);
  luces.forEach(([, x, y, w, h], i) => { J.position.copy(v((x + w / 2) / S - 52, MURO + 22 - 0.05, 14 - (y + h / 2) / S)); J.scale.set(w / S, h / S, 1); J.updateMatrix(); tapas.setMatrixAt(i, J.matrix); });
  const mf = new THREE.MeshBasicMaterial({ color: '#04060a', transparent: true, depthWrite: false, opacity: 0 }), fondo = new THREE.Mesh(new THREE.PlaneGeometry(200, 90), mf); fondo.position.copy(v(0, MURO + 30, 10)); fondo.renderOrder = -30; fondo.visible = false; grupo.add(fondo);  // la ciudad de atrás también baja
  const sombra = new THREE.MeshBasicMaterial({ color: '#05070a', transparent: true, depthWrite: false, opacity: 0 }), foco = new THREE.Mesh(lugar.hamburguesa.geometry, sombra); foco.position.copy(lugar.hamburguesa.position); foco.renderOrder = -20.45; foco.visible = false; grupo.add(foco);
  const biblio = new THREE.Object3D(); biblio.position.copy(v(-27.7, MURO + 22, -7.5)); grupo.add(biblio); lugar.biblioteca = biblio;
  const nuevo = () => ({ mh: 0, mc: 0, mb: 0, h: -1, sigue: 0, frios: 0, c: -1, listo: 0, g: -1, hecho: false, vuelta: null, cara: 2, giro: -1 }), q = new THREE.Vector3();
  // ¿Lo tienes en el centro de la vista? x, y: media pantalla = 1
  const miras = (cual, cam, x, y) => { q.setFromMatrixPosition(lugar[cual].matrixWorld).project(cam); return q.z < 1 && Math.abs(q.x) < x && Math.abs(q.y) < y; };
  let e = nuevo(), ciclo, antes = 0;
  return (t) => {
    const W = window.asomoCiudad; if (!W) return; const { E, camara } = W, dt = Math.max(0, Math.min(0.25, t - antes)); antes = t; if (E.ciclo !== ciclo) { ciclo = E.ciclo; e = nuevo(); }
    window.ciudadAnuncios = e; if (E.estilo % 2) { E.mira = 0; return; }  // en código y binario no hay ventana
    // Segunda oportunidad, en el cuarto retro (Joshua, 2026-12-27): los mensajes siguen donde se quedaron. Si no te asomaste, te lo dicen; lo que faltó aparece casi solo
    const otra = E.estilo === 2; if (!otra) e.vuelta = null; else if (e.vuelta === null) e.vuelta = !E.miro ? 'noMiraste' : e.hecho || e.g >= 0 ? 'volviste' : 'falta';
    pon.volviste(e.vuelta === 'volviste' && e.g < 0 ? 1 : 0); pon.noMiraste(e.vuelta === 'noMiraste' ? 1 : 0); const esperaH = e.vuelta === 'falta' ? 0.8 : T.mirar, esperaC = otra ? 0.8 : T.mirar;
    const asomado = E.asomar && E.asomo >= 1, libre = asomado && e.g < 0; if (asomado) E.miro = true;
    const vh = libre && miras('hamburguesa', camara, 0.35, 0.75), vc = libre && !vh && miras('celular', camara, 0.5, 0.62), vb = libre && !vh && !vc && miras('biblioteca', camara, 0.85, 0.6);
    // Antes de tiempo, quitar la vista lo borra poco a poco; ya disparado, sigue solo
    const junta = (a, si) => (si ? a + dt : Math.max(0, a - dt * 2)); e.mh = junta(e.mh, vh); e.mc = junta(e.mc, vc); e.mb = junta(e.mb, vb);
    if (!e.hecho && e.h < 0 && e.mh > esperaH) e.h = 0; if (!e.hecho && e.c < 0 && e.mc > esperaC) e.c = 0; if (e.h >= 0) e.h += dt; if (e.c >= 0) e.c += dt;
    // Hamburguesa: la luz baja una vez, despacio, y al volver ya dice otra cosa; la segunda línea espera a que sigas mirando
    const b = T.baja, luz = e.h < 0 ? 0 : e.h < b ? e.h / b : e.h < b * 1.7 ? 1 : Math.max(0, 1 - (e.h - b * 1.7) / (b * 1.5)); sombra.opacity = 0.8 * luz; foco.visible = luz > 0; pon.hambre(e.h > b ? 1 : 0); if (e.h > b && otra) e.vuelta = 'vista'; if (e.h > b * 3.2 && vh) e.sigue += dt; if (e.sigue > T.sigue) e.frios = Math.min(1, e.frios + dt / 0.9); pon.frios(e.frios);
    T.chat.forEach((s, i) => pon[`cel${i + 1}`](e.c >= 0 && e.c > s ? 1 : 0));
    if (libre && !e.hecho && e.frios >= 1 && e.c > T.chat[3]) e.listo += dt; if (e.g < 0 && !e.hecho && e.listo > T.pausa) e.g = 0;
    const meta = libre && !e.hecho && ((vh && e.frios < 1) || (vc && e.c < T.chat[3])) ? 1 : vb ? 2 : 0; E.mira = asomado ? (E.mira ?? 0) + (meta - (E.mira ?? 0)) * Math.min(1, dt * 0.9) : 0;
    // La persona del paraguas: si miras la biblioteca, voltea a verte. Se queda así hasta que dejas la ventana
    if (e.mb > T.voltea && e.giro < 0) e.giro = 0; if (e.giro >= 0) { e.giro += dt; if (!asomado) { e.giro = -1; e.mb = 0; } } const cara = e.giro < 0 ? 2 : e.giro < 0.5 ? 0 : 1; if (cara !== e.cara) { e.cara = cara; voltear(cara); }
    if (e.g >= 0) { e.g += dt; if (e.g > T.dura + T.volver) { e.g = -1; e.hecho = true; } } const fin = T.dura, g = e.g, baja = g < 0 ? 0 : Math.min(1, g / T.apagar, Math.max(0, (fin + T.volver - g) / T.volver)), di = g < 0 ? 0 : Math.min(1, Math.max(0, (g - T.decir) / 0.8), Math.max(0, fin + 1 - g));
    if (g > T.decir + 1) { e.h = e.c = -1; e.frios = e.sigue = 0; }  // tapados por el THANK YOU: abajo todo regresa a la normalidad
    pon.g1(di); pon.g2(di); tapas.count = Math.round(luces.length * baja); tapas.visible = tapas.count > 0; mf.opacity = 0.6 * baja; fondo.visible = baja > 0; e.apagadas = tapas.count; e.total = luces.length; e.di = di;
  };
}
