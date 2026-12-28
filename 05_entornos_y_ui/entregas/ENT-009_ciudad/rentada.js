// "La ciudad rentada" (ENT-009, ronda 10) [PROPUESTA]: piezas propias de este mundo.
// Regla de color: blanco frío = empresa; ámbar = gente. Medidas en píxeles de la capa; y = azotea.
// Ventana de un servicio cortado: el signo de pausa, igual en toda la ciudad
export function pausa(L, x, y, w, h, fino) {
  const { r: R, trama } = L; R('#0b0e13', x, y, w, h); if (!fino) { R('#c4d2dc', x + w * 0.28, y + h * 0.35, w * 0.14, h * 0.3); R('#c4d2dc', x + w * 0.58, y + h * 0.35, w * 0.14, h * 0.3); return; }
  trama('#5f7280', x, y, w, h, (u, v) => 0.5 - Math.hypot(u - 0.5, v - 0.62) * 0.8); const c = '#dfeaf1', yy = Math.round(y + h * 0.6), a = Math.round(h * 0.23); R(c, x + w * 0.3, yy, 3, a); R(c, x + w * 0.58, yy, 3, a);
}
// Una vela: alguien sigue viviendo ahí
export function vela(L, x, y, w, h) { L.r('#0d0b0c', x, y, w, h); L.trama('#c9812f', x, y, w, h, (u, v) => 0.75 - Math.hypot(u - 0.45, (v - 0.78) * 1.1) * 1.5); L.r('#ffe3a0', x + w * 0.45, y + h * 0.74, 2, 3); L.r('#d8c8a8', x + w * 0.45, y + h * 0.74 + 3, 2, 4); }
export function lona(g, x, y, w, h) {  // aviso en el edificio cortado
  const q = g.createLinearGradient(x, y, x, y + h); q.addColorStop(0, '#dfe7ec'); q.addColorStop(1, '#a8b4bd'); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x + 8, y + 10, w, h); g.fillStyle = q; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(60,72,84,.16)'; for (const k of [0.18, 0.46, 0.71]) g.fillRect(x + w * k, y, w * 0.05, h); g.fillStyle = '#141a20'; g.fillRect(x + w * 0.34, y + h * 0.09, w * 0.11, h * 0.2); g.fillRect(x + w * 0.55, y + h * 0.09, w * 0.11, h * 0.2);
  g.textAlign = 'center'; g.textBaseline = 'middle'; const T = (t, v, tam, c, p) => { g.font = `${p} ${tam * w}px "Segoe UI", Arial`; g.fillStyle = c; g.fillText(t, x + w / 2, y + h * v, w * 0.88); }; T('SERVICE', 0.4, 0.21, '#141a20', 700); T('PAUSED', 0.51, 0.21, '#141a20', 700); T('41 homes', 0.67, 0.14, '#1f2a33', 400); T('94 days', 0.76, 0.14, '#1f2a33', 400); T('Pay to restore.', 0.9, 0.11, '#2f3b45', 400);
}
// Antenas caseras: ollas, rejillas y tubo, con un foco ámbar. Los vecinos comparten su propia red
export function antena(L, x, y, alto, tipo = 0) {
  const { r: R } = L; x = Math.round(x); y = Math.round(y); R('#5b4a3a', x, y - alto, 2, alto); R('#a08462', x, y - alto, 1, alto); for (let i = 0; i < 16; i++) { R('#2b2a2c', x - i, y - alto * 0.6 + i * alto * 0.6 / 16, 1, 1); R('#2b2a2c', x + 1 + i, y - alto * 0.6 + i * alto * 0.6 / 16, 1, 1); }
  const Y = y - alto; if (tipo === 0) { for (let j = -11; j <= 11; j++) { const c = Math.round(Math.sqrt(121 - j * j) * 0.62); for (let i = -c; i <= c; i++) if (j % 3 === 0 || i % 3 === 0 || Math.abs(i) === c) R(i < 0 ? '#8f8069' : '#5f5444', x - 3 + i, Y + 6 + j, 1, 1); } R('#8d7657', x - 3, Y + 6, 13, 1); R('#d9b98a', x + 9, Y + 4, 4, 4); }
  else if (tipo === 1) { R('#9a7f5c', x - 13, Y + 3, 28, 1); for (let i = 0; i < 7; i++) R('#c0a581', x - 12 + i * 4, Y - 2 + i * 0.4, 1, 11 - i * 0.8); } else { R('#a88b62', x + 2, Y, 13, 8); R('#d9bd90', x + 2, Y, 13, 1); R('#5b4a3a', x + 14, Y, 2, 8); R('#7a6244', x + 2, Y + 11, 9, 6); }
  L.trama('#ffae45', x - 7, Y - 11, 16, 16, (u, v) => 0.45 - Math.hypot(u - 0.5, v - 0.5) * 1.2); R('#ffd890', x, Y - 4, 2, 2);
}
export function cablear(L, x0, y0, x1, y1, cae) { for (let x = Math.round(x0); x < x1; x++) { const t = (x - x0) / (x1 - x0), y = y0 + (y1 - y0) * t + cae * 4 * t * (1 - t); L.r('#120f0d', x, y, 1, 2); if (x % 58 === 0) { L.trama('#ffae45', x - 4, y - 2, 9, 9, (u, v) => 0.35 - Math.hypot(u - 0.5, v - 0.5)); L.r('#ffd890', x, y + 2, 1, 1); } } }
