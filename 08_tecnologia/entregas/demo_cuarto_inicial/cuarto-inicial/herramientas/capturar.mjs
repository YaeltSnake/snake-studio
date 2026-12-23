// Capturas sin ventana con el Edge que ya está instalado, por el protocolo de
// depuración. No instala nada. Deja los PNG en capturas/.
//   node herramientas/capturar.mjs            todas
//   node herramientas/capturar.mjs entrada    solo las que contengan «entrada»
//   node herramientas/capturar.mjs ciudad     vuelve a generar los PNG de la ciudad (ciudad/)
//   LLUVIA_T=2.5 node herramientas/capturar.mjs lluvia   la lluvia en otro segundo
//   node herramientas/capturar.mjs rayo                  el rayo antes, en pleno y después
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { iniciar, RAIZ } from './servidor.mjs';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PUERTO_WEB = 8643, PUERTO_CDP = 9333;

const TOMAS = [];
// Segundo fijo de la lluvia: el mismo cuadro en cada captura. Se cambia con LLUVIA_T=2.5
const T = Number(process.env.LLUVIA_T ?? 2);
for (const [cam, ancho, alto, extra] of [
  ['entrada', 1536, 880, ''], ['escritorio', 1536, 880, ''],
  ['lineas', 1280, 800, '&lineas=1&estilo=gris'], ['planta', 880, 880, '&lineas=1&estilo=gris'],
]) {
  const estilos = extra ? [''] : ['realista', 'pintado', 'gris'];
  for (const e of estilos) {
    const sufijo = e ? `_${e}` : '';
    TOMAS.push({ nombre: `${cam}${sufijo}`, ancho, alto, url: `?cam=${cam}&limpio=1&t=${T}${extra}${e ? `&estilo=${e}` : ''}` });
    if (e !== 'pintado') TOMAS.push({ nombre: `${cam}${sufijo}_calco`, ancho, alto, url: `?cam=${cam}&limpio=1&t=${T}&calco=0.5${extra}${e ? `&estilo=${e}` : ''}` });
  }
}
for (const cam of ['ventana_izq', 'ventana_der', 'lluvia']) TOMAS.push({ nombre: `${cam}_realista`, ancho: 1280, alto: 800, url: `?cam=${cam}&limpio=1&t=${T}&estilo=realista` });
// El rayo: un cuadro antes, uno en pleno y uno después (segundos desde que cae). RAYO_T=0.2
// toma solo ese momento. Uno más sin sombra: como se vería con la calidad baja del motor.
const MOMENTOS = process.env.RAYO_T ? [Number(process.env.RAYO_T)] : [-0.5, 0.015, 0.6];
for (const cam of ['lluvia', 'escritorio', 'entrada']) {
  const [ancho, alto] = cam === 'lluvia' ? [1280, 800] : [1536, 880];
  for (const s of MOMENTOS) TOMAS.push({ nombre: `rayo_${cam}_t${s}`, ancho, alto, url: `?cam=${cam}&limpio=1&t=${T}&rayo=${s}&estilo=realista` });
  if (cam === 'escritorio' && !process.env.RAYO_T) TOMAS.push({ nombre: 'rayo_escritorio_t0.015_sin_sombra', ancho, alto, url: `?cam=${cam}&limpio=1&t=${T}&rayo=0.015&sombrarayo=0&estilo=realista` });
}
TOMAS.push({ nombre: 'materiales', ancho: 1400, alto: 1500, url: 'materiales.html', pagina: true });
// La ciudad va primero: el cuarto carga sus PNG.
TOMAS.unshift({ nombre: 'ciudad', ancho: 1400, alto: 1200, url: 'ciudad.html', pagina: true, exportar: 'ciudad' });

const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

