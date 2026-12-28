// Prototipo ENT-009: el apagón, el pasillo y las versiones del cuarto: con luz, código, retro y binario (orden de Joshua, 2026-12-27).
// Parámetros: ?salto=1..9  empieza en esa parte   ?suave=1  destellos reducidos
//             (1 con luz, 2 a oscuras, 3 pasillo, 4 código, 5 pasillo otra vez, 6 retro con luz, 7 última vez en el pasillo, 8 cascada, 9 binario)
//             ?prueba=1    sin ciclo propio: lo maneja herramientas/recorrer.mjs
import * as THREE from '../../libs/three.module.js';
import { imagenesPendientes } from '../../escena/construir.js';
import { CUERPO, COSAS } from '../../escena/datos.js';
import { direccion } from '../camaras.js';
import { v } from '../unidades.js';
import { usarRender } from './hornear.js';
import { construirPasillo } from './pasillo.js';
import { cuartoActual, cuartoEtapa, colocar, TABLERO } from './cuartos.js';
import { PASILLO, RELOJ, FIN, aCuarto, chocar, holgura } from './mundo.js';
import { crearEtapas, medidasTexto, INTRO_CASCADA } from './etapas.js';
import { crearCascada } from './cascada.js';
import { mostrar } from './interfaz.js';
import { fotografiar } from '../reflejo.js';
import * as vigia from './vigia.js';
import * as son from './sonido.js';

const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const PRUEBA = Q.get('prueba') === '1';
let suave = Q.get('suave') === '1' || matchMedia('(prefers-reduced-motion: reduce)').matches;

const render = new THREE.WebGLRenderer({ canvas: $('escena'), antialias: true, preserveDrawingBuffer: PRUEBA, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFShadowMap; render.shadowMap.autoUpdate = false;
render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.15; render.autoClear = false;
render.setClearColor(0x000000, 1);
usarRender(render);

// ---------------------------------------------------------------- escenas
const ESTILOS = ['bueno', 'codigo', 'retro', 'binario'];
let etapas, cascada;
const CONEJO = false;  // fuera por ahora (Joshua, 2026-12-26)
// El pasillo nunca cambia: en las tres pasadas es el mismo (Joshua, 2026-12-27). Solo su reloj se va llenando
const pasillo = construirPasillo('bueno'), escenaP = new THREE.Scene(); escenaP.add(pasillo.raiz);
const puerta404 = pasillo.vecinas.find((p) => p[2] === '404')[3];
const camara = new THREE.PerspectiveCamera(68, 16 / 9, 0.04, 1000); camara.layers.enableAll();

const cuartos = {};
async function cargar() {
  $('carga').textContent = 'Armando el cuarto actual...'; await respiro(); cuartos.bueno = cuartoActual();
  for (let i = 0; i < 400 && imagenesPendientes > 0; i++) await new Promise((ok) => setTimeout(ok, 50));
}
// Después de poner el cuarto en su lugar: se escribe todo en código y en binario
function escribirEtapas() {
  const b = cuartos.bueno, lienzos = {}; b.voltearSilla(true); b.bateria(2, false); let pantallaL; b.raiz.traverse((o) => { if (o.isMesh && o.material === b.pantalla) pantallaL = o; }); b.raiz.traverse((o) => { if (o.isMesh && ['crt_verde', 'crt_ambar', 'monitor_ip', 'laptop', 'monitor_vertical', 'pantalla_bateria'].includes(o.userData.nombre) && o.material.emissiveMap) lienzos[o.userData.nombre] = o.material.emissiveMap.image; });
  etapas = crearEtapas(render, b, lienzos); cascada = crearCascada(render, pantallaL, etapas.fuentes); b.voltearSilla(false); cuartos.codigo = cuartoEtapa(b, 1); cuartos.retro = cuartoEtapa(b, 0); cuartos.binario = cuartoEtapa(b, 2); acomodar();
}
const respiro = () => new Promise((ok) => setTimeout(ok, 20));

// Pantalla de la laptop: aquí se escribe el final del hackeo y el mensaje de Owl
const lienzoL = document.createElement('canvas'); lienzoL.width = 1024; lienzoL.height = 576;
const texL = new THREE.CanvasTexture(lienzoL); texL.colorSpace = THREE.SRGBColorSpace; texL.anisotropy = 8;
function escribirLaptop(lineas, tam = 40, fondo = '#04060a') {
  const g = lienzoL.getContext('2d'); g.fillStyle = fondo; g.fillRect(0, 0, 1024, 576); g.font = `${tam}px Consolas, monospace`; g.textBaseline = 'top';
  lineas.forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t, 26, 24 + i * tam * 1.4); }); texL.needsUpdate = true;
}

// ---------------------------------------------------------------- retro: el mismo cuarto, con un poco menos de resolución. El 2.5D se guarda para el capítulo 1 (Joshua, 2026-12-27)
const chica = new THREE.WebGLRenderTarget(320, 180, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(320, 180) });
chica.isXRRenderTarget = true; chica.texture.colorSpace = THREE.SRGBColorSpace; chica.texture.internalFormat = 'RGBA8';  // misma salida que la pantalla
const cuadro = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthFunc: THREE.AlwaysDepth, toneMapped: false,
  uniforms: { t: { value: chica.texture }, z: { value: chica.depthTexture }, nf: { value: new THREE.Vector2(camara.near, camara.far) }, sesgo: { value: 0 }, tam: { value: new THREE.Vector2(320, 180) } },
  vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `uniform sampler2D t, z; uniform vec2 tam, nf; uniform float sesgo; varying vec2 u;
    float bayer(ivec2 p) { int x = p.x & 3, y = p.y & 3, a = x ^ y; return float(((a & 1) << 3) | ((y & 1) << 2) | ((a & 2)) | ((y & 2) >> 1)) / 16.0; }
    void main() {
      vec3 c = floor(texture2D(t, u).rgb * 40.0 + 0.25 + bayer(ivec2(u * tam)) * 0.5) / 40.0;
      gl_FragColor = vec4(c, 1.0);
      // la profundidad del cuarto, para que el pasillo se dibuje después y encima, sin pixelar
      float d = texture2D(z, u).r; gl_FragDepth = d >= 1.0 ? 1.0 : clamp(nf.y / (nf.y - nf.x) * (1.0 - nf.x / max(nf.x * nf.y / (nf.y - d * (nf.y - nf.x)) + sesgo, nf.x)), 0.0, 1.0);
    }`,
}));
cuadro.frustumCulled = false;
const escenaCuadro = new THREE.Scene(); escenaCuadro.add(cuadro);

