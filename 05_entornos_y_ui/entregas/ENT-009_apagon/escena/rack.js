// El rack [boceto rack.jpg, aprobado por Joshua 2026-12-27]: estante de lámina, respaldo de corriente, NAS, dos torres de
// Raspberry Pi, dos servidores y conmutador de red. Frente = +y; la derecha de quien mira es -x. Metros, tamaño real.
// Lo que cambia con el apagón (focos y pantalla de la batería) va aparte: se prende y se apaga sin volver a armar nada.
const foco = (k, x, y, z, c, r = 0.03, t = 0.0024) => { k.disco([x, y + 0.001, z], [0, 1, 0], t, c, { em: 1 }); k.brillo([x, y + 0.004, z], r, c, 0.8); };
// parte: null = todo; si no, solo esa (el cuarto de píxeles las fotografía por separado, para que cada aparato sea un bulto)
export const PARTES = ['bateria', 'nas', 'servidores'];  // el estante y las tarjetas son abiertos: van como están
export const rack = (k, parte = null) => {
  const si = (n, f) => { if (parte === null || parte === n) f(); };
  const VERDE = '#5dff8a', AMBAR = '#ffb040', METAL = '#7b8088', NEGRO = '#23262c';
  const frente = (x, y, z, a, b) => k.plano([x + a / 2, y + 0.0006, z], [-a, 0, 0], [0, 0, b]);
  const luz = (...a) => foco(k, ...a);
  si('estante', () => {
  k.sombra(0, 0, 0.001, 0.42, 0.36, 0.5);
  // --- estante abierto de lámina, con sus perforaciones
  for (const x of [-0.335, 0.335]) for (const y of [-0.285, 0.285]) { k.caja(x, y, 0, 0.03, 0.03, 1.22, METAL); if (y > 0) { const p = frente(x, 0.3, 0, 0.03, 1.22); for (let i = 0; i < 30; i++) p.r(0.36, 0.02 + i * 0.0325, 0.28, 0.012, '#1a1c20'); } }
  for (const z of [0.06, 0.4, 0.76, 1.2]) k.caja(0, 0, z, 0.64, 0.58, 0.018, METAL);
  // rollo de cable de repuesto junto a la batería
  for (let j = 0; j < 3; j++) k.cable([...Array(17).keys()].map((i) => [-0.235 + Math.cos(i / 16 * 6.2832) * (0.062 - j * 0.004), 0.12 + Math.sin(i / 16 * 6.2832) * 0.062, 0.084 + j * 0.009]), 0.0045, '#3a3d44', { recto: 1 });
  });
  // --- abajo: la batería (respaldo de corriente). Lo más pesado va al piso
  si('bateria', () => k.pieza('bateria', {}, () => {
    k.caja(0.06, 0.06, 0.078, 0.42, 0.4, 0.19, NEGRO); const p = frente(0.06, 0.26, 0.078, 0.42, 0.19);
    p.r(0.02, 0.05, 0.96, 0.9, '#2c3038'); for (let i = 0; i < 9; i++) p.r(0.66 + i * 0.032, 0.14, 0.014, 0.72, '#14161a');
    p.r(0.06, 0.26, 0.42, 0.6, '#0b0c0f'); k.disco([0.03, 0.262, 0.12], [0, 1, 0], 0.009, '#4a505a');  // el botón; la pantalla es otra cosa: pantalla_bateria
  }));
  // --- en medio, a la izquierda: el almacenamiento (NAS), con una bahía vacía
  si('nas', () => k.pieza('nas', {}, () => k.pila(() => {
    const x = 0.185, y = 0.24; k.caja(x, 0.1, 0.418, 0.23, 0.28, 0.21, '#4a505c'); const p = frente(x, y, 0.418, 0.23, 0.21);
    for (let i = 0; i < 4; i++) { const u = 0.05 + i * 0.228, vacia = i === 2; p.r(u, 0.16, 0.205, 0.76, vacia ? '#050506' : '#7d8593'); if (vacia) { p.r(u + 0.025, 0.18, 0.02, 0.72, '#1b1d22'); p.r(u + 0.16, 0.18, 0.02, 0.72, '#1b1d22'); continue; } p.r(u + 0.03, 0.78, 0.145, 0.035, '#16181c'); p.r(u + 0.03, 0.24, 0.145, 0.42, '#3c4049'); for (let j = 0; j < 5; j++) p.r(u + 0.045, 0.28 + j * 0.075, 0.115, 0.022, '#17191d'); luz(x + 0.115 - 0.23 * (u + 0.1), y + 0.001, 0.418 + 0.21 * 0.09, VERDE, 0.022); }
  })));
  // --- en medio, a la derecha: dos torres de Raspberry Pi con separadores de latón
  const RED = []; si('tarjetas', () => k.pieza('tarjetas', {}, () => k.pila(() => {
    for (const [cx, n, s] of [[-0.02, 6, 0], [-0.185, 4, 7]]) {
      const y0 = 0.17; for (const x of [-0.041, 0.041]) for (const y of [-0.03, 0.032]) k.cil([cx + x, y0 + y, 0.418], [cx + x, y0 + y, 0.436 + n * 0.043], 0.003, '#d4af5a', { n: 6 });
      for (let i = 0; i < n; i++) { const z = 0.436 + i * 0.043; k.caja(cx, y0, z, 0.095, 0.085, 0.003, '#1f7a46');
        k.caja(cx + 0.029, y0 + 0.032, z + 0.003, 0.019, 0.025, 0.0145, '#c4c8cf'); for (const x of [0.004, -0.018]) { k.caja(cx + x, y0 + 0.034, z + 0.003, 0.0155, 0.021, 0.0165, '#c4c8cf'); const q = frente(cx + x, y0 + 0.0445, z + 0.003, 0.0155, 0.0165); q.r(0.12, 0.14, 0.76, 0.3, '#2b4f8a'); q.r(0.12, 0.56, 0.76, 0.3, '#2b4f8a'); }
        k.caja(cx + 0.012, y0 - 0.008, z + 0.003, 0.016, 0.016, 0.005, '#1a1c20'); luz(cx - 0.0375, y0 + 0.0428, z + 0.005, (i + s) % 5 === 3 ? AMBAR : VERDE, 0.021, 0.0021); RED.push([cx + 0.029, y0 + 0.045, z + 0.01]); }
    }
  })));
  // --- arriba: dos servidores de segunda mano y el conmutador de red
  const srv = (z) => { k.caja(0, 0.06, z, 0.46, 0.44, 0.046, '#7e848d'); const y = 0.28, p = frente(0, y, z, 0.46, 0.046); p.r(0.01, 0.06, 0.98, 0.88, '#5b616b'); for (let i = 0; i < 4; i++) { p.r(0.04 + i * 0.155, 0.14, 0.145, 0.72, '#8d939d'); p.r(0.05 + i * 0.155, 0.22, 0.02, 0.56, '#17191d'); } for (let i = 0; i < 10; i++) p.r(0.68 + i * 0.018, 0.18, 0.009, 0.64, '#121317'); };
  si('servidores', () => { k.pieza('servidor', {}, () => srv(0.782)); k.pieza('servidor_caido', {}, () => srv(0.832));
  k.pieza('netSwitch', {}, () => k.pila(() => { k.caja(0.02, 0.1, 0.884, 0.44, 0.24, 0.044, '#56718f'); const y = 0.22, p = frente(0.02, y, 0.884, 0.44, 0.044); for (let i = 0; i < 16; i++) { p.r(0.05 + i * 0.056, 0.16, 0.042, 0.5, '#0a0b0d'); if (i < 12 && i % 5 !== 4) luz(0.02 + 0.22 - 0.44 * (0.071 + i * 0.056), y + 0.001, 0.884 + 0.036, i % 4 === 1 ? AMBAR : VERDE, 0.016, 0.0017); } })); });
  // un cable por tarjeta: les da red y corriente (PoE). Bajan juntos por el lado, amarrados
  RED.forEach(([x, y, z], i) => { const sx = 0.02 + 0.22 - 0.44 * (0.071 + (i + 1) * 0.056), izq = x > -0.1, hx = -0.1 + (izq ? 0 : -0.012) + (i % 3) * 0.006, hy = 0.292 + (i % 2) * 0.007; k.cable([[sx, 0.222, 0.897], [sx - 0.004, 0.262, 0.886], [(sx + hx) / 2, 0.3, 0.84], [hx, hy + 0.012, 0.77], [hx, hy, z + 0.05], [(hx + x) / 2, 0.27, z + 0.006], [x, y, z]], 0.0024, i === 7 ? '#c98a2a' : ['#7d838e', '#5c626d', '#8d939e'][i % 3], { lados: 5 }); });
  if (RED.length) for (const z of [0.8, 0.735]) k.caja(-0.1, 0.302, z, 0.036, 0.022, 0.012, '#15161a');
};
// Focos por estado. luz: hay corriente · bateria: se fue la luz · servidor: el que aguanta unos segundos y luego se apaga solo
export const caido = (k) => foco(k, -0.2, 0.281, 0.862, '#ff5a3a', 0.04, 0.003);  // el servidor que tumbaron
export const FOCOS = {
  luz: (k) => k.pila(() => { foco(k, 0.03, 0.262, 0.15, '#9fd8b0'); k.brillo([0.157, 0.28, 0.18], 0.16, '#9fd8b0', 0.18); foco(k, -0.2, 0.281, 0.862, '#5dff8a', 0.04, 0.003); }),
  bateria: (k) => k.pila(() => { foco(k, 0.03, 0.262, 0.15, '#ffb040'); k.brillo([0.157, 0.28, 0.18], 0.16, '#ffb040', 0.42); caido(k); }),
  servidor: (k) => k.pila(() => foco(k, -0.2, 0.281, 0.812, '#5dff8a', 0.04, 0.003)),
};
// Pantalla de la batería. min: minutos que quedan; null = hay corriente
export function pintarBateria(g, w, h, min) {
  const c = min === null ? '#9fd8b0' : '#ffb040', barras = min === null ? 10 : min;
  g.fillStyle = min === null ? '#0d2418' : '#2e1a04'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.textBaseline = 'alphabetic';
  g.font = `700 ${h * 0.17}px Consolas, monospace`; g.fillText(min === null ? 'ONLINE' : 'ON BATTERY', w * 0.06, h * 0.23);
  g.font = `700 ${h * 0.42}px Consolas, monospace`; g.fillText(min === null ? '100%' : `${min} min`, w * 0.055, h * 0.7);
  for (let i = 0; i < 10; i++) { g.globalAlpha = i < barras ? 1 : 0.16; g.fillRect(w * (0.06 + i * 0.088), h * 0.83, w * 0.07, h * 0.08); } g.globalAlpha = 1;
}
