// Arma la escena a partir de datos.js.
// estilo: 'gris' (cajas, para medir), 'realista' o 'pintado' (con materiales).
// Cada malla lleva userData.clase y userData.nombre, para el modo de líneas.
import * as THREE from '../libs/three.module.js';
import { CUARTO, VENTANA, COSAS, CIUDAD } from './datos.js';
import { DATOS_CIUDAD } from './ciudad_datos.js';
import { crearVida } from '../js/ciudad/vida.js';
import { v, GRADOS } from '../js/unidades.js';
import { MATERIALES, textura } from '../js/texturas.js';
import { modeloDe } from './modelos.js';
import { crearLluvia } from '../js/lluvia.js';
import { crearRayo } from '../js/rayo.js';

// Capa 1: lo que cuelga del techo. La vista de planta no la dibuja.
export const CAPA_TECHO = 1;

const GRIS = {
  muro: 0x8a8a92, piso_techo: 0x5c5c64, solido: 0xb4b4b8, piezas: 0xa8b4a8,
  malla: 0xb0a8b8, plano_pared: 0x9c94a8, plano_piso: 0x8c9ca4, sprite: 0xd0c890, ventana: 0x141c30,
};

// Qué material lleva cada cosa cuando no es gris
const MATERIAL_DE = {
  piso: 'piso', techo: 'techo', muro: 'muro', muro_este: 'ladrillo',
  escritorio: 'piso', viga_norte: 'piso', viga_sur: 'piso', cabecera_caja: 'piso',
  rack: 'metal', estanteria: 'metal', ducto: 'metal', router: 'metal', radiador: 'metal', cama: 'tela',
};
const TINTE = { rack: '#3a3d48', router: '#2a2c34', escritorio: '#c89870', viga_norte: '#8a6a50', viga_sur: '#8a6a50', cabecera_caja: '#9a7a60', radiador: '#d8d8e0' };
const COLOR = {
  crt_verde: '#b9b2a0', crt_ambar: '#3a3a40', laptop: '#4a5068', monitor_vertical: '#16161c', monitor_ip: '#16161c',
  silla_root: '#2a2238', torre_pc: '#1c1c24', bote_basura: '#7a7d84', caja_radio: '#8a6a48',
  lampara_escritorio: '#9a9aa4', ventilador: '#3a3440', lampara_techo: '#d8dcff', cerrojos: '#b8a66a', mirilla: '#c8b880',
  tapete: '#3a2350', teclado_suelo: '#1a1a22', pcb_1: '#1f6b3a', pcb_2: '#1f6b3a', pcb_3: '#1f6b3a',
  pcb_escritorio_1: '#1f6b3a', pcb_escritorio_2: '#1f6b3a',
  puerta: '#4a3a34', persiana: '#4a4456',
};
// Pantallas: la cara del frente brilla (la +z local de la caja mira al sur del motor)
const PANTALLA = { crt_verde: '#39ff7a', crt_ambar: '#ffb030', laptop: '#7aa0ff', monitor_ip: '#3ce0ff', monitor_vertical: '#e8e0ff' };
const BRILLO_EXTRA = { luz_bajo_puerta: '#ffb060', lampara_techo: '#a8b4ff' };

function marcar(obj, clase, nombre, techo = false) {
  obj.userData.clase = clase;
  obj.userData.nombre = nombre;
  obj.traverse((o) => {
    if (techo) o.layers.set(CAPA_TECHO);
    if (o.isMesh) { o.castShadow = !o.userData.adorno; o.receiveShadow = true; o.userData.clase = clase; o.userData.nombre = nombre; }
  });
  return obj;
}

// Material con textura a escala real. 'metros' de la textura; las UV de las formas de
// pared ya vienen en metros, las de cajas y planos van de 0 a 1 (se pasa el tamaño).
function materialTextura(clave, estilo, tamano = null, tinte = null) {
  const M = MATERIALES[clave], t = textura(clave, estilo);
  const mapa = new THREE.CanvasTexture(t.color);
  mapa.colorSpace = THREE.SRGBColorSpace;
  mapa.wrapS = mapa.wrapT = THREE.RepeatWrapping;
  mapa.anisotropy = 8;
  const rep = tamano ? [tamano[0] / M.metros, tamano[1] / M.metros] : [1 / M.metros, 1 / M.metros];
  mapa.repeat.set(...rep);
  const p = { map: mapa, roughness: M.aspereza, metalness: M.metal ?? 0 };
  if (estilo === 'realista') {
    const relieve = new THREE.CanvasTexture(t.altura);
    relieve.wrapS = relieve.wrapT = THREE.RepeatWrapping;
    relieve.repeat.set(...rep);
    p.bumpMap = relieve;
    p.bumpScale = 1.5;
  }
  if (tinte) p.color = new THREE.Color(tinte);
  return new THREE.MeshStandardMaterial(p);
}

