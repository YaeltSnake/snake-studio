// Interfaz de la etapa de código: el cuarto se lee como en un editor. Pestaña con el archivo de lo que miras,
// ficha junto a la mira (qué es, medidas y su código) y barra de estado abajo. Solo textos: no tapa el centro.
import { clases } from './nombres.js';
import { medidasTexto } from './etapas.js';
const $ = (id) => document.getElementById(id), CARPETA = { Plane: 'casco', Wall: 'casco', Fixture: 'casco', Door: 'casco', City: 'ciudad', Image: 'pared', Furniture: 'muebles', Book: 'libros', Screen: 'pantallas', Device: 'aparatos', Part: 'aparatos', Wire: 'aparatos', Tool: 'aparatos', Light: 'luces', Cloth: 'ropa', Object: 'cosas', Switch: 'casco' };
const seguro = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
// Pinta una línea de código con los mismos colores que las letras del cuarto
export function pintarLinea(l) { const k = clases(l); let s = '', i = 0; while (i < l.length) { let j = i; while (j < l.length && k[j] === k[i]) j++; s += `<i class="k${k[i]}">${seguro(l.slice(i, j))}</i>`; i = j; } return s; }
let ultimo = null;
// a = lo que devuelve apuntar(); null oculta todo
export function mostrar(a, visible = true) {
  document.body.classList.toggle('codigo', visible); if (!visible) { ultimo = null; return; }
  if (!a) { if (ultimo !== null) { $('ficha').style.display = 'none'; ultimo = null; } return; }
  const o = a.o, d = o.min.map((q, i) => o.max[i] - q);
  if (ultimo !== o.i) {
    ultimo = o.i; $('ficha').style.display = 'block';
    $('pestana').innerHTML = `<b>${o.id}.js</b><span>cuarto › ${CARPETA[o.tipo] ?? 'cosas'} › ${o.id}.js</span>`;
    const propias = (o.lineas ?? []).filter((l) => !/^import/.test(l)), corte = propias.findIndex((l) => l.startsWith('export')), ver = corte > 0 ? propias.slice(0, Math.min(corte, 4)) : [];
    $('ficha').innerHTML = `<div>${pintarLinea(`const ${o.id}: ${o.tipo}`)}</div>${o.titulo ? `<div>${pintarLinea(`title: '${o.titulo.replace(/'/g, '’')}'`)}</div>` : ''}<div class="que">// ${seguro(o.que)}</div>${o.tipo === 'City' ? '' : `<div class="med">${d.map((q) => q.toFixed(2)).join(' × ')} m · ${d[2] > 0.5 ? 'fijo' : 'suelto'}</div>`}${ver.length && !o.titulo ? `<pre>${ver.map(pintarLinea).join('\n')}</pre>` : ''}`;
  }
  // línea y columna de la letra que está justo bajo la mira
  const n = a.n, plano = Math.abs(n[2]) > 0.8, u = plano ? a.p[0] : Math.abs(n[0]) > 0.7 ? a.p[1] : a.p[0], w = plano ? a.p[1] : a.p[2], mod = (x, m) => ((Math.floor(x) % m) + m) % m;
  $('linea').textContent = `Ln ${mod(-w / 0.0625, medidasTexto.NL) + 1}, Col ${mod(u / 0.03125, medidasTexto.NC) + 1}`;
}