// ---------------------------------------------------------------- estado
const E = { fase: 'espera', t: 0, estilo: 0, espejo: 1, lugar: 'inicio', x: 0, y: 0, piso: 0, ojos: CUERPO.ojos, rumbo: 0, incl: 0, puerta: 0, meta: 0, signo: -1, salio: false, portazo: false, energia: 1, pantalla: 1, visto: {}, ola: -1, casc: -1, mez: -1, hack: -1, palanca: 0, reloj: 0, pasos: 0 };
const estilo = () => ESTILOS[E.estilo];
const cuarto = () => cuartos[estilo()];
let sombrasSucias = true;

function acomodarMundo() {
  if (cuartos.bueno) colocar(cuartos.bueno, E.lugar, E.espejo);
  { const p = pasillo;
    p.taponA.visible = E.lugar === 'fin'; p.taponB.visible = E.lugar === 'inicio';
    if (E.lugar === 'fin') { p.piel.position.copy(v(FIN.x, FIN.y, 0)); p.piel.rotation.y = Math.PI; } else { p.piel.position.set(0, 0, 0); p.piel.rotation.y = 0; }
    p.piel.scale.x = E.espejo; p.placa.scale.x = E.espejo;  // el número siempre se lee
    p.placa.visible = E.lugar === 'inicio';                   // en la salida, un 31 delataría el truco
    p.raiz.updateMatrixWorld(true);
  }
  sombrasSucias = true;
}
function decir(texto, seg = 3) { $('mensaje').textContent = texto; E.mensajeHasta = E.reloj + seg; }
function mision(t) { $('mision').textContent = t; }

