// Escribe ficha-tecnica.md a partir de escena/datos.js, y revisa si un cuerpo cabe.
//   node herramientas/ficha.mjs            escribe la ficha
//   node herramientas/ficha.mjs --control  la revisión de medidas debe fallar a propósito
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CUARTO, VENTANA, COSAS, CUERPO } from '../escena/datos.js';
import { RAIZ } from './servidor.mjs';

const G = Math.PI / 180;
const M = CUARTO.mitad;

// --- Qué estorba a un cuerpo que camina: lo que está en el piso y pasa del escalón.
// Solo se pisa lo marcado como pisable que mide hasta el escalón (usuario: solo la cama).
// Lo que empieza arriba de 1.7 m no se toca.
export function estorbos(cosas) {
  return cosas.filter((c) => ['solido', 'piezas'].includes(c.clase)
    && (c.z ?? 0) < CUERPO.alto && ((c.z ?? 0) + c.alto > CUERPO.escalon || !c.pisable));
}

// Distancia de un punto a un rectángulo girado (0 si está adentro).
function distanciaCaja(px, py, c) {
  const g = -(c.giro ?? 0) * G, dx = px - c.x, dy = py - c.y;
  const u = dx * Math.cos(g) - dy * Math.sin(g), w = dx * Math.sin(g) + dy * Math.cos(g);
  const ex = Math.max(0, Math.abs(u) - c.ancho / 2), ey = Math.max(0, Math.abs(w) - c.largo / 2);
  return Math.hypot(ex, ey);
}

// Holgura de cada celda: distancia al estorbo o muro más cercano. Lento y obvio.
export function holguras(lista, paso = 0.02) {
  const n = Math.round((2 * M) / paso);
  const h = new Float64Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = -M + (i + 0.5) * paso, y = -M + (j + 0.5) * paso;
    let d = Math.min(x + M, M - x, y + M, M - y);
    for (const c of lista) d = Math.min(d, distanciaCaja(x, y, c));
    h[j * n + i] = d;
  }
  return { h, n, paso };
}

const celda = ({ n, paso }, x, y) => Math.min(n - 1, Math.max(0, Math.floor((x + M) / paso))) + n * Math.min(n - 1, Math.max(0, Math.floor((y + M) / paso)));
const vecinos = (k, n) => [k % n > 0 ? k - 1 : -1, k % n < n - 1 ? k + 1 : -1, k >= n ? k - n : -1, k < n * (n - 1) ? k + n : -1].filter((v) => v >= 0);

// Forma 1, rápida: el camino más ancho (maximin) con una cola por holgura.
export function pasoMasAngosto(campo, desde, hasta) {
  const { h, n } = campo, a = celda(campo, ...desde), b = celda(campo, ...hasta);
  const mejor = new Float64Array(n * n).fill(-1);
  mejor[a] = h[a];
  const cola = [[h[a], a]];
  while (cola.length) {
    let im = 0;
    for (let i = 1; i < cola.length; i++) if (cola[i][0] > cola[im][0]) im = i;
    const [v, k] = cola[im]; cola[im] = cola[cola.length - 1]; cola.pop();
    if (v < mejor[k]) continue;
    if (k === b) return v;
    for (const q of vecinos(k, n)) {
      const nv = Math.min(v, h[q]);
      if (nv > mejor[q]) { mejor[q] = nv; cola.push([nv, q]); }
    }
  }
  return 0;
}

// Forma 2, lenta y obvia: ¿se llega con este radio? Relleno simple, y búsqueda binaria del radio.
export function llega(campo, desde, hasta, radio) {
  const { h, n } = campo, a = celda(campo, ...desde), b = celda(campo, ...hasta);
  if (h[a] < radio) return false;
  const visto = new Uint8Array(n * n), pila = [a];
  visto[a] = 1;
  while (pila.length) {
    const k = pila.pop();
    if (k === b) return true;
    for (const q of vecinos(k, n)) if (!visto[q] && h[q] >= radio) { visto[q] = 1; pila.push(q); }
  }
  return false;
}
export function pasoPorBusqueda(campo, desde, hasta) {
  let lo = 0, hi = M;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; llega(campo, desde, hasta, m) ? (lo = m) : (hi = m); }
  return lo;
}

