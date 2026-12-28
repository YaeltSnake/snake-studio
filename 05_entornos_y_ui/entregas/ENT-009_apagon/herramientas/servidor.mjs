// Servidor local mínimo: el navegador no carga módulos ni imágenes desde file://.
// Solo escucha en 127.0.0.1 y solo entrega archivos de esta carpeta.
//   node herramientas/servidor.mjs          sirve en http://127.0.0.1:8642/
//   node herramientas/servidor.mjs --abrir  y además abre Edge
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname, sep, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.md': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
};

export function iniciar(puerto) {
  const base = normalize(RAIZ + sep);
  const servidor = createServer(async (pide, responde) => {
    try {
      const ruta = decodeURIComponent(new URL(pide.url, 'http://local').pathname);
      const archivo = normalize(join(RAIZ, ruta.endsWith('/') ? ruta + 'index.html' : ruta));
      if (!archivo.startsWith(base)) { responde.writeHead(403); responde.end(); return; }
      const datos = await readFile(archivo);
      responde.writeHead(200, { 'Content-Type': TIPOS[extname(archivo).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
      responde.end(datos);
    } catch {
      responde.writeHead(404); responde.end('no existe');
    }
  });
  return new Promise((ok, mal) => {
    servidor.once('error', mal);
    servidor.listen(puerto, '127.0.0.1', () => ok(servidor));
  });
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const puerto = 8642;
  await iniciar(puerto);
  const url = `http://127.0.0.1:${puerto}/`;
  console.log(`Boceto en ${url}  (Ctrl+C para cerrar)`);
  if (process.argv.includes('--abrir')) spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
}