function conectar(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pendientes = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') console.log('ERROR en la página:', m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.log('consola:', m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (!m.id || !pendientes.has(m.id)) return;
    const { ok, mal } = pendientes.get(m.id);
    pendientes.delete(m.id);
    m.error ? mal(new Error(m.error.message)) : ok(m.result);
  };
  return new Promise((ok, mal) => {
    ws.onerror = () => mal(new Error('No se pudo conectar con Edge'));
    ws.onopen = () => ok({
      enviar(metodo, params = {}) {
        const i = ++id;
        ws.send(JSON.stringify({ id: i, method: metodo, params }));
        return new Promise((ok2, mal2) => pendientes.set(i, { ok: ok2, mal: mal2 }));
      },
      cerrar() { ws.close(); },
    });
  });
}

async function paginaDeEdge() {
  for (let i = 0; i < 50; i++) {
    try {
      const lista = await (await fetch(`http://127.0.0.1:${PUERTO_CDP}/json/list`)).json();
      const pagina = lista.find((t) => t.type === 'page');
      if (pagina) return pagina.webSocketDebuggerUrl;
    } catch { /* todavía no arranca */ }
    await esperar(200);
  }
  throw new Error('Edge no abrió una página');
}

const filtro = process.argv[2] ?? '';
const tomas = TOMAS.filter((t) => t.nombre.includes(filtro));
const carpeta = join(RAIZ, 'capturas');
mkdirSync(carpeta, { recursive: true });

const servidor = await iniciar(PUERTO_WEB);
const perfil = mkdtempSync(join(tmpdir(), 'boceto-edge-'));
const edge = spawn(EDGE, [
  '--headless=new', `--remote-debugging-port=${PUERTO_CDP}`, `--user-data-dir=${perfil}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader', 'about:blank',
], { stdio: 'ignore' });

let fallos = 0;
try {
  const cdp = await conectar(await paginaDeEdge());
  await cdp.enviar('Page.enable');
  await cdp.enviar('Runtime.enable');
  for (const t of tomas) {
    await cdp.enviar('Emulation.setDeviceMetricsOverride', { width: t.ancho, height: t.alto, deviceScaleFactor: 1, mobile: false });
    await cdp.enviar('Page.navigate', { url: `http://127.0.0.1:${PUERTO_WEB}/${t.url}` });
    let listo = false;
    for (let i = 0; i < 300 && !listo; i++) {
      await esperar(100);
      const r = await cdp.enviar('Runtime.evaluate', { expression: 'window.listo === true', returnByValue: true });
      listo = r.result.value === true;
    }
    if (!listo) { console.log(`FALLÓ ${t.nombre}: la página no terminó de dibujar`); fallos++; continue; }
    if (t.exportar) {
      const dir = join(RAIZ, t.exportar);
      mkdirSync(dir, { recursive: true });
      const n = (await cdp.enviar('Runtime.evaluate', { expression: 'window.capas.length', returnByValue: true })).result.value;
      for (let i = 0; i < n; i++) {
        const a = (await cdp.enviar('Runtime.evaluate', { expression: `window.capas[${i}]`, returnByValue: true })).result.value;
        writeFileSync(join(dir, a.archivo), Buffer.from(a.datos, 'base64'));
        console.log(`ok ${t.exportar}/${a.archivo}`);
      }
    }
    const foto = await cdp.enviar('Page.captureScreenshot', t.pagina ? { format: 'png', captureBeyondViewport: true } : { format: 'png' });
    writeFileSync(join(carpeta, `${t.nombre}.png`), Buffer.from(foto.data, 'base64'));
    console.log(`ok ${t.nombre}.png`);
  }
  cdp.cerrar();
} finally {
  edge.kill();
  servidor.close();
  // Edge tarda en soltar sus archivos: se reintenta unos segundos.
  for (let i = 0; i < 10; i++) {
    await esperar(500);
    try { rmSync(perfil, { recursive: true, force: true }); break; } catch { if (i === 9) console.log(`No pude borrar ${perfil}`); }
  }
}
process.exit(fallos ? 1 : 0);