const ENTRADA = [0, -1.9];
const DESTINOS = [
  ['silla del escritorio (frente a la laptop)', [-0.2, 1.1]],
  ['frente al mural', [-1.0, 1.0]],
  ['frente a la estantería', [1.55, 0.1]],
  ['frente al rack', [1.4, 0.8]],
  ['esquina sureste (cajas)', [1.2, -1.6]],
];

function revisar(cosas) {
  const lista = estorbos(cosas);
  const campo = holguras(lista);
  return DESTINOS.map(([nombre, p]) => {
    const rapido = pasoMasAngosto(campo, ENTRADA, p);
    const lento = pasoPorBusqueda(campo, ENTRADA, p);
    return { nombre, ancho: 2 * rapido, coinciden: Math.abs(rapido - lento) < 1e-6, cabe: rapido >= CUERPO.radio };
  });
}

if (process.argv.includes('--control')) {
  // Un muro de lado a lado en y = 0: nada del norte debe quedar al alcance.
  const muro = { nombre: 'muro_control', clase: 'solido', x: 0, y: 0, ancho: 4.8, largo: 0.1, alto: 2 };
  const r = revisar([...COSAS, muro]);
  const norte = r.filter((d) => d.nombre !== 'esquina sureste (cajas)');
  const ok = norte.every((d) => !d.cabe) && r.every((d) => d.coinciden);
  console.log(`Control con un muro que cierra el cuarto: ${ok ? 'BIEN, la revisión falla donde debe' : 'MAL, la revisión no detecta el muro'}`);
  for (const d of r) console.log(`  ${d.nombre.padEnd(44)} paso ${d.ancho.toFixed(2)} m  ${d.cabe ? 'cabe' : 'NO cabe'}`);
  process.exit(ok ? 0 : 1);
}

// --- La ficha
const f2 = (n) => (n ?? 0).toFixed(2);
const filas = (cab, datos) => [`| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`, ...datos.map((d) => `| ${d.join(' | ')} |`)].join('\n');
const revision = revisar(COSAS);
const todosCoinciden = revision.every((d) => d.coinciden);
const pisables = COSAS.filter((c) => c.pisable);
const bajos = COSAS.filter((c) => ['solido', 'piezas'].includes(c.clase) && !c.techo && (c.z ?? 0) === 0 && c.alto <= CUERPO.escalon && !c.pisable);
const supuestos = COSAS.filter((c) => /supuesto|aprox/.test(c.fuente));