// ---------------------------------------------------------------- luz del cuarto
// Sin cinemática (Joshua, 2026-12-27): empiezas libre y con luz. Tecla 1 = con luz, tecla 2 = apagón; L alterna.
const B = '#e8e8f0', G = '#8a8aa0', R = '#ff5a5a';
const ERROR = [['ops@relay-07:~$ sudo -l', B], ['    (root) NOPASSWD: /usr/bin/less', G], ['ops@relay-07:~$ sudo less /var/log/syslog', B], ['!/bin/sh', B], ['# id', B], ['uid=0(root) gid=0(root) groups=0(root)', '#7dff9a'], ['client_loop: send disconnect: Broken pipe', R]];
// En la laptop [PROPUESTA, provisional]: el final del hackeo, el corte y el primer mensaje de Owl (texto vigente en canon). Luego se va la luz.
const MENSAJE = ['Todo indica que ha tenido usted\nel primer contacto que buscaba...', 'aunque no de la forma que esperaba.', 'Se preguntará quién está detrás\nde esta identidad.', 'La pregunta es legítima;\nla respuesta, prematura.', 'Ha cruzado usted el umbral.', 'Le doy la bienvenida.\nAhora es parte de nosotros.'];
const INICIO = [['ops@relay-07:~$ _', B]], TECLEO = 26, LEER = 1.9;
const GUION = (() => { let t = 0.2; const l = ERROR.map(([s, c]) => { const escrito = c === B, de = t; t += escrito ? s.replace(/^.*?[$#] /, '').length / TECLEO + 0.45 : 0.3; return { s, c, de, fijo: escrito ? s.length - s.replace(/^.*?[$#] /, '').length : s.length }; }); return { l, corte: t + 1.1, mensaje: t + 2.4, fin: t + 2.4 + MENSAJE.length * LEER + 1.6 }; })();
function hackear(dt) {
  if (!(E.hack >= 0)) return; const antes = E.hack, t = (E.hack += dt); if (E.sinLuz || estilo() !== 'bueno') { E.hack = -1; return; }
  if (t >= GUION.fin) { E.hack = -1; escribirLaptop([]); cortar(true); return; }
  const n = Math.floor(t * 20); if (n === Math.floor(antes * 20)) return;
  if (t < GUION.corte) { escribirLaptop(GUION.l.filter((q) => t >= q.de).map((q) => [q.s.slice(0, q.fijo + Math.floor((t - q.de) * TECLEO)), q.c])); if (n % 2 === 0 && GUION.l.some((q) => t >= q.de && q.fijo < q.s.length && q.fijo + (t - q.de) * TECLEO < q.s.length)) son.letra(); return; }
  if (t < GUION.mensaje) { escribirLaptop([]); return; }
  const m = t - GUION.mensaje; escribirLaptop([['', B], ...MENSAJE.flatMap((s, i) => s.slice(0, Math.max(0, Math.floor((m - i * LEER) * 40))).split('\n').map((l) => [l, '#dfe9f5']))], 34, '#030507');
  const g = lienzoL.getContext('2d'); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(200,220,240,${Math.random() * 0.10})`; g.fillRect(Math.random() * 1024, Math.random() * 576, 20 + Math.random() * 160, 2); }  // estática tenue: se interpreta, no parpadea
}
function cortar(irse = !E.sinLuz) {
  if (E.fase !== 'juego' || estilo() !== 'bueno' || irse === E.sinLuz) return;
  E.sinLuz = irse; E.cambioLuz = 0; E.corte = 0; E.pito = 1.6;
  if (irse) { son.apagon(); son.zumbar(false); mision(MISION[0]); decir('Solo se fue la luz aquí. La ciudad sigue encendida.', 5); } else { son.zumbar(true); mision(''); decir('', 0); }
}
function luzCuarto(dt) {
  if (E.cambioLuz === undefined || E.cambioLuz > 2) return;
  const d = (E.cambioLuz += dt);
  // Se va: dos caídas y ya; reducido, baja parejo y sin parpadeo. Regresa: sube parejo.
  E.energia = E.sinLuz ? (suave ? Math.max(0, 1 - d / 1.2) : d < 0.12 ? 0.35 : d < 0.5 ? 0.8 : 0) : Math.min(1, Math.max(0.05, d / (suave ? 1.2 : 0.35)));
  E.pantalla = E.sinLuz ? E.energia : Math.max(0, Math.min(1, d - 0.6));
}
// La batería del rack cuenta a la par del reloj del pasillo: 3 minutos a las 11:57 y 0 a las 12:00 (Joshua, 2026-12-27)
const MINUTOS = [3, 2, 1, 0], CADA = [14, 11, 8], RACK = COSAS.find((c) => c.nombre === 'rack');
const minutos = () => (estilo() === 'bueno' && !E.sinLuz ? null : MINUTOS[E.estilo]);
function bateria(dt) {
  E.corte = E.sinLuz ? (E.corte ?? 0) + dt : 0;
  const min = minutos(); if (!min || E.fase !== 'juego' || !enCuarto()) return;  // con corriente o en cero, callada
  E.pito = (E.pito ?? 1.6) - dt; if (E.pito > 0) return; E.pito = CADA[E.estilo];
  const [x, y] = aMundo([RACK.x, RACK.y]), d = Math.hypot(x - E.x, y - E.y), a = Math.atan2(x - E.x, y - E.y) - (E.rumbo * Math.PI) / 180;
  E.pitos = (E.pitos ?? 0) + 1; son.pitar(0.05 / (1 + (d / 1.6) ** 2), Math.sin(a) * 0.7);
}
const marcarBateria = (c) => { if (c.bateria && c.bateria(minutos(), estilo() === 'bueno' && E.corte < 6) && c.etapa) etapas.repasar('pantalla_bateria'); };
function empezarJuego() { E.fase = 'juego'; E.sinLuz = true; E.cambioLuz = undefined; E.corte = 99; E.pito = 1.6; E.energia = E.pantalla = 0; E.ojos = CUERPO.ojos; E.visto = { rendijaT: E.reloj + 2.5 }; $('sub').textContent = ''; mision(MISION[E.estilo]); decir('Solo se fue la luz aquí. La ciudad sigue encendida.', 5); }

// ---------------------------------------------------------------- saltos
const SALTOS = {
  2: { e: 0, m: 1, pos: [-0.38, 0.7], r: 6 }, 3: { e: 0, m: 1, pos: [0, -3.5], r: 90, salio: true },
  4: { e: 1, m: -1, pos: [0, -1.4], r: 0 }, 5: { e: 1, m: -1, pos: [0, -3.5], r: 90, salio: true }, 6: { e: 2, m: 1, pos: [0, -1.4], r: 0 }, 7: { e: 2, m: 1, pos: [0, -3.5], r: 90, salio: true },
  8: { e: 2, m: 1, pos: [-0.3, 0.62], r: 2, i: -24, casc: 0 }, 9: { e: 3, m: 1, pos: [0, -1.4], r: 0 },
};
function saltar(n) {
  if (n < 3) { E.toco404 = null; E.miro = false; E.ciclo = (E.ciclo ?? 0) + 1; escribirLaptop(n < 2 ? INICIO : []); }  // empieza de cero lo que los anuncios saben
  if (n < 2) { saltar(2); decir('', 0); mision(''); Object.assign(E, { sinLuz: false, energia: 1, pantalla: 1 }); son.zumbar(true); return; }
  const s = SALTOS[n]; if (s.e) escribirLaptop(ERROR);
  Object.assign(E, { asomo: 0, asomar: false, estilo: s.e, espejo: s.m, lugar: 'inicio', x: s.pos[0], y: s.pos[1], rumbo: s.r, incl: s.i ?? 0, puerta: 0, meta: 0, salio: !!s.salio, portazo: false, piso: 0, ola: -1, casc: -1, mez: -1, hack: -1, enfoque: 0, palanca: 0, mira: 0, bajo: null });
  son.cascada(false); son.zumbar(s.e === 2); $('final').style.display = 'none'; empezarJuego(); decir('', 0); if (s.casc === 0) empezarCascada(); if (s.salio) E.visto.rendijaT = Infinity;
  acomodarMundo();
}

const MISION = ['Misión: busca por qué se fue la luz', 'Misión: busca por qué se fue la luz', 'Misión: volvió la luz. Revisa la laptop', 'Misión: enciende el conmutador'];  // por etapa [PROPUESTA]
// Teclas 1 y 2: si estás en el cuarto, la luz cambia ahí mismo y sigues donde estabas
function irA(n) {
  const aqui = E.fase === 'juego' && estilo() === 'bueno' && enCuarto();
  if (n === 1 && aqui && E.sinLuz) cortar(false); else if (n === 2) { if (!aqui) saltar(1); cortar(true); } else saltar(n);
}

// ---------------------------------------------------------------- juego
const teclas = new Set();
const local = () => aCuarto([E.x, E.y], E.lugar, E.espejo);
const enCuarto = () => local()[1] > -2.46 && Math.abs(local()[0]) < 2.5;
function mirando(p, max) { const dx = p[0] - E.x, dy = p[1] - E.y, d = Math.hypot(dx, dy); if (d > max) return false; const a = Math.atan2(dx, dy) - (E.rumbo * Math.PI) / 180; return Math.cos(a) > 0.55; }
const aMundo = ([x, y]) => (E.lugar === 'fin' ? [FIN.x - x * E.espejo, FIN.y - y] : [x * E.espejo, y]);
function objetivo() {
  if (E.fase !== 'juego') return null;
  if (E.asomar) return ['ventana', 'E  volver   ·   A D  moverte   ·   ratón  mirar'];
  if (E.asomo > 0) return null;
  if (E.casc >= 0) return null;
  if (estilo() === 'bueno' && !E.sinLuz && E.incl < -7 && mirando(aMundo([-0.27, 1.8]), 1.35)) return E.hack >= 0 ? null : ['hackear', 'E  seguir en la laptop'];
  if (estilo() === 'retro' && E.incl < -7 && mirando(aMundo([-0.27, 1.8]), 1.35)) return ['revisar', 'E  revisar la laptop'];
  if (E.estilo % 2 === 0 && E.lugar === 'inicio' && enCuarto() && mirando([-0.02 * E.espejo, 2.36], 1.75)) return ['ventana', 'E  ver por la ventana'];
  if (estilo() === 'binario') return E.palanca === 0 && mirando(aMundo([TABLERO.x, TABLERO.y]), 1.5) ? ['conmutador', 'E  subir el conmutador'] : null;
  if (E.portazo) return null;
  if (E.meta === 0 && mirando(aMundo([0, -2.42]), 1.7)) return ['puerta', E.lugar === 'fin' ? 'E  salir' : 'E  abrir'];
  if (estilo() === 'retro' && E.lugar === 'inicio' && mirando([PASILLO.bx, PASILLO.yB], 1.6)) return ['bloqueada', 'E  salir'];
  const vec = [...pasillo.vecinas, ...(E.lugar === 'fin' ? [[0, -2.44]] : [])].find((p) => (p[2] !== '404' || hay404()) && mirando(p, 1.4));
  return vec && !enCuarto() ? ['vecina', 'E  abrir', vec[2]] : null;
}
// Puertas que contestan con códigos web reales. La 404 deja de existir en la vuelta siguiente, solo si la tocaste (Joshua, 2026-12-27)
const CODIGOS = { 401: '401: Unauthorized', 403: '403: Forbidden', 404: '404: Not Found' };
const hay404 = () => E.toco404 == null || E.estilo <= E.toco404;
function usar() {
  const o = objetivo(); if (!o) return;
  if (o[0] === 'ventana') { E.asomar = !E.asomar; if (E.asomar) E.vista = { x: 0, r: 0, i: -1 }; return; }
  if (o[0] === 'puerta') { E.signo = local()[1] > -2.42 ? -1 : 1; E.meta = 1; son.abrir(); }
  if (o[0] === 'hackear') E.hack = 0;
  if (o[0] === 'revisar') empezarCascada();
  if (o[0] === 'bloqueada') { son.cerrada(); decir('La salida está bloqueada.', 2.5); }
  if (o[0] === 'vecina') { son.cerrada(); decir(CODIGOS[o[2]] ?? 'Cerrada.', CODIGOS[o[2]] ? 2.5 : 1.5); if (o[2] === '404') E.toco404 ??= E.estilo; }
  if (o[0] === 'conmutador') { E.palanca = 0.001; son.palanca(); mision('Misión cumplida: la luz está encendida'); }
}
// Se cierra sola cuando ya la cruzaste y te apartas, o si te vas lejos sin cruzarla
function seAlejo(lx, ly) {
  const d = Math.hypot(lx, ly + 2.46), cruzo = (ly < -2.46) === (E.signo < 0);
  return d > (cruzo ? 1.3 : 2.8);
}
function jugar(dt) {
  E.asomo = Math.max(0, Math.min(1, (E.asomo ?? 0) + (E.asomar ? dt : -dt) / 0.9));
  if (E.asomar) { const l = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0); E.vista.x = Math.max(-0.5, Math.min(0.5, E.vista.x + l * 0.55 * dt)); if (teclas.has('s')) E.asomar = false; }
  if (E.asomo > 0) return;
  if (E.casc >= 0) avanzarCascada(dt);
  // caminar
  const r = (E.rumbo * Math.PI) / 180, f = (teclas.has('w') ? 1 : 0) - (teclas.has('s') ? 1 : 0), l = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0), n = Math.hypot(f, l);
  if (n) {
    const vel = (teclas.has('Shift') ? 3.2 : 1.9) / n, dx = (Math.sin(r) * f + Math.cos(r) * l) * vel * dt, dy = (Math.cos(r) * f - Math.sin(r) * l) * vel * dt;
    const partes = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.05)), x0 = E.x, y0 = E.y;
    let piso = E.piso;
    for (let i = 0; i < partes; i++) { const c = chocar([E.x + dx / partes, E.y + dy / partes], { lugar: E.lugar, espejo: E.espejo, abierta: E.puerta > 0.6 && !E.portazo }, E.piso); [E.x, E.y] = c.pos; piso = c.piso; E.piso = Math.max(E.piso, piso); }
    E.piso = piso; E.pasos += Math.hypot(E.x - x0, E.y - y0); if (E.pasos > 0.75) { E.pasos = 0; son.paso(); }
  }
  E.ojos += (E.piso + CUERPO.ojos - E.ojos) * Math.min(1, dt * 12);

  // puerta
  const [lx, ly] = local();
  if (E.lugar === 'inicio' && E.meta === 1 && E.puerta === 1 && seAlejo(lx, ly)) { E.meta = 0; E.salio = ly < -2.6; }
  if (E.lugar === 'fin' && E.meta === 1 && ly > -1.65) { E.meta = 0; E.portazo = true; }
  const antes = E.puerta, paso = dt / 0.65;
  // Se acerca a su meta y ahí se queda. Antes, ya abierta, retrocedía y volvía a abrir en cada cuadro
  if (E.puerta < E.meta) E.puerta = Math.min(E.meta, E.puerta + paso); else if (E.puerta > E.meta) E.puerta = Math.max(E.meta, E.puerta - paso);
  if (E.puerta !== antes) { sombrasSucias = true; if (E.puerta === 0) (E.portazo ? cambiarDeEpoca() : son.portazo()); }

  // Al doblar la esquina, con la puerta A cerrada y fuera de vista, el cuarto se muda a la B
  if (estilo() !== 'retro' && E.lugar === 'inicio' && E.salio && E.puerta === 0 && E.y < PASILLO.yS - 0.35) { E.lugar = 'fin'; E.espejo *= -1; E.salio = false; acomodarMundo(); }

  // indicios del conejo, una vez por vuelta
  const V = E.visto;
  if (CONEJO && !V.rendija && E.reloj > V.rendijaT && enCuarto()) { V.rendija = E.reloj; son.patas(0); }
  if (CONEJO && !V.sombra && !enCuarto() && E.x > 2.6 && E.y > PASILLO.yS) { V.sombra = E.reloj; son.patas(0.5); }
  if (CONEJO && !V.patas && E.y < -9.6 && E.lugar === 'fin') { V.patas = E.reloj; son.patas(0); }

  // conmutador
  if (E.palanca > 0) {
    E.palanca = Math.min(1, E.palanca + dt / 0.35);
    if (E.palanca === 1) { E.ola = Math.max(0, E.ola) + dt * (suave ? 0.9 : 1.6); if (E.ola > 7) { $('final').style.display = 'flex'; E.fase = 'fin'; mision(''); } }
  }
}
// La puerta acaba de cerrarse: en este instante, y solo en este, cambia el estilo.
// No brinca: un estilo se funde en el otro desde la puerta hacia la ventana, en unos 3 s (Joshua, 2026-12-27)
const MEZCLA = 3;
function cambiarDeEpoca() {
  son.portazo(0.35);
  E.x = FIN.x - E.x; E.y = FIN.y - E.y; E.rumbo += 180; E.lugar = 'inicio'; E.portazo = false; E.estilo = Math.min(2, E.estilo + 1); mision(MISION[E.estilo]); if (E.estilo === 2) { son.zumbar(true); decir('Volvió la luz.', 3); }
  E.visto = { rendijaT: E.reloj + 4 }; E.mez = 0; escribirLaptop(ERROR);
  acomodarMundo();
}

// ---------------------------------------------------------------- la cascada (Joshua, 2026-12-27): al usar otra vez la laptop, el binario sale de la pantalla.
// Corre en tiempo real y no te quita nada: caminas y miras a donde quieras mientras el cuarto cambia
const DURA = INTRO_CASCADA + 5.2;
function empezarCascada() { E.casc = 0; E.meta = 0; mision(''); decir('', 0); son.zumbar(false); son.cascada(true, DURA); }
function avanzarCascada(dt) {
  E.casc += dt; if (E.casc < DURA) return;
  E.casc = -1; E.estilo = 3; son.cascada(false); mision(MISION[3]);
}
// El reloj: 11:57, 11:58 y 11:59; en la última pasada ya está lleno. Se vuelve a pintar dos veces por segundo y solo desde el pasillo
const LLENO = [0.36, 0.66, 1];
function ponerReloj() {
  if (enCuarto() && E.puerta === 0) { E.relojN = null; return; } const n = `${E.estilo}/${Math.floor(E.reloj * 2)}`; if (n === E.relojN) return; if (!E.relojN) E.relojT0 = E.reloj; E.relojN = n;
  puerta404.visible = hay404();
  pasillo.reloj.pintar({ min: 57 + E.estilo, lleno: LLENO[E.estilo], t: E.reloj - E.relojT0 });
}

function indicios() {
  const p = pasillo, c = cuarto(), V = E.visto, prog = (t0, d) => (t0 ? (E.reloj - t0) / d : -1);
  if (c.patas) { const k = prog(V.rendija, 1.5); c.patas.visible = k >= 0 && k <= 1; c.patas.position.x = 0.5 - k; }
  if (estilo() === 'binario') return;
  const k = prog(V.sombra, 2.8); p.conejo.visible = k >= 0 && k <= 1;
  // la sombra dobla la esquina a brincos, hacia la salida
  if (p.conejo.visible) p.conejo.position.copy(v(PASILLO.x1 - 0.02, -3.0 - k * 5.4, 0.85 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.32));
  const q = prog(V.patas, 1.4); p.patas.visible = q >= 0 && q <= 1; p.patas.position.x = -0.4 + q * 0.8;
  ponerReloj();
}

function paso_(dt) {
  E.reloj += dt;
  luzCuarto(dt); bateria(dt); hackear(dt); if (E.fase === 'juego') jugar(dt);
  enfocar(dt);
  if (E.mez >= 0) { E.mez += dt; if (E.mez > MEZCLA) E.mez = -1; }
}

// ---------------------------------------------------------------- dibujo
let persianas = new Map();
function subirPersiana(k) {
  const c = cuarto(), raiz = c?.raiz; if (!raiz) return; if (!persianas.has(raiz)) persianas.set(raiz, raiz.children.find((o) => (o.userData.nombre ?? o.children[0]?.userData.nombre) === 'persiana') ?? null);
  const p = persianas.get(raiz); if (!p) return; const n = p.children.length;
  if (n < 5) { p.visible = k < 0.5; return; }
  p.children.forEach((t, i) => { t.userData.y0 ??= t.position.y; t.position.y = Math.max(t.userData.y0, t.userData.y0 + (2.11 - (n - 1 - i) * 0.005 - t.userData.y0) * k); });
}
function acomodarCamara() {
  window.asomoCiudad = { E, camara }; const a = E.asomo ?? 0, k = a * a * (3 - 2 * a); subirPersiana(k);
  if (k > 0) {
    // Al girar, la vista se cierra y la cámara se arrima al vidrio: así cada anuncio puede quedar de frente
    const s = Math.min(1, Math.abs(E.vista.r) / 26), f = 60 - 17 * s * s * (3 - 2 * s) - 5 * (E.mira ?? 0), medio = (Math.atan(Math.tan(f * Math.PI / 360) * camara.aspect) * 180) / Math.PI, tope = Math.max(8, Math.min((E.mira ?? 0) > 1 ? 40 : 28, 64.5 - medio)); if ((E.mira ?? 0) > 1 && E.vista.r < 0) E.vista.r += (-tope - E.vista.r) * 0.05; E.vista.r = Math.max(-tope, Math.min(tope, E.vista.r));
    const mez = (p, q) => p + (q - p) * k, giro = ((E.rumbo + 180) % 360 + 360) % 360 - 180, d = direccion(mez(giro, E.vista.r), mez(E.incl, E.vista.i)), x = mez(E.x, -0.02 * E.espejo + E.vista.x), y = mez(E.y, 2.13 + 0.2 * s), z = mez(E.ojos, 1.66);
    camara.fov = mez(68, f); camara.updateProjectionMatrix(); camara.position.copy(v(x, y, z)); camara.lookAt(v(x + d[0], y + d[1], z + d[2])); camara.updateMatrixWorld(true); return;
  }
  const d = direccion(E.rumbo, E.incl);
  camara.fov = fovCaminar(); camara.updateProjectionMatrix();
  camara.position.copy(v(E.x, E.y, E.ojos)); camara.lookAt(v(E.x + d[0], E.y + d[1], E.ojos + d[2])); camara.updateMatrixWorld(true);
}
let info = {}, marca = null, salida = null, bajoU = null;
const cono = new THREE.Frustum(), mx = new THREE.Matrix4();
const seVe = (o) => cono.setFromProjectionMatrix(mx.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse)).intersectsObject(o);
// Dentro del cuarto, gana el cuarto donde su puerta y la del pasillo casi se tocan; afuera, el pasillo
const sesgo = () => (enCuarto() ? -0.012 : 0.03);
// El pasillo, tal cual, encima de un cuarto ya compuesto: la profundidad del cuarto está en la pantalla
function encimaPasillo() { render.shadowMap.needsUpdate = false; render.render(escenaP, camara); }
function dibujar() {
  acomodarCamara(); indicios(); if (cuartos.bueno.voltearSilla(E.estilo > 0 || E.lugar === 'fin')) sombrasSucias = true;
  const c = cuarto(), nombre = estilo(), dentro = enCuarto(), verC = dentro || E.puerta > 0, verP = nombre !== 'binario' && (!dentro || E.puerta > 0), ang = -E.signo * E.puerta * 1.72;
  render.info.autoReset = false; render.info.reset(); pasillo.pivote.rotation.y = ang; E.bajo = null; if (E.estilo % 2 === 0 && !(E.casc >= 0)) E.quieta = E.reloj; if (!c.etapa) cuartos.bueno.tablero.grupo.visible = false;
  if (!verC) { render.setRenderTarget(null); render.clear(); encimaPasillo(); }
  else if (c.etapa) dibujarEtapa(c, dentro);
  else if (nombre === 'retro' && E.casc >= 0) dibujarEtapa(cuartos.binario, dentro, true);
  else if (nombre === 'retro' && E.mez >= 0) dibujarEtapa(cuartos.codigo, dentro);
  else if (nombre === 'retro') {
    c.energia(1, 1); marcarBateria(c); c.pivote.rotation.y = ang; c.alAbrir(E.puerta); c.raiz.userData.mirarCiudad?.(camara, E); c.animar(E.reloj);
    if (c.vigia && dentro && seVe(c.vigia)) vigia.mirar(render, E.reloj, c.pivote, E.puerta > 0 ? [escenaP, c.escena] : [escenaP], c.vigia);
    medirChica(); render.setRenderTarget(chica); render.clear(); render.shadowMap.needsUpdate = sombrasSucias; render.render(c.escena, camara); sombrasSucias = false; render.setRenderTarget(null);
    cuadro.material.uniforms.sesgo.value = sesgo(); render.clear(); render.render(escenaCuadro, camara);
  } else {
    c.energia(E.energia, E.pantalla); marcarBateria(c); c.pivote.rotation.y = ang; c.alAbrir(E.puerta); c.raiz?.userData.mirarCiudad?.(camara, E); c.animar(E.reloj);
    if (c.vigia && dentro && seVe(c.vigia)) vigia.mirar(render, E.reloj, c.pivote, E.puerta > 0 ? [escenaP, c.escena] : [escenaP], c.vigia);
    // Pasillo y cuarto se dibujan por separado con la misma profundidad: sus luces no se mezclan
    render.setRenderTarget(null); render.clear(); if (verP) encimaPasillo(); render.shadowMap.needsUpdate = sombrasSucias; render.render(c.escena, camara); sombrasSucias = false;
  }
  if (verC && verP && nombre !== 'bueno' && !salida) encimaPasillo();
  if (E.casc >= 0) cascada.dibujar(camara, E.casc, suave);
  info = { llamadas: render.info.render.calls, triangulos: render.info.render.triangles, verC, verP, estilo: nombre };
}
// Código y binario: el cuarto con luz da el color; etapas.js lo escribe
const LUZ_CODIGO = 0;  // en código sigue el apagón: la luz vuelve con el retro
function dibujarEtapa(c, dentro, cae = false) {
  const a = E.asomo ?? 0, codigo = c.etapa === 1, vuelve = codigo && estilo() === 'retro', x = Math.min(1, Math.max(0, E.mez / 2.4)), luz = vuelve ? x * x * (3 - 2 * x) : codigo ? LUZ_CODIGO : 1;  // vuelve: del código al retro, la luz sube poco a poco
  c.energia(luz, luz); marcarBateria(c); c.pivote.rotation.y = -E.signo * E.puerta * 1.72; c.alAbrir(E.puerta); c.subir(E.palanca); c.raiz.userData.mirarCiudad?.(camara, E); c.animar(E.quieta ?? 0);  // en código, cascada y binario la ciudad se queda quieta: ahí no se usa la ventana
  if (c.vigia && dentro && seVe(c.vigia)) vigia.mirar(render, E.reloj, c.pivote, E.puerta > 0 ? [escenaP, c.escena] : [escenaP], c.vigia);
  // qué hay bajo la mira: 10 veces por segundo basta
  if (codigo && dentro && E.mez < 0 && E.fase === 'juego') { const n = Math.floor(E.reloj * 10); if (n !== E.bajoN || PRUEBA) { E.bajoN = n; const p = camara.position, d = new THREE.Vector3(0, 0, -1).applyQuaternion(camara.quaternion); bajoU = etapas.apuntar([p.x, -p.z, p.y], [d.x, -d.z, d.y], false); } E.bajo = bajoU; }
  render.shadowMap.needsUpdate = sombrasSucias; sombrasSucias = false;
  marca?.('antes'); etapas.dibujar(camara, { marca, modo: c.etapa, onda: cae ? E.casc : -1, pix: cae || vuelve ? chica : null, mez: E.mez, alReves: vuelve, sesgo: sesgo(), cerrada: E.puerta === 0, ola: E.palanca === 1 ? E.ola : -1, t: E.reloj, suave, sube: a * a * (3 - 2 * a), mira: E.bajo && !['Plane', 'Wall', 'City', 'Image'].includes(E.bajo.o.tipo) ? E.bajo.o.i : -1 }, salida);
}
// Enfoque automático [PROPUESTA]: si te detienes a mirar un objeto clave, la vista se cierra sola y se acomoda.
// Al caminar o apartar la vista, se suelta. La pantallita de la mirilla, el disco perforado, el rack y su batería.
const CLAVES = [['pantallita', 0.11, 1.6, 20], ['disco_perforado', 0.02, 1.5, 24], ['rack', 0.6, 1.75, 34], ['pantalla_bateria', 0.05, 1.9, 20], ['laptop', 0.145, 1.6, 15, () => E.hack >= 0]].map(([n, alza, lejos, fov, si]) => { const c = COSAS.find((q) => q.nombre === n); return { n, x: c.x, y: c.y, z: (c.z ?? 0) + alza, lejos, fov, si }; }).concat({ n: 'reloj', ...RELOJ, lejos: 2.4, fov: 24, pasillo: true });
function enfocar(dt) {
  E.enfoque ??= 0; E.quieto ??= 0;
  let meta = 0;
  if (E.fase === 'juego' && !(E.asomo > 0) && E.estilo < 3 && !(E.casc >= 0) && !['w', 'a', 's', 'd'].some((k) => teclas.has(k))) for (const c of CLAVES) {
    if (!!c.pasillo === enCuarto() || c.si && !c.si()) continue; const [x, y] = c.pasillo ? [c.x, c.y] : aMundo([c.x, c.y]), dx = x - E.x, dy = y - E.y, d = Math.hypot(dx, dy); if (d > c.lejos) continue;
    const gr = ((Math.atan2(dx, dy) * 180 / Math.PI - E.rumbo) % 360 + 540) % 360 - 180, gi = Math.atan2(c.z - E.ojos, d) * 180 / Math.PI - E.incl, a = Math.hypot(gr, gi);
    if (a > (c.si ? 40 : E.enfoque > 0.05 ? 11 : 8)) continue;
    meta = 1; E.clave = c; E.quieto += dt;
    if (E.quieto > 0.35) { const s = Math.min(1, dt * 1.6); E.rumbo += gr * s; E.incl += gi * s; }  // se acomoda despacio; el ratón siempre gana
  }
  if (!meta) E.quieto = 0;
  const v0 = meta && E.quieto > 0.35 ? 1 : 0; E.enfoque += (v0 - E.enfoque) * Math.min(1, dt * (v0 ? 2 : 4)); if (E.enfoque < 0.002) E.enfoque = 0;
}
const fovCaminar = () => { const k = E.enfoque ?? 0; return k ? 68 + (E.clave.fov - 68) * k : 68; };
function textos() {
  const o = objetivo(); $('accion').textContent = o && !(E.enfoque > 0.3) ? o[1] : '';
  if (E.reloj > (E.mensajeHasta ?? 0)) $('mensaje').textContent = '';
  mostrar(E.bajo, E.fase === 'juego' && estilo() === 'codigo' && !(E.mez >= 0) && enCuarto() && !(E.asomo > 0));
  $('mira').style.display = E.fase === 'juego' ? 'block' : 'none';
}
// Retro: un tercio de la resolución; en la ventana, la mitad, para que los mensajes se lean
function medirChica() { const lh = Math.round(innerHeight / (E.asomo > 0 ? 2 : 3)), lw = Math.max(1, Math.round((lh * innerWidth) / innerHeight)); if (chica.width === lw && chica.height === lh) return; chica.setSize(lw, lh); cuadro.material.uniforms.tam.value.set(lw, lh); }
function acomodar() {
  const w = innerWidth, h = innerHeight; render.setPixelRatio(1); render.setSize(w, h, false); camara.aspect = w / h;
  medirChica(); etapas?.medida(w, h);
}
addEventListener('resize', acomodar); acomodar();

// ---------------------------------------------------------------- controles
const tecla = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
addEventListener('keydown', (e) => {
  const k = tecla(e); if (e.ctrlKey || e.metaKey) return;
  if (E.fase === 'espera') { if (k === 'Enter' || k === ' ') { e.preventDefault(); iniciar(); } return; }
  if (!e.repeat) {
    if (k >= '0' && k <= '9' && k.length === 1) { irA(Number(k)); return; }
    if (k === 'e') usar();
    if (k === 'l') cortar();
    if (k === 'g') { suave = !suave; pintarAyuda(); }
    if (k === 'm') son.silenciar();
    if (k === 'h') $('ayuda').classList.toggle('oculto');
  }
  teclas.add(k);
});
addEventListener('keyup', (e) => teclas.delete(tecla(e))); addEventListener('blur', () => teclas.clear());
addEventListener('mousemove', (e) => { if (document.pointerLockElement && E.asomar) { E.vista.r = Math.max(-40, Math.min(40, E.vista.r + e.movementX * 0.06)); E.vista.i = Math.max(-14, Math.min(14, E.vista.i - e.movementY * 0.05)); return; } if (E.asomo > 0) return; if (document.pointerLockElement ) { const q = 0.11 * fovCaminar() / 68; E.rumbo += e.movementX * q; E.incl = Math.max(-85, Math.min(85, E.incl - e.movementY * q)); } });
function iniciar() { son.encender(); $('portada').style.display = 'none'; $('escena').requestPointerLock?.()?.catch?.(() => {}); saltar(Number(Q.get('salto') ?? 1)); }
$('portada').addEventListener('click', (e) => { if (e.target.id !== 'suave' && !e.target.closest('label') && E.fase === 'espera' && window.listo) iniciar(); });
$('escena').addEventListener('click', () => $('escena').requestPointerLock?.()?.catch?.(() => {}));
$('suave').checked = suave; $('suave').addEventListener('change', (e) => { suave = e.target.checked; pintarAyuda(); });
let ms = 0;
function pintarAyuda() { $('ayuda').textContent = `WASD caminar · ratón mirar · Shift rápido · E usar\n1 luces encendidas · 2 apagón\n3 pasillo · 4 código · 5 pasillo, 2ª vez · 6 retro con luz · 7 pasillo, 3ª vez · 8 cascada · 9 binario\nG destellos: ${suave ? 'reducidos' : 'normales'} · M sonido · H ocultar · ${ms.toFixed(1)} ms entre cuadros`; $('suave').checked = suave; }

// ---------------------------------------------------------------- arranque
await cargar();
vigia.estrenar(cuartos.bueno.vigia); cuartos.bueno.pantalla.emissiveMap = texL; escribirLaptop(ERROR);
acomodarMundo();
$('carga').textContent = 'Escribiendo el cuarto en código y binario...'; await respiro(); escribirEtapas(); escribirLaptop(INICIO);
// Se dibuja todo una vez para compilar antes de jugar. Con 0.5 conviven las luces de día y la luna, como en el parpadeo
E.mez = -1; for (const i of [0, 1, 2, 3]) { E.estilo = i; E.puerta = 0.5; for (const k of i ? [1] : [1, 0.5, 0]) { E.energia = E.pantalla = k; sombrasSucias = true; dibujar(); } } E.estilo = 2; E.puerta = 0; E.casc = 1.5; dibujar(); E.casc = -1; E.energia = E.pantalla = 1; E.estilo = 0; E.puerta = 0; sombrasSucias = true;
// La foto del cuarto que reflejan los monitores, con luz y a oscuras. Va después del primer dibujo: antes, la cara que da a la puerta sale negra
dibujar(); for (const [k, n] of [[1, 'dia'], [0, 'noche']]) { cuartos.bueno.energia(k, k); cuartos.bueno.bateria(k ? null : 3, false); render.shadowMap.needsUpdate = true; render.setRenderTarget(null); fotografiar(render, cuartos.bueno.escena, n); } sombrasSucias = true;
pintarAyuda(); $('carga').textContent = 'Clic o Enter para empezar'; window.listo = true;

window.estado = () => ({ ...E, bajo: E.bajo?.o.id, clave: E.clave?.n, ms, estilo: estilo() });
let ultimo = performance.now(), cuenta = 0;
function ciclo(a) {
  const dt = Math.min(0.1, (a - ultimo) / 1000); ms += ((a - ultimo) - ms) * 0.05; ultimo = a;
  if (E.fase !== 'espera') { paso_(dt); dibujar(); textos(); if (++cuenta % 30 === 0) pintarAyuda(); }
  requestAnimationFrame(ciclo);
}
// Prueba: lee de la imagen qué letra quedó en cada celda visible: [cosa, renglón, columna, bit, se lee]
function leerLetras(modo) {
  const w = innerWidth, h = innerHeight, r = new THREE.WebGLRenderTarget(w, h), px = new Uint8Array(w * h * 4), U = etapas.uniformes; acomodarCamara(); U.crudo.value = 1; etapas.dibujar(camara, { modo, t: E.reloj, sube: 0 }, r); render.readRenderTargetPixels(r, 0, 0, w, h, px); U.crudo.value = 0; render.setRenderTarget(null); r.dispose();
  const m = new Map(); for (let i = 0; i < px.length; i += 4) { const b = px[i + 3]; if (b === 0 || b === 255) continue; const k = `${px[i + 2] - 1}/${px[i + 1]}/${px[i]}`, q = b - 1; m.set(k, [(q & 2) > 0, q & 1, (m.get(k)?.[2] ?? 0) + 1]); } return [...m].map(([k, q]) => [...k.split('/').map(Number), q[1], q[0], q[2]]);
}
if (!PRUEBA) requestAnimationFrame(ciclo);
else {
  const gl = render.getContext(), px = new Uint8Array(4);
  window.prueba = {
    render, camara, E, cuartos, cortar, saltar, iniciar, usar, teclas, FIN, etapas: () => etapas, mover: acomodarCamara, leer: (modo) => leerLetras(modo), medidasTexto,
    suave: (x) => { suave = x; }, objetivo, local, info: () => info, holgura: () => holgura([E.x, E.y], E),
    avanzar(s, dt = 1 / 60) { for (let t = 0; t < s - 1e-9; t += dt) paso_(dt); dibujar(); textos(); },
    dibujar() { dibujar(); textos(); }, minutos, salida: (r) => { salida = r; }, guion: GUION, dura: DURA,
    // Tiempo real del cuadro: se espera a que la GPU termine leyendo un píxel
    medir(n = 60) { const r = []; for (let i = 0; i < n + 10; i++) { const a = performance.now(); paso_(1 / 60); dibujar(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i >= 10) r.push(performance.now() - a); } r.sort((a, b) => a - b); return { mediana: r[n >> 1], p95: r[Math.floor(n * 0.95)], max: r[n - 1], ...info }; },
    // Reparte el tiempo de una etapa: se espera a la GPU después de cada paso
    partes(n = 25) { const s = {}; let a; const fin = () => { const f = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, f); }; marca = (k) => { fin(); const b = performance.now(); (s[k] ??= []).push(b - a); a = b; }; for (let i = 0; i < n; i++) { paso_(1 / 60); fin(); a = performance.now(); dibujar(); } marca = null; return Object.fromEntries(Object.entries(s).map(([k, l]) => [k, +l.sort((x, y) => x - y)[l.length >> 1].toFixed(1)])); },
    gpu: () => { const x = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER); },
    alcanzable(meta, abierta = true) {  // inunda el espacio con el mismo choque del jugador
      const m = { lugar: E.lugar, espejo: E.espejo, abierta }, P = 0.1, cl = (x, y) => `${Math.round(x / P)},${Math.round(y / P)}`, cola = [[E.x, E.y]], ya = new Set([cl(E.x, E.y)]); let mejor = 99;
      while (cola.length) { const [x, y] = cola.pop(); mejor = Math.min(mejor, Math.hypot(x - meta[0], y - meta[1])); for (const [a, b] of [[P, 0], [-P, 0], [0, P], [0, -P]]) { const c = chocar([x + a, y + b], m, 0).pos, k = cl(...c); if (!ya.has(k) && ya.size < 60000) { ya.add(k); cola.push(c); } } }
      return { mejor, celdas: ya.size };
    },
  };
}
