// Vuelve a generar texturas/portada_perro.png a partir de ../ENT-009_cuarto/portada_joshua_v2.webp
//   node herramientas/portada.mjs lomo   hace texturas/lomo_trueno.png a partir de ../ENT-009_cuarto/lomo_trueno.jpg
//   node herramientas/portada.mjs        (el filtro y sus valores están en portada.html)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const LOMO = process.argv[2] === 'lomo', SALE = LOMO ? 'texturas/lomo_trueno.png' : 'texturas/portada_perro.png';
const perfil = mkdtempSync(join(tmpdir(), 'portada-edge-'));
const html = execFileSync('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--user-data-dir=${perfil}`, '--virtual-time-budget=20000', '--dump-dom', pathToFileURL(fileURLToPath(new URL('./portada.html', import.meta.url))).href + (LOMO ? '#lomo' : '')], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 55000, stdio: ['ignore', 'pipe', 'ignore'] });
try { rmSync(perfil, { recursive: true, force: true }); } catch { /* Edge tarda en soltar */ }
const m = html.match(/data-png="data:image\/png;base64,([^"]+)"/); if (!m) throw new Error('El filtro no terminó');
writeFileSync(new URL(`../${SALE}`, import.meta.url), Buffer.from(m[1], 'base64')); console.log(SALE, Math.round(m[1].length * 0.75 / 1024), 'KB');
