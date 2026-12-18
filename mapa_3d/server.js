'use strict';
// Servidor local del mapa 3D. Sin dependencias: solo Node 18 o superior.
// Lee el repositorio (tickets, libro de ideas) y calcula el estado; nunca escribe.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(process.env.REPO || path.join(__dirname, '..'));
const PUB = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 8787);
const HOST = '127.0.0.1'; // solo tu máquina

const ABIERTOS = ['sin trabajar', 'en pulido', 'lista para aprobar'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };

const leer = p => { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return null; } };
const lineas = t => t.split(/\r?\n/);
const campo = (t, nombre) => {
  const m = t.match(new RegExp('^-\\s*' + nombre + ':\\s*(.*)$', 'mi'));
  return m ? m[1].trim() : '';
};

function normEstado(v) {
  const s = (v || '').toLowerCase();
  if (!s || s.includes('|')) return 'sin trabajar'; // plantilla sin llenar
  for (const e of [...ABIERTOS, 'canon', 'pausada', 'descartada']) if (s.startsWith(e)) return e;
  return 'sin trabajar';
}

function departamentos() {
  const out = {};
  for (const n of fs.readdirSync(ROOT)) {
    const m = n.match(/^(\d\d)_/);
    if (m && fs.statSync(path.join(ROOT, n)).isDirectory()) out[m[1]] = n;
  }
  return out;
}

function leerTickets(carpetas, diasEstancado) {
  const hoy = new Date();
  const tickets = [];
  for (const [k, carpeta] of Object.entries(carpetas)) {
    const dir = path.join(ROOT, carpeta, 'tickets');
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.md'))) {
      const t = leer(path.join(dir, f));
      if (!t) continue;
      const h = (lineas(t).find(l => l.startsWith('# ')) || '').replace(/^#\s*/, '');
      const m = h.match(/^([A-Z]{3}-\d{3})\s*:\s*(.*)$/);
      const id = m ? m[1] : f.replace(/\.md$/, '');
      const titulo = m ? m[2] : h;
      const estado = normEstado(campo(t, 'Estado'));
      const prio = campo(t, 'Prioridad');
      const act = campo(t, 'Última actividad');
      const d = /^\d{4}-\d{2}-\d{2}$/.test(act) ? new Date(act + 'T00:00:00') : null;
      const dias = d ? Math.floor((hoy - d) / 86400000) : null;
      tickets.push({
        id, titulo, dpto: k, estado,
        critico: /cr[ií]tico/i.test(prio) && !prio.includes('|'),
        depende: (campo(t, 'Depende de').match(/\b[A-Z]{3}-\d{3}\b/g) || []),
        dias, estancado: ABIERTOS.includes(estado) && dias !== null && dias > diasEstancado
      });
    }
  }
  const porId = Object.fromEntries(tickets.map(t => [t.id, t]));
  for (const t of tickets) {
    t.bloqueado = ABIERTOS.includes(t.estado) && t.depende.some(d => porId[d] && porId[d].estado !== 'canon');
  }
  // un ticket que bloquea a 2 o más abiertos cuenta como crítico
  const bloquea = {};
  for (const t of tickets) if (ABIERTOS.includes(t.estado)) for (const d of t.depende) bloquea[d] = (bloquea[d] || 0) + 1;
  for (const t of tickets) if (ABIERTOS.includes(t.estado) && (bloquea[t.id] || 0) >= 2) t.critico = true;
  return tickets;
}

function leerLibro() {
  const t = leer(path.join(ROOT, '01_oficina_principal', 'libro_de_ideas.md'));
  const filas = [];
  if (t) for (const l of lineas(t)) {
    if (!l.trim().startsWith('|')) continue;
    const c = l.split('|').slice(1, -1).map(x => x.trim());
    if (/^I-\d+/.test(c[0])) filas.push(c);
  }
  const ideas = new Set(filas.map(c => c[0]));
  const sinTicket = new Set(filas.filter(c => !/[A-Z]{3}-\d{3}/.test(c[4] || '')).map(c => c[0]));
  return { total: ideas.size, sinTicket: sinTicket.size };
}

function estado() {
  const cfg = JSON.parse(leer(path.join(__dirname, 'etapas_base.json')) || '{}');
  const base = cfg.base || {};
  const reglas = cfg.reglas || { 2: 1, 3: 4, 4: 10 };
  const dias = cfg.dias_estancado || 7;
  const carpetas = departamentos();
  const tickets = leerTickets(carpetas, dias);
  const depts = {};
  const etapas = {};
  for (const k of Object.keys(carpetas)) {
    const ts = tickets.filter(t => t.dpto === k);
    const ab = ts.filter(t => ABIERTOS.includes(t.estado));
    const canon = ts.filter(t => t.estado === 'canon').length;
    let et = Number(base[k] || 1);
    for (const e of [2, 3, 4]) if (canon >= Number(reglas[e])) et = Math.max(et, e);
    etapas[k] = et;
    const partes = [];
    const c = ab.filter(t => t.critico).length, s = ab.filter(t => t.estancado).length, b = ab.filter(t => t.bloqueado).length;
    if (c) partes.push(c + ' crítico' + (c > 1 ? 's' : ''));
    if (s) partes.push(s + ' estancado' + (s > 1 ? 's' : ''));
    if (b) partes.push(b + ' bloqueado' + (b > 1 ? 's' : ''));
    depts[k] = {
      carpeta: carpetas[k], pendientes: ab.length, criticos: c, estancados: s, bloqueados: b, canon,
      resumen: (ab.length ? ab.length + ' pendiente' + (ab.length > 1 ? 's' : '') + (partes.length ? ' (' + partes.join(', ') + ')' : '') : 'Sin pendientes') + ' · ' + canon + ' en canon',
      tickets: ts.sort((a, b2) => a.id.localeCompare(b2.id)).map(t => ({ id: t.id, titulo: t.titulo, estado: t.estado, critico: t.critico, bloqueado: t.bloqueado, estancado: t.estancado }))
    };
  }
  const libro = leerLibro();
  return {
    generado: new Date().toISOString(), etapas, depts,
    ideas: { total: libro.total, sinTicket: libro.sinTicket, texto: libro.total + ' idea' + (libro.total === 1 ? '' : 's') + ' en el libro, ' + libro.sinTicket + ' sin ticket' }
  };
}

const server = http.createServer((req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/estado') {
      res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify(estado()));
    }
    const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.join(PUB, path.normalize(rel).replace(/^(\.\.[\/\\])+/, ''));
    if (!file.startsWith(PUB)) { res.writeHead(403); return res.end('403'); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end('404'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  } catch (e) {
    res.writeHead(500); res.end('Error: ' + e.message);
  }
});

server.listen(PORT, HOST, () => {
  console.log('Mapa 3D del estudio: http://localhost:' + PORT);
  console.log('Repositorio leído: ' + ROOT + ' (solo lectura)');
});
