// El cuerpo del jugador para el reflejo. Sale de pruebas_reflejo/personajes.html (ahi se diseña); aquí solo se usa el busto.
import * as THREE from '/libs/three.module.js';

// ---------- formas (metros; y hacia arriba; el personaje mira a +z) ----------
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const unir = (a, b, k) => { const h = lim(.5 + .5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); };
// cápsula de radio variable
const capsula = (a, b, ra, rb) => {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
  return (x, y, z) => {
    const h = lim(((x - a[0]) * ab[0] + (y - a[1]) * ab[1] + (z - a[2]) * ab[2]) / L);
    return Math.hypot(x - a[0] - ab[0] * h, y - a[1] - ab[1] * h, z - a[2] - ab[2] * h) - (ra + (rb - ra) * h);
  };
};
const elipse = (c, r) => (x, y, z) => {
  const k = Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]);
  return (k - 1) * Math.min(...r);
};
const caja = (c, m, r) => (x, y, z) => {
  const q = [Math.abs(x - c[0]) - m[0] + r, Math.abs(y - c[1]) - m[1] + r, Math.abs(z - c[2]) - m[2] + r];
  return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r;
};

// ---------- el personaje: primero la anatomía, encima la ropa ----------
// Persona de 1.70 m. Cortes del tronco: [altura, medio ancho, fondo al frente, fondo atrás]. Así la espalda tiene curva.
const TRONCO = [[.86, .148, .082, .100], [.94, .166, .090, .128], [1.01, .150, .086, .098], [1.08, .132, .086, .076], [1.16, .142, .098, .084], [1.25, .162, .118, .102], [1.31, .166, .108, .112], [1.35, .158, .088, .104], [1.385, .122, .068, .088], [1.41, .066, .050, .064]];
function tronco(x, y, z) {
  const n = TRONCO.length, yy = lim(y, TRONCO[0][0], TRONCO[n - 1][0]);
  let i = 1; while (TRONCO[i][0] < yy) i++;
  const A = TRONCO[i - 1], B = TRONCO[i], u = (yy - A[0]) / (B[0] - A[0]);
  const a = A[1] + (B[1] - A[1]) * u, f = z > 0 ? A[2] + (B[2] - A[2]) * u : A[3] + (B[3] - A[3]) * u;
  // sección un poco cuadrada, como una caja torácica
  const k = (Math.abs(x / a) ** 2.4 + Math.abs(z / f) ** 2.4) ** (1 / 2.4);
  return unir((k - 1) * Math.min(a, f), Math.max(TRONCO[0][0] - y, y - TRONCO[n - 1][0]), -.03);
}
// máximo suave: redondea los cortes
const cortar = (a, b, k = .012) => -unir(-a, -b, k);
// cintura escapular y brazo de un lado (l = -1 o 1)
function lado(l, v) {
  const clavicula = capsula([l * .045, 1.358, -.012], [l * .168, 1.338, -.016], .046, .047);
  const trapecio = capsula([l * .028, 1.438, -.028], [l * .14, 1.362, -.024], .026, .03);
  const hombro = capsula([l * .182, 1.328, -.012], [l * .208, 1.235, -.01], .056, .043);
  const codo = v.laptop ? [l * .245, 1.10, .035] : v.manos ? [l * .248, 1.09, -.012] : [l * .258, 1.09, -.022];
  const muneca = v.laptop ? [l * .165, 1.085, .215] : v.manos ? [l * .118, .99, .104] : [l * .283, .855, .016];
  const alto = capsula([l * .195, 1.30, -.012], codo, .046, .035), bajo = capsula(codo, muneca, .039, .026);
  return {
    codo, muneca,
    cintura: (x, y, z) => unir(unir(clavicula(x, y, z), trapecio(x, y, z), .03), hombro(x, y, z), .035),
    brazo: (x, y, z) => unir(unir(hombro(x, y, z), alto(x, y, z), .035), bajo(x, y, z), .022),
  };
}
function armar(v) {
  const piezas = [], pon = (color, f) => piezas.push([color, f]);
  const desnudo = !!v.base, G = desnudo ? 0 : .012 + v.holgura, M = '#8b8d93';
  const lados = [lado(-1, v), lado(1, v)], de = (x) => lados[x < 0 ? 0 : 1];
  const busto = (x, y, z) => unir(tronco(x, y, z), de(x).cintura(x, y, z), .045);
  // pliegues con arista: de la axila al vientre, amontonados en la cintura y en el codo
  const arista = (s) => 1 - 2 * Math.abs(Math.sin(s));
  const zona = (d, ancho) => Math.exp(-((d / ancho) ** 2));
  const pliegue = (x, y, z = 0) => desnudo ? 0 :
      .0045 * Math.sin((y + Math.abs(x) * .8) * 46) * zona(Math.abs(x) - .09, .07) * zona(y - 1.15, .09)
    + .0055 * Math.sin(y * 58 + Math.sin(x * 14) * 1.3) * zona(y - .97, .05)
    + .0050 * Math.sin(y * 70 + z * 30) * zona(y - 1.12, .045) * (Math.abs(x) > .2 ? 1 : 0);
  const talle = .885 - v.largo;
  // prenda = la anatomía engrosada; abajo cae suelta y termina redondeada
  const prenda = (x, y, z) => {
    if (desnudo) return busto(x, y, z);
    const suelta = .012 * Math.exp(-(((y - 1.06) / .12) ** 2));
    return cortar(busto(x, y, z) - G - suelta + pliegue(x, y, z), talle - y);
  };

  // piernas y calzado (en el busto no hacen falta)
  for (const l of v.busto ? [] : [-1, 1]) {
    const muslo = capsula([l * .086, .91, -.008], [l * (.102 + v.paso * .5), .50, .008], .082 + v.pierna, .054 + v.pierna);
    const espin = capsula([l * (.102 + v.paso * .5), .50, .008], [l * (.108 + v.paso), .14, -.012], .054 + v.pierna, (desnudo ? .034 : .048) + v.pierna);
    const gemelo = elipse([l * (.106 + v.paso * .7), .38, -.018], [.05 + v.pierna, .10, .052 + v.pierna]);
    pon(desnudo ? M : v.pantalon, (x, y, z) => unir(unir(muslo(x, y, z), espin(x, y, z), .02), gemelo(x, y, z), .03) + (desnudo ? 0 : .004 * Math.sin(y * 110 + x * 30) * (Math.exp(-(((y - .5) / .07) ** 2)) + Math.exp(-(((y - .14) / .06) ** 2)))));
    if (desnudo) { pon(M, capsula([l * .11, .04, -.035], [l * .116, .028, .125], .042, .03)); continue; }
    pon(v.puno, capsula([l * (.108 + v.paso), .175, -.012], [l * (.108 + v.paso), .112, -.012], .051, .047));
    const alto = v.bota ? .15 : .085;
    const pie = capsula([l * (.11 + v.paso), .05, -.02], [l * (.118 + v.paso), .038, .125], .058, .046);
    const cuna = capsula([l * (.11 + v.paso), .05, -.015], [l * (.11 + v.paso), alto, -.012], .058, .052);
    pon(v.calzado, (x, y, z) => cortar(unir(pie(x, y, z), cuna(x, y, z), .03), .016 - y, .005));
    pon('#b9bcc2', (x, y, z) => Math.max(pie(x, y, z) - .005, y - .026, -y));
    for (const [yy, zz] of [[.098, .045], [.088, .068], [.078, .09]]) pon('#55575d', capsula([l * (.09 + v.paso), yy, zz], [l * (.136 + v.paso), yy, zz], .0045, .0045));
    if (v.cargo) pon(v.pantalon, caja([l * .178, .66, 0], [.026, .082, .062], .016));
  }
  // tronco y brazos
  pon(desnudo ? M : v.sudadera, prenda);
  lados.forEach((b, i) => {
    const l = i ? 1 : -1;
    const manga = (x, y, z) => b.brazo(x, y, z) - G * .85 + pliegue(x, y, z);
    pon(desnudo ? M : (v.chamarra || v.sudadera), desnudo ? b.brazo : (x, y, z) => cortar(manga(x, y, z) - (v.chamarra ? .005 : 0), (b.muneca[1] + (v.manos || v.laptop ? -.05 : .012)) - y));
    const fin = [0, 1, 2].map((k) => b.muneca[k] + (b.muneca[k] - b.codo[k]) * .05);
    if (!desnudo && !v.manos && !v.laptop) pon(v.puno, capsula([0, 1, 2].map((k) => b.muneca[k] - (b.muneca[k] - b.codo[k]) * .1), fin, .033 + v.holgura * .3, .031 + v.holgura * .3));
    if (v.laptop) pon('#2a211d', capsula(b.muneca, [l * .12, 1.07, .285], .028, .019));
    else if (!v.manos) pon(desnudo ? M : '#141416', capsula([fin[0], fin[1] - .012, fin[2]], [fin[0] + l * .008, fin[1] - .1, fin[2] + .012], .027, .017));
  });
  if (v.laptop) {
    pon('#25272d', caja([0, 1.045, .285], [.165, .009, .115], .006));
    const tapa = caja([0, .112, 0], [.165, .112, .0105], .006), c = 1, s = 0;
    pon('#33363e', (x, y, z) => { const yy = y - 1.05, zz = z - .40; return tapa(x, yy * c + zz * s, zz * c - yy * s); });
  }
  // cuello, sin piel
  pon(desnudo ? M : v.busto ? 'sombra' : '#0f1013', capsula([0, 1.37, -.022], [0, 1.53, -.006], .052, .047));
  if (desnudo) { pon(M, elipse([0, 1.592, .006], [.076, .11, .093])); return piezas; }

  pon(v.puno, (x, y, z) => Math.max(prenda(x, y, z) - .007, Math.abs(y - talle - .022) - .024));   // pretina
  if (v.canguro) pon(v.sudadera, (x, y, z) => cortar(prenda(x, y, z) - .013, Math.max(Math.abs(x) - (.115 - (y - .97) * .35), Math.abs(y - (1.01 - v.largo * .5)) - .07, -z)));
  // canalé de la pretina y costura raglán de los hombros
  pon(v.puno, (x, y, z) => Math.max(prenda(x, y, z) - .0075 - .0018 * Math.sin(Math.atan2(x, z) * 90), Math.abs(y - talle - .022) - .024));
  if (!v.chamarra && !v.busto) pon(v.puno, (x, y, z) => Math.max(prenda(x, y, z) - .004, Math.abs(Math.abs(x) - .072 - (1.39 - y) * .8) - .0045, 1.24 - y, y - 1.39));
  // boca de la bolsa: un filo a cada lado
  if (v.canguro) for (const l of [-1, 1]) {
    const orilla = (x, y) => { let z = .26; while (z > 0 && prenda(x, y, z) > 0) z -= .003; return z + .012; };
    const a = [l * .082, 1.07 - v.largo * .5], b = [l * .128, .965 - v.largo * .5];
    pon(v.puno, capsula([a[0], a[1], orilla(...a)], [b[0], b[1], orilla(...b)], .008, .008));
  }
  // cordones: pegados a la superficie del pecho
  const frente = (x, y) => { let z = .26; while (z > 0 && prenda(x, y, z) > 0) z -= .003; return z; };
  if (v.cordones) for (const l of [-1, 1]) {
    const q = [1.365, 1.31, 1.255, 1.20].map((y, i) => [l * (.027 + i * .004), y, frente(l * (.027 + i * .004), y) + .005]);
    for (let i = 0; i < 3; i++) pon('#44474e', capsula(q[i], q[i + 1], .0055, .0055));
    pon('#777b83', capsula(q[3], [q[3][0], q[3][1] - .025, q[3][2]], .008, .008));
  }
  if (v.chamarra) {
    const abierta = (x, y, z) => cortar(cortar(prenda(x, y, z) - .011, .042 + (1.38 - y) * .07 - (z > 0 ? Math.abs(x) : 1)), .915 - y);
    pon(v.chamarra, abierta);
    for (const l of [-1, 1]) pon(v.solapa, capsula([l * .05, 1.385, frente(l * .05, 1.385) + .02], [l * .075, 1.22, frente(l * .075, 1.22) + .018], .016, .006));
  }

  // túnica: cae desde los hombros, abre al frente y hace tablas hacia abajo
  if (v.tunica) {
    const capa = (x, y, z) => {
      const baja = lim((1.30 - y) / .90), a = .19 + .06 * baja, f = .128 + .05 * baja;
      const vuelta = Math.atan2(x / a, (z + .015) / f);
      const tablas = (.002 + .013 * baja) * (Math.sin(vuelta * 9 + Math.sin(y * 4 + vuelta * 2) * 1.4) + .25 * Math.sin(vuelta * 17 + y * 7));
      const k = Math.hypot(x / a, (z + .015) / f);
      const pano = Math.abs((k - 1) * Math.min(a, f) - tablas) - .009;
      const abre = z > 0 ? Math.abs(x) - (.022 + .05 * baja) : 1;
      return cortar(cortar(cortar(pano, -abre), .30 - y - .012 * Math.sin(vuelta * 6)), y - 1.27);
    };
    const manto = (x, y, z) => cortar(prenda(x, y, z) - .02, 1.14 - y, .03);
    pon(v.tunica, (x, y, z) => unir(capa(x, y, z), cortar(manto(x, y, z), z > 0 ? .045 + (1.38 - y) * .12 - Math.abs(x) : -1), .03));
  }
  // gorro: envuelve la cabeza, baja por los lados hasta los hombros y se cierra en V al frente
  const H = v.hondo;
  const copa = elipse([0, 1.605, -.014], [.104 + H * .25, .128 + H * .2, .122 + H * .35]);
  const falda = capsula([0, 1.55, -.035], [0, 1.385, -.03], .09 + H * .2, .098 + H * .2);
  // en el busto la tela del gorro se abre y descansa sobre los hombros
  const caida = capsula([0, 1.455, -.04], [0, 1.365, -.03], .07, .142);
  const punta = capsula([0, 1.66, -.07], [0, 1.685, -.112 - v.pico], .042, .012);
  const masa = (x, y, z) => unir(unir(copa(x, y, z), v.busto ? unir(falda(x * 1.06, y, z * 1.12), caida(x, y, z * 1.25), .05) : falda(x * .9, y, z * 1.12), .055), v.pico ? punta(x, y, z) : 9, .045);
  const cara = capsula([0, 1.615, .082], [0, 1.54, .084], .074, .064), pecho = capsula([0, 1.52, .095], [0, 1.385, .125], .05, .006);
  const hueco = (x, y, z) => unir(cara(x, y, z), pecho(x, y, z), .02);
  const hondo = elipse([0, 1.592, .0], [.078, .1, .09]);
  const tejido = (x, y, z) => .0022 * Math.sin(Math.atan2(y - 1.52, x) * 5 + z * 14) * zona(y - 1.50, .09);
  const gorro = (x, y, z) => cortar(cortar(masa(x, y, z) + tejido(x, y, z), -unir(hueco(x, y, z), hondo(x, y, z), .02)), 1.37 - y);
  pon(v.sudadera, gorro);
  pon(v.puno, (x, y, z) => Math.max(gorro(x, y, z) - .0035, Math.abs(x) - .0045, 1.50 - y, z - .03));
  if (!v.busto) pon(v.puno, (x, y, z) => Math.max(gorro(x, y, z) - .006, hueco(x, y, z) - .013, -z + .02));   // orilla
  pon('sombra', elipse([0, 1.588, -.012], [.079, .102, .078]));
  return piezas;
}