const texto = `# Ficha técnica: cuarto inicial

**Se genera** con \`node herramientas/ficha.mjs\` desde \`escena/datos.js\`. No se edita a mano:
se cambian los datos y se vuelve a generar.

Coordenadas del motor: x al este, y al norte, z hacia arriba, en metros; el centro del
cuarto es (0, 0). Marcas como en la guía: **[firme]**, **[por aprobar]**, **[sin probar]** y
**[del juego]**.

## 1. Sectores

${filas(['nombre', 'planta', 'piso_z / techo_z', 'gravedad', 'líquido', 'notas'], [
  [CUARTO.nombre, '0', `${f2(CUARTO.piso)} / ${f2(CUARTO.techo)}`, 'normal', 'no', `Cuarto del jugador, donde empieza; sin sigilo. 4.8 × 4.8 m, 8 muros de 2.4 m. Techo: ${CUARTO.fuente}`],
])}

## 2. Portales

Ninguno.

- **Ventana** (x ${VENTANA.u0} a ${VENTANA.u1}, z ${VENTANA.z0} a ${VENTANA.z1}): afuera no hay nada. La ciudad de noche
  con lluvia es un truco: varias capas de PNG detrás de la persiana de tablillas con volumen
  (decisión del usuario).
- **Puerta:** centrada en la pared sur, detrás del jugador. Solo decoración: no se abre
  ni lleva a ningún lado (decisión del usuario).

## 3. Espejos

Ninguno.

## 4. Sólidos y lo que se mueve

${filas(['nombre', 'clase', 'centro (x, y)', 'ancho × largo × alto', 'z base', 'giro', 'se mueve'], COSAS.filter((c) => ['solido', 'piezas'].includes(c.clase)).map((c) => [
  c.nombre, c.clase === 'solido' ? 'sólido [por aprobar]' : 'piezas [por aprobar]', `${f2(c.x)}, ${f2(c.y)}`,
  `${f2(c.ancho)} × ${f2(c.largo)} × ${f2(c.alto)}`, f2(c.z), `${c.giro ?? 0}°`,
  c.nombre === 'ventilador' ? 'gira (cosmético)' : c.nombre === 'silla_root' ? 'gira y rueda (por decidir)' : 'no',
]))}

## 5. Cables y dispositivos

Ninguno todavía. En la fase 4 se proponen los grupos de luz y quién los enciende. La
cinemática y los avisos \`[E]\` y \`[WASD]\` son **[del juego]**.

## 6. Luz y sigilo

Sin sigilo en este cuarto (decisión del usuario). La luz es de ambiente y se define en su
fase. Grupos candidatos, vistos en la imagen final: tira magenta del escritorio, monitores
(verde, ámbar, IP), neón azul del techo, tubo cálido de la pared oeste, lámpara articulada,
mural, luz bajo la puerta y el rayo de la tormenta. **[sin probar]**

## 7. Todo lo demás

${filas(['nombre', 'clase', 'dónde', 'medidas', 'fuente'], COSAS.filter((c) => !['solido', 'piezas'].includes(c.clase)).map((c) => [
  c.nombre, c.clase,
  c.clase === 'plano_pared' ? `pared ${c.pared}, ${c.u0} a ${c.u1}` : `${f2(c.x)}, ${f2(c.y)}${c.z ? `, z ${f2(c.z)}` : ''}`,
  c.clase === 'plano_pared' ? `z ${c.z0} a ${c.z1}` : c.clase === 'sprite' ? `${f2(c.ancho)} × ${f2(c.alto)}` : `${f2(c.ancho)} × ${f2(c.largo)}${c.alto ? ` × ${f2(c.alto)}` : ''}`,
  c.fuente,
]))}

## 8. Revisión de medidas

Cuerpo de partida (contrato \`cuerpos\`, **[por aprobar]**): radio ${CUERPO.radio} m, alto ${CUERPO.alto} m,
escalón ${CUERPO.escalon} m. Estorba lo que está en el piso y pasa del escalón. Desde la entrada
(${ENTRADA.join(', ')}), el paso más angosto hasta cada lugar:

${filas(['hasta', 'paso más angosto', '¿cabe? (≥ 0.6 m)'], revision.map((d) => [d.nombre, `${d.ancho.toFixed(2)} m`, d.cabe ? 'sí' : '**no**']))}

- Se calcula de dos maneras, el camino más ancho y una búsqueda por radio con relleno simple: ${todosCoinciden ? '**coinciden** en todos los casos' : '**NO coinciden**: hay un error en la revisión'}.
- Control: con un muro que cierra el cuarto por la mitad, la revisión debe decir que no cabe (\`node herramientas/ficha.mjs --control\`).
- Rejilla de 2 cm: el ancho puede variar ±4 cm.
- **Se puede subir** (decisión del usuario): ${pisables.map((c) => `${c.nombre} (${f2(c.alto)} m)`).join(', ') || 'nada'}.
- **Bajos pero no pisables** (miden hasta ${CUERPO.escalon} m; en el motor hará falta marcarlos para que no se suban): ${bajos.map((c) => `${c.nombre} (${f2(c.alto)} m)`).join(', ') || 'nada'}.
- Las mallas (CRT, bote de basura, router) no cuentan como estorbo: según la guía no hace falta que choquen. Si el bote debe estorbar, pasa a sólido.

## 9. Lo que no está firme

- **Todo** lo del motor que usa este cuarto está por aprobar: sólidos, piezas, planos, figuras.
- La luz está sin probar.
- Datos con supuestos o aproximados (${supuestos.length}): ${supuestos.map((c) => c.nombre).join(', ')}.
- La imagen final no coincide con la mini-planta V2. Manda la final (decisión del usuario, 2026-12-15); las diferencias están en las notas de \`escena/datos.js\`.
`;

writeFileSync(join(RAIZ, 'ficha-tecnica.md'), texto);
console.log('ficha-tecnica.md escrita');
for (const d of revision) console.log(`  ${d.nombre.padEnd(44)} paso ${d.ancho.toFixed(2)} m  ${d.cabe ? 'cabe' : 'NO cabe'}  ${d.coinciden ? '' : '(las dos formas NO coinciden)'}`);