function materialPara(nombre, clase, estilo, tamano) {
  if (estilo === 'gris') return new THREE.MeshStandardMaterial({ color: GRIS[clase], roughness: 1 });
  const clave = MATERIAL_DE[nombre];
  if (clave) return materialTextura(clave, estilo, tamano, TINTE[nombre]);
  const brillo = BRILLO_EXTRA[nombre];
  return new THREE.MeshStandardMaterial({
    color: COLOR[nombre] ?? '#55525e', roughness: 0.6, metalness: 0.1,
    emissive: brillo ?? '#000000', emissiveIntensity: brillo ? 0.6 : 0,
  });
}

// Una pared vista desde adentro. 's' corre a lo largo de la pared y 'z' hacia arriba.
// norte: s = x   sur: s = -x   oeste: s = y   este: s = -y
const LADOS = {
  norte: { rot: 0, pos: (m, d) => new THREE.Vector3(0, 0, -m + d), s: (u) => u },
  sur: { rot: Math.PI, pos: (m, d) => new THREE.Vector3(0, 0, m - d), s: (u) => -u },
  oeste: { rot: Math.PI / 2, pos: (m, d) => new THREE.Vector3(-m + d, 0, 0), s: (u) => u },
  este: { rot: -Math.PI / 2, pos: (m, d) => new THREE.Vector3(m - d, 0, 0), s: (u) => -u },
};

function rectanguloPared(lado, u0, u1, z0, z1, separacion, huecos = []) {
  const L = LADOS[lado];
  const a = L.s(u0), b = L.s(u1);
  const s0 = Math.min(a, b), s1 = Math.max(a, b);
  const forma = new THREE.Shape();
  forma.moveTo(s0, z0); forma.lineTo(s1, z0); forma.lineTo(s1, z1); forma.lineTo(s0, z1); forma.closePath();
  for (const h of huecos) {
    const ha = L.s(h.u0), hb = L.s(h.u1);
    const h0 = Math.max(Math.min(ha, hb), s0), h1 = Math.min(Math.max(ha, hb), s1);
    if (h1 <= h0) continue;
    const p = new THREE.Path();
    p.moveTo(h0, h.z0); p.lineTo(h0, h.z1); p.lineTo(h1, h.z1); p.lineTo(h1, h.z0); p.closePath();
    forma.holes.push(p);
  }
  const malla = new THREE.Mesh(new THREE.ShapeGeometry(forma));
  malla.rotation.y = L.rot;
  malla.position.copy(L.pos(CUARTO.mitad, separacion));
  malla.userData.limites = { s0, s1, z0, z1 };
  return malla;
}

// Una imagen que cubre el plano sin deformarse (recorta lo que sobra).
function imagenCubriendo(ruta, limites, brillo) {
  const tex = new THREE.TextureLoader().load(ruta, (t) => {
    const W = limites.s1 - limites.s0, H = limites.z1 - limites.z0;
    const aImg = t.image.width / t.image.height, aPlano = W / H;
    let fx = 1, fy = 1;
    if (aImg > aPlano) fx = aPlano / aImg; else fy = aImg / aPlano;
    t.repeat.set(fx / W, fy / H);
    t.offset.set((1 - fx) / 2 - (limites.s0 * fx) / W, (1 - fy) / 2 - (limites.z0 * fy) / H);
    t.needsUpdate = true;
    imagenesPendientes--;
  });
  imagenesPendientes++;
  tex.colorSpace = THREE.SRGBColorSpace;
  // ENT-009: sin luces ni mapeo de tono, para que el mural dé el mismo color en todas las vueltas
  return new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(brillo, brillo, brillo), toneMapped: false });
}
export let imagenesPendientes = 0;

