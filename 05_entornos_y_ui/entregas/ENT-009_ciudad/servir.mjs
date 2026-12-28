// Sirve el prototipo ENT-009_apagon con la ciudad de esta carpeta, sin tocar sus archivos.
//   node servir.mjs --abrir
import { createServer } from 'node:http'; import { readFile, stat } from 'node:fs/promises'; import { join, normalize, extname, sep, resolve, dirname } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { spawn } from 'node:child_process';
export const AQUI = dirname(fileURLToPath(import.meta.url)); const RAIZ = resolve(AQUI, '../ENT-009_apagon');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
export function iniciar(puerto, nueva = true) {
  const servidor = createServer(async (pide, responde) => { const ruta = decodeURIComponent(new URL(pide.url, 'http://l').pathname); try {
    if (ruta === '/_taller') { responde.writeHead(200, { 'Content-Type': TIPOS['.html'] }); responde.end('<meta charset=utf-8>'); return; }
    const mio = ruta.startsWith('/nueva/') ? ruta.slice(7) : nueva && /^\/ciudad\/\w+\.png$/.test(ruta) ? ruta.slice(1) : null, base = mio ? AQUI : RAIZ, archivo = normalize(join(base, mio ?? (ruta.endsWith('/') ? `${ruta}index.html` : ruta)));
    if (!archivo.startsWith(normalize(base + sep))) { responde.writeHead(403); responde.end(); return; }
    const suyo = join(AQUI, 'cambios.mjs'), { CAMBIOS } = await import(`${pathToFileURL(suyo)}?v=${(await stat(suyo)).mtimeMs}`);
    let datos = await readFile(archivo); if (nueva && CAMBIOS[ruta]) datos = CAMBIOS[ruta](datos.toString('utf8'), JSON.parse(await readFile(join(AQUI, 'ciudad/datos.json'), 'utf8')));
    responde.writeHead(200, { 'Content-Type': TIPOS[extname(archivo).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }); responde.end(datos);
  } catch (e) { if (e.code !== 'ENOENT') console.error(ruta, e.message); responde.writeHead(404); responde.end('no existe'); } });
  return new Promise((ok, mal) => { servidor.once('error', mal); servidor.listen(puerto, '127.0.0.1', () => ok(servidor)); });
}
if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) { let puerto = 8643; for (;;) { try { await iniciar(puerto); break; } catch (e) { if (e.code !== 'EADDRINUSE' || puerto > 8652) throw e; puerto++; } } const url = `http://127.0.0.1:${puerto}/`; console.log(`Ciudad nueva en ${url}  (Ctrl+C para cerrar)`); if (process.argv.includes('--abrir')) spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref(); }
