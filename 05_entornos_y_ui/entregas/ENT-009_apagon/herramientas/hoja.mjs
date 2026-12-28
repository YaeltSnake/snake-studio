// Junta capturas en una hoja de 2 columnas: node herramientas/hoja.mjs salida.png captura1 captura2 ... (nombres de capturas/, sin .png)
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), [sale, ...n] = process.argv.slice(2), t = fs.mkdtempSync(path.join(os.tmpdir(), 'hoja-'));
if (!sale || !n.length) { console.log('uso: node herramientas/hoja.mjs salida.png captura1 captura2 ...'); process.exit(1); }
const edge = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const imgs = n.map((k) => `<img src="${pathToFileURL(path.join(aqui, '../capturas', k + '.png'))}" style="width:960px;height:540px">`).join('');
fs.writeFileSync(path.join(t, 'h.html'), `<body style="margin:0;background:#000;display:grid;grid-template-columns:960px 960px">${imgs}`);
execFileSync(edge, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${path.join(t, 'perfil')}`, '--hide-scrollbars', `--window-size=1920,${Math.ceil(n.length / 2) * 540}`, `--screenshot=${path.resolve(sale)}`, pathToFileURL(path.join(t, 'h.html')).href], { stdio: 'ignore', timeout: 60000 });
console.log(path.resolve(sale));