function caja(c, estilo) {
  const g = new THREE.BoxGeometry(c.ancho, c.alto, c.largo);
  let mat = materialPara(c.nombre, c.clase, estilo, [Math.max(c.ancho, c.largo), Math.max(c.alto, c.largo)]);
  if (estilo !== 'gris' && c.brilla) mat = new THREE.MeshStandardMaterial({ color: c.brilla, emissive: c.brilla, emissiveIntensity: 1.2 });
  if (estilo !== 'gris' && PANTALLA[c.nombre]) {
    const pantalla = new THREE.MeshStandardMaterial({ color: '#000000', emissive: PANTALLA[c.nombre], emissiveIntensity: 0.8, roughness: 0.2 });
    mat = [mat, mat, mat, mat, pantalla, mat];
  }
  const m = new THREE.Mesh(g, mat);
  m.position.copy(v(c.x, c.y, (c.z ?? 0) + c.alto / 2));
  m.rotation.y = (c.giro ?? 0) * GRADOS;
  return m;
}

// Persiana de tablillas con volumen; el giro sale de datos.js (inclinacion).
function persiana(c, estilo) {
  const grupo = new THREE.Group();
  const mat = materialPara(c.nombre, c.clase, estilo);
  const paso = 0.045, n = Math.floor(c.alto / paso);
  for (let i = 0; i < n; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(c.ancho, 0.004, 0.04), mat);
    t.position.copy(v(c.x, c.y, c.z + (i + 0.5) * paso));
    t.rotation.x = c.inclinacion * GRADOS;  // el borde de adentro abajo: desde la silla se ve la ciudad
    marcar(t, c.clase, c.nombre);
    grupo.add(t);
  }
  return grupo;
}

function planoPiso(c, estilo) {
  const grupo = new THREE.Group();
  let mat = materialPara(c.nombre, c.clase, estilo, [c.ancho, c.largo]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(c.ancho, c.largo), mat);
  m.rotation.x = -Math.PI / 2;
  grupo.add(m);
  grupo.position.copy(v(c.x, c.y, (c.z ?? 0) + 0.004));
  grupo.rotation.y = (c.giro ?? 0) * GRADOS;
  marcar(m, c.clase, c.nombre);
  return grupo;
}

function sprite(c) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ color: GRIS.sprite }));
  s.scale.set(c.ancho, c.alto, 1);
  s.position.copy(v(c.x, c.y, (c.z ?? 0) + c.alto / 2));
  return s;
}

