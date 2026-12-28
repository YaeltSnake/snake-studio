// El reloj del pasillo: el mismo de siempre, en su pared y de su tamaño. En cada pasada escurren más 0 y 1 desde arriba.
// Los números bajan despacio, no llueven. Leídos por columna dicen una frase (ASCII, 8 bits por letra).
import * as THREE from '../../libs/three.module.js';

const FRASE = 'TIME IS STRANGE HERE. ', azar = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const bit = (q) => { const n = FRASE.length * 8, i = ((q % n) + n) % n; return (FRASE.charCodeAt(i >> 3) >> (7 - (i & 7))) & 1; };
const RADIO = 0.17, C = 256, R = 216, COLS = 15, W = (2 * R) / COLS, H = W * 1.12, FILAS = Math.ceil((2 * R) / H);

export function crearReloj() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), g = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const aguja = (giro, largo, ancho) => { g.save(); g.translate(C, C); g.rotate(giro); for (const [m, c] of [[4, '#d9cfae'], [0, '#1a100c']]) { g.fillStyle = c; g.fillRect(-ancho / 2 - m, -largo - m, ancho + 2 * m, largo + 2 * m); } g.restore(); };
  // min: minutos después de las 11; lleno: 0 a 1; t: segundos en esta pasada
  function pintar({ min, lleno, t }) {
    g.fillStyle = '#1b1512'; g.fillRect(0, 0, 512, 512);
    g.save(); g.beginPath(); g.arc(C, C, R, 0, 7); g.clip(); g.fillStyle = '#d9cfae'; g.fillRect(0, 0, 512, 512);
    const marcas = (tinta) => { g.fillStyle = tinta; for (let i = 0; i < 12; i++) { g.save(); g.translate(C, C); g.rotate((i * Math.PI) / 6); g.fillRect(-10, -200, 20, 40); g.restore(); } };
    marcas('#2a201a');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(H * 1.02)}px Consolas, monospace`;
    for (let c = 0; c < COLS; c++) {
      const largo = azar(c + 3) > 0.66 ? 0.2 * azar(c + 40) + 0.05 : 0, hasta = lleno >= 1 ? FILAS : Math.max(1, Math.round((lleno - 0.05 + (azar(c) - 0.5) * 0.12 + largo + Math.min(0.07, t * 0.0035)) * FILAS)), corre = Math.floor(t * (0.25 + 0.5 * azar(c + 90)));
      for (let f = 0; f < hasta; f++) {
        const x = C - R + c * W, y = C - R + f * H, z = azar(c * 31 + f - corre), punta = lleno < 1 && f >= hasta - 2;
        g.fillStyle = '#0b2617'; g.fillRect(x - 0.5, y - 0.5, W + 1, H + 1); g.fillStyle = punta ? '#d4ffe2' : z > 0.86 ? '#a8ffc6' : z > 0.4 ? '#3fdc7c' : '#229a50';
        g.fillText(String(bit(f - corre + c * 24)), x + W / 2, y + H / 2 + 2);
      }
    }
    if (lleno > 0.6) { g.globalAlpha = 0.6; marcas('#d9cfae'); g.globalAlpha = 1; }
    g.restore();
    aguja(((11 + min / 60) * Math.PI) / 6, 136, 26); aguja((min * Math.PI) / 30, 196, 18);
    tex.needsUpdate = true;
  }
  const cara = new THREE.Mesh(new THREE.CircleGeometry(RADIO, 48), new THREE.MeshLambertMaterial({ map: tex })); pintar({ min: 57, lleno: 0.36, t: 0 });
  return { grupo: cara, pintar };
}
