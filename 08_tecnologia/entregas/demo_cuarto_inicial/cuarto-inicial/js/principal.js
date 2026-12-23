// Arranque del boceto.
// Parámetros de la dirección: ?cam=entrada|escritorio|lineas|planta  &calco=0..1
//   &lineas=1  &limpio=1 (sin textos encima)  &estilo=gris|realista|pintado  &exp=1
//   &t=segundos  congela la lluvia en ese instante (las capturas usan uno fijo)
//   &rayo=segundos  con &t: el rayo cayó hace tantos segundos (negativo: todavía no cae)
//   &sombrarayo=0  el rayo sin sombra, como con la calidad baja del motor
import * as THREE from '../libs/three.module.js';
import { construir, CAPA_TECHO, imagenesPendientes } from '../escena/construir.js';
import { ponerLuces } from './luces.js';
import { RAYO } from '../escena/datos.js';
import { Vista, CAMARAS } from './camaras.js';
import { cargarImagen, aspectoRef, dibujarCalco, Lineas, dibujarPlanta } from './herramientas.js';

const parametros = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const caja = $('vista'), lienzo = $('escena'), calco = $('calco'), hud = $('hud'), leyenda = $('leyenda'), planta = $('planta');

const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: true });
render.setPixelRatio(1);
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = Number(parametros.get('exp') ?? 1);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x000000);

const ESTILOS = ['realista', 'pintado', 'gris'];
let estilo = ESTILOS.includes(parametros.get('estilo')) ? parametros.get('estilo') : 'realista';
let cuarto, luces, lineas;
const tFijo = parametros.has('t') ? Number(parametros.get('t')) : null;
let tAhora = tFijo ?? 0;
function armar() {
  if (cuarto) escena.remove(cuarto);
  if (luces) escena.remove(luces);
  cuarto = construir(estilo, { sombraRayo: parametros.get('sombrarayo') !== '0' });
  if (parametros.has('rayo')) cuarto.userData.disparar?.((tFijo ?? 0) - Number(parametros.get('rayo')));
  escena.add(cuarto);
  luces = ponerLuces(escena, estilo);
  lineas = new Lineas(cuarto);
}
armar();
const vista = new Vista();
let refImg = null;
let opacidadCalco = Number(parametros.get('calco') ?? 0);
let mensaje = '';

async function elegir(nombre) {
  vista.elegir(nombre);
  const cam = vista.camara;
  // La planta no ve lo que cuelga del techo
  if (vista.def.orto) cam.layers.disable(CAPA_TECHO); else cam.layers.enable(CAPA_TECHO);
  refImg = vista.def.ref ? await cargarImagen(vista.def.ref) : null;  // las vistas de prueba no tienen referencia
  acomodar();
}

// La escena toma la proporción de su referencia, para que el calco coincida.
function acomodar() {
  const asp = refImg ? aspectoRef(refImg, vista.def) : 16 / 9;
  let w = innerWidth, h = Math.round(w / asp);
  if (h > innerHeight) { h = innerHeight; w = Math.round(h * asp); }
  Object.assign(caja.style, { width: `${w}px`, height: `${h}px`, left: `${(innerWidth - w) >> 1}px`, top: `${(innerHeight - h) >> 1}px` });
  render.setSize(w, h, false);
  calco.width = w; calco.height = h;
  if (refImg) dibujarCalco(calco, refImg, vista.def);
}

function pintarTextos() {
  calco.style.opacity = opacidadCalco;
  if (parametros.get('limpio') === '1') {
    hud.style.display = leyenda.style.display = planta.style.display = 'none';
    return;
  }
  hud.textContent =
    `${vista.texto()}\n` +
    `1-7 vista · Espacio rayo · WASD QE mover · flechas girar · +/- fov · Shift fino\n` +
    `T estilo: ${estilo} · R calco (${Math.round(opacidadCalco * 100)} %) · L o F1 líneas · P copiar cámara · H ocultar` +
    (mensaje ? `\n${mensaje}` : '');
  leyenda.style.display = lineas.activo ? 'block' : 'none';
  leyenda.innerHTML = lineas.leyenda();
  dibujarPlanta(planta, vista);
}

const teclas = new Set();
const NOMBRES = Object.keys(CAMARAS);
addEventListener('keydown', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (e.key === RAYO.tecla) { e.preventDefault(); cuarto.userData.disparar?.(tAhora); return; }
  if (k === 'F1' || k === 'l') { e.preventDefault(); lineas.poner(!lineas.activo); return; }
  if (k === 'r') { opacidadCalco = opacidadCalco > 0 ? 0 : 0.5; return; }
  if (k === 't') { estilo = ESTILOS[(ESTILOS.indexOf(estilo) + 1) % ESTILOS.length]; const a = lineas.activo; armar(); lineas.poner(a); return; }
  if (k === 'h') { hud.classList.toggle('oculto'); planta.classList.toggle('oculto'); return; }
  if (k === 'p') {
    const t = vista.comoDatos();
    console.log(t);
    navigator.clipboard?.writeText(t).catch(() => {});
    mensaje = `copiado: ${t}`;
    return;
  }
  if (k >= '1' && k <= String(NOMBRES.length)) { elegir(NOMBRES[Number(k) - 1]); return; }
  teclas.add(k === '=' ? '+' : k);
  if (e.key === 'Shift') teclas.add('Shift');
});
addEventListener('keyup', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  teclas.delete(k === '=' ? '+' : k);
  if (e.key === 'Shift') teclas.delete('Shift');
});
addEventListener('blur', () => teclas.clear());
addEventListener('resize', acomodar);

// Arrastrar con el ratón también gira
let arrastre = null;
caja.addEventListener('pointerdown', (e) => { arrastre = [e.clientX, e.clientY]; caja.setPointerCapture(e.pointerId); });
caja.addEventListener('pointerup', () => { arrastre = null; });
caja.addEventListener('pointermove', (e) => {
  if (!arrastre || vista.def.orto) return;
  vista.rumbo += (e.clientX - arrastre[0]) * 0.15;
  vista.inclinacion -= (e.clientY - arrastre[1]) * 0.15;
  arrastre = [e.clientX, e.clientY];
});

let antes = performance.now(), cuadros = 0;
function ciclo(ahora) {
  const dt = Math.min(0.1, (ahora - antes) / 1000);
  antes = ahora;
  tAhora = tFijo ?? ahora / 1000;
  cuarto.userData.animar?.(tAhora);
  vista.mover(teclas, dt);
  vista.aplicar(render.domElement.width / render.domElement.height);
  render.render(escena, vista.camara);
  pintarTextos();
  if (imagenesPendientes === 0 && ++cuadros === 3) window.listo = true;  // para las capturas
  requestAnimationFrame(ciclo);
}

if (parametros.get('lineas') === '1') lineas.poner(true);
await elegir(parametros.get('cam') in CAMARAS ? parametros.get('cam') : 'entrada');
requestAnimationFrame(ciclo);