// opciones.sombraRayo: false = el rayo sin sombra (como con la calidad baja del motor).
const CAPAS_CARGADAS = {};
export function construir(estilo = 'gris', opciones = {}) {
  const raiz = new THREE.Group();
  const m = CUARTO.mitad;

  const piso = new THREE.Mesh(new THREE.PlaneGeometry(2 * m, 2 * m), materialPara('piso', 'piso_techo', estilo, [2 * m, 2 * m]));
  piso.rotation.x = -Math.PI / 2;
  raiz.add(marcar(piso, 'piso_techo', 'piso'));
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(2 * m, 2 * m), materialPara('techo', 'piso_techo', estilo, [2 * m, 2 * m]));
  techo.rotation.x = Math.PI / 2;
  techo.position.y = CUARTO.techo;
  raiz.add(marcar(techo, 'piso_techo', 'techo', true));

  // Ocho muros: dos por lado, de 2.4 m
  const hueco = { u0: VENTANA.u0, u1: VENTANA.u1, z0: VENTANA.z0, z1: VENTANA.z1 };
  for (const lado of ['norte', 'sur', 'oeste', 'este']) {
    for (const [u0, u1] of [[-m, 0], [0, m]]) {
      const huecos = lado === VENTANA.pared ? [hueco] : [];
      if (lado === 'sur') {  // ENT-009: hueco real para la puerta (0.9 x 2.1 m)
        const n = u0 < 0 ? 1 : 2, mat = materialPara('muro', 'muro', estilo);
        for (const [a, b, z0] of [u0 < 0 ? [-m, -0.45, 0] : [0.45, m, 0], u0 < 0 ? [-0.45, 0, 2.1] : [0, 0.45, 2.1]]) {
          const parte = rectanguloPared('sur', a, b, z0, CUARTO.techo, 0);
          parte.material = mat;
          raiz.add(marcar(parte, 'muro', `muro_sur_${n}`));
        }
        continue;
      }
      const muro = rectanguloPared(lado, u0, u1, CUARTO.piso, CUARTO.techo, 0, huecos);
      muro.material = materialPara(lado === 'este' ? 'muro_este' : 'muro', 'muro', estilo);
      raiz.add(marcar(muro, 'muro', `muro_${lado}_${u0 < 0 ? 1 : 2}`));
    }
  }

  // Lo que se ve por la ventana: en gris, un plano; con materiales, las capas de la ciudad
  if (estilo !== 'gris') {
    const cargador = new THREE.TextureLoader(), capasCiudad = [];
    for (const capa of CIUDAD.capas) {
      // Las tres versiones del cuarto usan la misma imagen: se carga una sola vez
      const tex = (CAPAS_CARGADAS[capa.nombre] ??= (imagenesPendientes++, cargador.load(`ciudad/${capa.nombre}.png`, () => imagenesPendientes--, undefined, () => { imagenesPendientes--; console.error(`Falta ciudad/${capa.nombre}.png: corre «node herramientas/ciudad.mjs pintar»`); })));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const plano = new THREE.Mesh(new THREE.PlaneGeometry(capa.ancho, capa.z1 - capa.z0),
        new THREE.MeshBasicMaterial({ map: tex, transparent: capa.nombre !== 'cielo', depthWrite: false }));
      plano.position.copy(v(0, m + capa.d, (capa.z0 + capa.z1) / 2));
      plano.renderOrder = -capa.d;
      plano.userData = { clase: 'ventana', nombre: `ciudad_${capa.nombre}` };
      raiz.add(plano);
      capasCiudad.push(plano);
    }
    const lluvia = crearLluvia();
    raiz.add(lluvia.grupo);
    const rayo = crearRayo({ capas: [...capasCiudad, ...lluvia.grupo.children], sombra: opciones.sombraRayo !== false });
    raiz.add(rayo.grupo);
    // principal.js las llama: animar en cada cuadro con el tiempo; disparar con la tecla del rayo
    const vida = crearVida(raiz, DATOS_CIUDAD);
    raiz.userData.animar = (t) => { lluvia.animar(t); rayo.animar(t); vida(t); };
    raiz.userData.disparar = rayo.disparar;
  }
  if (estilo === 'gris') {
  const afuera = new THREE.Mesh(new THREE.PlaneGeometry(VENTANA.u1 - VENTANA.u0 + 0.6, VENTANA.z1 - VENTANA.z0 + 0.6),
    estilo === 'gris' ? new THREE.MeshStandardMaterial({ color: GRIS.ventana }) : new THREE.MeshBasicMaterial({ color: '#1c2550' }));
  afuera.position.copy(v((VENTANA.u0 + VENTANA.u1) / 2, m + 0.4, (VENTANA.z0 + VENTANA.z1) / 2));
  raiz.add(marcar(afuera, 'ventana', 'afuera'));
  }

  for (const c of COSAS) {
    const modelo = estilo !== 'gris' && modeloDe(c.nombre);
    if (modelo) {
      const g = modelo(c);
      if (c.clase === 'plano_pared') {  // por ahora solo la puerta, en la pared sur
        g.position.copy(v((c.u0 + c.u1) / 2, -m, c.z0));
        g.rotation.y = Math.PI;
      } else {
        g.position.copy(v(c.x, c.y, c.z ?? 0));
        g.rotation.y = (c.giro ?? 0) * GRADOS;
      }
      raiz.add(marcar(g, c.clase, c.nombre, c.techo));
      continue;
    }
    let obj;
    if (c.clase === 'plano_pared') {
      obj = rectanguloPared(c.pared, c.u0, c.u1, c.z0, c.z1, 0.01);
      obj.material = estilo !== 'gris' && c.nombre === 'mural_ojo'
        ? imagenCubriendo('referencias/08-mural-ojo-alado.jpg', obj.userData.limites, 0.45)
        : materialPara(c.nombre, c.clase, estilo);
    } else if (c.clase === 'plano_piso') {
      raiz.add(planoPiso(c, estilo));
      continue;
    } else if (c.forma === 'persiana') {
      raiz.add(persiana(c, estilo));
      continue;
    } else if (c.clase === 'sprite') {
      obj = sprite(c);
    } else {
      obj = caja(c, estilo);
    }
    raiz.add(marcar(obj, c.clase, c.nombre, c.techo));
  }
  return raiz;
}
