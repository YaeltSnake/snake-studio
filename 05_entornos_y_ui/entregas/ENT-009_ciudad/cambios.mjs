// Lo que la muestra cambia del prototipo al servirlo, sin tocar sus archivos. Se relee en cada recarga.
const cambiar = (t, a, b) => { if (t.split(a).length !== 2) throw new Error(`El prototipo cambió: no encuentro «${a}»`); return t.replace(a, () => b); };
export const CAMBIOS = {
  '/escena/datos.js': (t, d) => `${t}\nCIUDAD.capas = ${JSON.stringify(d.planos)};`,
  '/js/rayo.js': (t) => cambiar(t, 'ciudad_cercanos: 0.3,', 'ciudad_cercanos: 0.3, ciudad_tras: 0.25, ciudad_piezas: 0.3, ciudad_cables: 0.1,'),
  // Asomarse por la ventana: E frente a ella sube la persiana y acerca la cámara; E o S regresa
  '/js/apagon/principal.js': (t) => [
    ["  if (E.fase !== 'juego') return null;\n", "  if (E.fase !== 'juego') return null;\n  if (E.asomar) return ['ventana', 'E  volver   ·   A D  moverte   ·   ratón  mirar'];\n  if (E.asomo > 0) return null;\n  if (estilo() !== 'binario' && E.lugar === 'inicio' && enCuarto() && mirando([-0.02 * E.espejo, 2.36], 1.75)) return ['ventana', 'E  ver por la ventana'];\n"],
    ["  const o = objetivo(); if (!o) return;\n", "  const o = objetivo(); if (!o) return;\n  if (o[0] === 'ventana') { E.asomar = !E.asomar; if (E.asomar) E.vista = { x: 0, r: 0, i: -1 }; return; }\n"],
    ["function jugar(dt) {\n", "function jugar(dt) {\n  E.asomo = Math.max(0, Math.min(1, (E.asomo ?? 0) + (E.asomar ? dt : -dt) / 0.9));\n  if (E.asomar) { const l = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0); E.vista.x = Math.max(-0.5, Math.min(0.5, E.vista.x + l * 0.55 * dt)); if (teclas.has('s')) E.asomar = false; }\n  if (E.asomo > 0) return;\n"],
    ["  Object.assign(E, { estilo: s.e,", "  Object.assign(E, { asomo: 0, asomar: false, estilo: s.e,"],
    ["  if (n === 0) { Object.assign(E, { ", "  if (n < 2) { E.miro = false; E.ciclo = (E.ciclo ?? 0) + 1; }  // empieza de cero lo que los anuncios saben\n  if (n === 0) { Object.assign(E, { asomo: 0, asomar: false, "],
    ["function acomodarCamara() {\n", `let persianas = new Map();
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
`],
    ["addEventListener('mousemove', (e) => {", "addEventListener('mousemove', (e) => { if (document.pointerLockElement && E.asomar) { E.vista.r = Math.max(-40, Math.min(40, E.vista.r + e.movementX * 0.06)); E.vista.i = Math.max(-14, Math.min(14, E.vista.i - e.movementY * 0.05)); return; } if (E.asomo > 0) return;"],
  ].reduce((s, [a, b]) => cambiar(s, a, b), t),
  '/escena/construir.js': (t, d) => cambiar(`import { crearVida } from '../nueva/vida.js';\n${t}`, 'raiz.userData.animar = (t) => { lluvia.animar(t); rayo.animar(t); };', `const vida = crearVida(raiz, ${JSON.stringify(d)}); raiz.userData.animar = (t) => { lluvia.animar(t); rayo.animar(t); vida(t); };`),
};