// ---------- de piezas a vóxeles: solo la cáscara ----------
export function voxeles(v, h, desde = 0) {
  const piezas = armar(v), x0 = -.36, y0 = desde, z0 = -.26;
  const nx = Math.ceil(.72 / h), ny = Math.ceil((1.78 - desde) / h), nz = Math.ceil(.52 / h);
  const rejilla = new Int8Array(nx * ny * nz).fill(-1);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + .5) * h, y = y0 + (j + .5) * h, z = z0 + (k + .5) * h;
    let menor = h * .2, quien = -1, cerca = 9;
    for (let p = 0; p < piezas.length; p++) {
      const d = piezas[p][1](x, y, z);
      // gana la pieza que más sobresale
      if (d < menor) { menor = d; quien = p; }
      if (d < cerca) cerca = d;
    }
    rejilla[i + nx * (j + ny * k)] = quien;
    if (cerca > h * 4) i += Math.floor(cerca / h * .4);
  }
  const hay = (i, j, k) => i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && rejilla[i + nx * (j + ny * k)] >= 0;
  const tela = [], sombra = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    if (!hay(i, j, k) || (hay(i + 1, j, k) && hay(i - 1, j, k) && hay(i, j + 1, k) && hay(i, j - 1, k) && hay(i, j, k + 1) && hay(i, j, k - 1))) continue;
    const quien = rejilla[i + nx * (j + ny * k)], color = piezas[quien][0], f = piezas[quien][1];
    const x = x0 + (i + .5) * h, y = y0 + (j + .5) * h, z = z0 + (k + .5) * h, e = .006;
    let ax = f(x + e, y, z) - f(x - e, y, z), ay = f(x, y + e, z) - f(x, y - e, z), az = f(x, y, z + e) - f(x, y, z - e);
    const L = Math.hypot(ax, ay, az) || 1; ax /= L; ay /= L; az /= L;
    let tapado = 0;
    if (color !== 'sombra') for (const [d, peso] of [[.018, .45], [.045, .33], [.1, .22]]) {
      let cerca = d;
      for (const [, otra] of piezas) { const s = otra(x + ax * d, y + ay * d, z + az * d); if (s < cerca) cerca = s; }
      tapado += peso * lim((d - cerca) / d);
    }
    (color === 'sombra' ? sombra : tela).push([x, y, z, color, ax, ay, az, lim(1 - tapado * 1.15, .12)]);
  }
  const grupo = new THREE.Group(), cubo = new THREE.BoxGeometry(h * 1.22, h * 1.22, h * 1.22), m = new THREE.Matrix4(), c = new THREE.Color();
  for (const [lista, mat] of [[tela, new THREE.MeshStandardMaterial({ roughness: .88 })], [sombra, new THREE.MeshBasicMaterial({ color: '#000' })]]) {
    const geo = cubo.clone();
    geo.setAttribute('suave', new THREE.InstancedBufferAttribute(new Float32Array(lista.flatMap((q) => q.slice(4, 7))), 3));
    mat.onBeforeCompile = (s) => {
      s.vertexShader = 'attribute vec3 suave;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(mix(normal, suave, .95));');
    };
    const malla = new THREE.InstancedMesh(geo, mat, lista.length);
    lista.forEach(([x, y, z, color, , , , ao], n) => {
      malla.setMatrixAt(n, m.makeTranslation(x, y, z));
      if (color !== 'sombra') malla.setColorAt(n, c.set(color).multiplyScalar(ao * (.97 + .06 * Math.abs(Math.sin(n * 12.9898) * 43758.5453 % 1))));
    });
    malla.castShadow = malla.receiveShadow = true;
    grupo.add(malla);
  }
  return grupo;
}

export const PERSONA = { sudadera: '#1b1c21', puno: '#141519', pantalon: '#17181d', calzado: '#1c1d22', holgura: .004, largo: 0, pierna: 0, paso: .012, hondo: .025, pico: .012, cordones: true };
