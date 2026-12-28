// Pinta la ciudad y la compara con la anterior en la ventana real del prototipo.
//   node muestra.mjs pintar    dibuja los PNG de ciudad/ (unos 15 s)
//   node muestra.mjs despues   captura el cuarto con la ciudad nueva · antes: con la anterior
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
import { iniciar } from './servir.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url)), modo = process.argv[2] ?? 'despues', antes = modo === 'antes', n = ['despues', 'antes', 'pintar', 'anuncios'].indexOf(modo), parte = process.argv[3], extra = parte === 'a' ? 21 : parte === 'b' ? 22 : parte ? 10 + ['cielo', 'lejanos', 'medios', 'tras', 'cercanos', 'piezas', 'cables', 'gente'].indexOf(process.argv[3]) : 0, WEB = 8670 + n + extra, CDP = 9370 + n + extra, W = `http://127.0.0.1:${WEB}`, espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const dir = join(AQUI, 'capturas'); mkdirSync(dir, { recursive: true }); const servidor = await iniciar(WEB, !antes), perfil = mkdtempSync(join(tmpdir(), 'ciudad-edge-'));
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--use-angle=d3d11', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let ws, id = 0, mal = 0; const pend = new Map();
const enviar = (method, params = {}) => new Promise((ok, no) => { pend.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params })); });
const js = async (e) => { const r = await enviar('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
try {
  let url; for (let i = 0; i < 100 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch { /* arrancando */ } if (!url) await espera(150); }
  ws = new WebSocket(url); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onclose = () => { console.log('Se cerró la conexión con Edge'); edge.kill(); process.exit(1); };
  ws.onmessage = (e) => { const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') { mal++; console.log('ERROR', m.params.exceptionDetails.exception?.description); }
    const p = pend.get(m.id); if (p) { pend.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); } };
  await enviar('Page.enable'); await enviar('Runtime.enable'); await enviar('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  if (modo === 'pintar') {
    const solo = process.argv[3];
    await enviar('Page.navigate', { url: `${W}/_taller` }); await espera(400); mkdirSync(join(AQUI, 'ciudad'), { recursive: true });
    for (const c of ['cielo', 'lejanos', 'medios', 'tras', 'cercanos', 'piezas', 'cables', 'gente'].filter((c) => !solo || c === solo)) { const t = Date.now(), largo = await js(`import('/nueva/${c === 'gente' ? 'figuras' : 'pintar'}.js').then(m=>(window._p=(m.pintar?.${c}??m.${c})().toDataURL('image/png').split(',')[1]).length)`); let b = ''; for (let k = 0; k < largo; k += 5e5) b += await js(`_p.slice(${k},${k + 5e5})`); writeFileSync(join(AQUI, 'ciudad', `${c}.png`), Buffer.from(b, 'base64')); console.log(c, `${Date.now() - t} ms`); }  // en pedazos: un mensaje de varios MB atora la conexión
    if (!solo || solo === 'cercanos') writeFileSync(join(AQUI, 'ciudad', 'datos.json'), JSON.stringify(await js(`import('/nueva/pintar.js').then(m=>({planos:m.PLANOS,teles:m.TELES,ambares:m.AMBARES,luces:m.LUCES,anuncios:m.ANUNCIOS}))`)));
  } else {
  const t0 = Date.now(); await enviar('Page.navigate', { url: `${W}/?prueba=1` }); await espera(400); let l = false; for (let i = 0; i < 300 && !l; i++) { await espera(100); l = await js('window.listo===true'); } console.log('carga', ((Date.now() - t0) / 1000).toFixed(1), 's'); if (!l) throw new Error('No cargó');
  await js('prueba.iniciar();prueba.saltar(1);prueba.avanzar(2)');
  if (modo === 'anuncios') {  // la secuencia completa, paso a paso
    const st = () => js('JSON.parse(JSON.stringify(ciudadAnuncios))'), ver = (r, i, s) => js(`Object.assign(prueba.E.vista,{r:${r},i:${i},x:0});for(let k=0;k<${Math.round(s * 5)};k++)prueba.avanzar(0.2,0.05)`), foto = async (q) => { await js("document.querySelectorAll('body > :not(canvas)').forEach(e=>e.style.visibility='hidden')"); const f = await enviar('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(dir, `anuncio_${q}.png`), Buffer.from(f.data, 'base64')); }, di = (ok, q, s) => { console.log(ok ? 'bien ' : 'FALLA', q, JSON.stringify(s)); if (!ok) mal++; }, entrar = "Object.assign(prueba.E,{x:-0.3,y:0.9,rumbo:10,incl:0});prueba.avanzar(0.05);prueba.usar();prueba.avanzar(1.2)";
    let s; await js(`prueba.saltar(1);${entrar}`);
    if (parte !== 'b') {
    await ver(0, 0, 9); s = await st(); di(s.h < 0 && s.c < 0, 'de frente a la avenida no cambia nada', [s.h, s.c]); await foto('1_normal');
    for (let i = 0; i < 4; i++) { await ver(24, 11, 1.6); await ver(-27, 6, 1.6); } s = await st(); di(s.h < 0 && s.c < 0, 'miradas rápidas no cambian nada', [s.mh, s.mc]);
    await ver(0, 0, 2); await ver(24, 11, 3.6); await foto('2_baja'); await ver(24, 11, 1.4); s = await st(); di(s.h > 0 && s.frios === 0, 'mirar la hamburguesa: STILL HUNGRY?', [s.h, s.frios]); await foto('3_hambre'); await ver(24, 11, 3); s = await st(); di(s.frios === 1 && s.c < 0, 'seguir mirando: fideos fríos', [s.frios, s.c]); await foto('4_frios');
    await ver(-27, 6, 3.6); await foto('5_cel_hora'); await ver(-27, 6, 2.4); await foto('6_cel_puntos'); await ver(-27, 6, 1.8); s = await st(); di(s.c > 3.9 && s.g < 0, 'mirar el celular: We can help.', [s.c, s.g]); await foto('7_cel_ayuda');
    await ver(-6, 2, 2); await ver(-6, 2, 5.4); s = await st(); di(s.di === 1 && s.apagadas === s.total && s.total > 15, 'THANK YOU con las ventanas apagadas', [s.apagadas, s.total]); await foto('8_gracias');
    await ver(0, 1, 8); s = await st(); di(s.hecho && s.h < 0 && s.frios === 0 && s.apagadas === 0, 'todo vuelve a la normalidad', [s.h, s.c, s.apagadas]); await ver(24, 11, 6); s = await st(); di(s.h < 0 && s.g < 0, 'no se repite', s.h);
    }
    if (parte === 'a') throw 0;
    s = await st(); di(s.cara === 2, 'la persona sigue de espaldas', s.cara); await ver(-28, -13, 2.4); s = await st(); di(s.cara === 2, 'antes de 3 s no voltea', s.mb); await js('for(let k=0;k<16;k++)prueba.avanzar(0.2,0.05)'); s = await st(); di(s.cara === 1, 'mirar la biblioteca: la persona voltea', s.cara); await foto('9_voltea'); await enviar('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1440, deviceScaleFactor: 1, mobile: false }); await espera(300); await js('prueba.dibujar()'); { const f = await enviar('Page.captureScreenshot', { format: 'png', clip: { x: 300, y: 500, width: 1400, height: 900, scale: 1 } }); writeFileSync(join(dir, 'anuncio_persona.png'), Buffer.from(f.data, 'base64')); } await enviar('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await espera(200);
    await js(`prueba.saltar(3);${entrar}`); s = await st(); di(s.vuelta === 'volviste', 'en píxeles: WELCOME BACK', s.vuelta); await foto('10_volviste');
    await js(`prueba.saltar(1);prueba.avanzar(1);prueba.saltar(3);${entrar}`); s = await st(); di(s.vuelta === 'noMiraste', "en píxeles sin asomarte: YOU DIDN'T LOOK", s.vuelta); await foto('11_no_miraste');
  } else {
  for (const [nom, x, y, r, i] of [['cuarto', -0.3, 0.2, 4, 0], ['ventana', -0.1, 1.15, 6, 3], ['afuera', 0, 2.6, 0, 3], ['afuera_der', 0, 2.6, 22, 6], ['paso_izq', -0.75, 1.3, 8, 1], ['paso_der', 0.75, 1.3, -14, 1]]) { await js(`document.querySelectorAll('body > :not(canvas)').forEach(e=>e.style.visibility='hidden');Object.assign(prueba.E,{x:${x},y:${y},rumbo:${r},incl:${i},ojos:1.6});prueba.dibujar()`); const f = await enviar('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(dir, `${antes ? 'antes' : 'despues'}_${nom}.png`), Buffer.from(f.data, 'base64')); }
  await js('Object.assign(prueba.E,{x:-0.1,y:1.15,rumbo:6,incl:3})'); console.log('ms por cuadro', JSON.stringify(await js('prueba.medir(40)')));
  if (!antes) {  // asomarse: entra, se mueve, regresa al mismo lugar
    await js("document.querySelectorAll('body > :not(canvas)').forEach(e=>e.style.visibility='hidden');prueba.saltar(1);Object.assign(prueba.E,{x:-0.3,y:0.9,rumbo:10,incl:0});prueba.avanzar(0.05)"); const et = await js('prueba.objetivo()?.[1]');
    await js('prueba.usar();prueba.avanzar(0.45)'); const tomar = async (q) => { const f = await enviar('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(dir, `asomo_${q}.png`), Buffer.from(f.data, 'base64')); }; await tomar('subiendo'); await js('prueba.avanzar(1)'); await tomar('centro');
    for (const [q, r, i, x] of [['azoteas', 0, 5, 0], ['biblioteca', -14, -9, -0.5], ['izq', -14, -4, -0.5], ['der', 14, -4, 0.5], ['abajo', 0, -11, 0], ['arriba', 0, 9, 0]]) { await js(`Object.assign(prueba.E.vista,{r:${r},i:${i},x:${x}});prueba.dibujar()`); await tomar(q); }
    await enviar('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1440, deviceScaleFactor: 1, mobile: false }); await espera(300);  // acercamiento de la calle, en tres momentos
    for (const k of [1, 2, 3]) { await js(`prueba.avanzar(1.7);Object.assign(prueba.E.vista,{r:${k === 3 ? -9 : 6},i:-11,x:0});prueba.dibujar()`); const f = await enviar('Page.captureScreenshot', { format: 'png', clip: { x: k === 3 ? 700 : 900, y: k === 3 ? 480 : 1000, width: 1280, height: k === 3 ? 720 : 440, scale: 1 } }); writeFileSync(join(dir, `calle_${k}.png`), Buffer.from(f.data, 'base64')); }
    await js('Object.assign(prueba.E.vista,{r:-14,i:-9,x:-0.5});prueba.dibujar()'); { const f = await enviar('Page.captureScreenshot', { format: 'png', clip: { x: 60, y: 560, width: 1100, height: 720, scale: 1 } }); writeFileSync(join(dir, 'biblioteca_cerca.png'), Buffer.from(f.data, 'base64')); }
    await enviar('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await espera(200);
    { const corte = await js(`(()=>{const ve=()=>window.ciudadAvisos.flat().map((a)=>a.visible?1:0).join('');let a=ve(),se=0,vu=0,n=0;while((!se||!vu)&&n<75){prueba.avanzar(1);const b=ve();for(let i=0;i<a.length;i++){if(a[i]<b[i])se++;if(a[i]>b[i])vu++}a=b;n++}prueba.avanzar(2);Object.assign(prueba.E.vista,{r:8,i:-3,x:0});prueba.dibujar();return {se,vu,segundos:n}})()`); console.log(corte.se && corte.vu ? 'bien  se corta y vuelve un servicio' : 'FALLA corte', JSON.stringify(corte)); if (!corte.se || !corte.vu) mal++; await tomar('corte'); }
    console.log('ms asomado', JSON.stringify(await js('prueba.medir(40)')).slice(0, 80));
    const fin = await js('prueba.usar();prueba.avanzar(1.2);({x:prueba.E.x,y:prueba.E.y,a:prueba.E.asomo})'), ok = /ventana/.test(et) && Math.abs(fin.x + 0.3) < 0.01 && Math.abs(fin.y - 0.9) < 0.01 && fin.a === 0; console.log(ok ? 'bien  asomarse y volver' : 'FALLA asomarse', et, JSON.stringify(fin)); if (!ok) mal++;
  }
  if (!antes) {  // que haya movimiento, y que las otras dos vueltas sigan en pie
    const mov = await js(`(()=>{const f=()=>{prueba.dibujar();const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d');g.drawImage(document.getElementById('escena'),0,0);return g.getImageData(560,300,120,240).data};Object.assign(prueba.E,{x:0,y:1.5,rumbo:0,incl:0});const a=f();prueba.avanzar(1);Object.assign(prueba.E,{x:0,y:1.5,rumbo:0,incl:0});const b=f();let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>40)n++;return n/(a.length/4)*100})()`);
    console.log(mov > 1 ? 'bien  hay movimiento' : 'FALLA movimiento', `${mov.toFixed(1)} % de la avenida cambió en 1 s`); if (mov <= 1) mal++;
    await js('prueba.saltar(3);Object.assign(prueba.E,{x:0.3,y:0.9,rumbo:-10,incl:0});prueba.avanzar(0.05)'); const oe = await js('prueba.objetivo()?.[1]'); await js('prueba.usar();prueba.avanzar(1.2)'); { const f = await enviar('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(dir, 'asomo_pixeles.png'), Buffer.from(f.data, 'base64')); }
    const sale = await js("prueba.saltar(5);Object.assign(prueba.E,{x:0,y:0.9,rumbo:0});prueba.objetivo()"); console.log(/ventana/.test(oe) && !sale ? 'bien  píxeles sí, binario no' : 'FALLA asomo en otras vueltas', oe, sale); if (!/ventana/.test(oe) || sale) mal++;
    for (const [s, q] of [[3, 'pixeles'], [5, 'binario']]) { await js(`prueba.saltar(${s});prueba.avanzar(0.1);Object.assign(prueba.E,{x:0,y:0.6,rumbo:0,incl:0,ojos:1.6});prueba.dibujar()`); const f = await enviar('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(dir, `vuelta_${q}.png`), Buffer.from(f.data, 'base64')); }
  }
  }
  }
  console.log(modo, 'listo, errores:', mal);
} catch (e) { if (e === 0) console.log('parte lista, errores:', mal); else { console.log('FALLA', e.message); mal++; } } finally { if (ws) ws.onclose = null; edge.kill(); servidor.close?.(); await espera(500); try { rmSync(perfil, { recursive: true, force: true }); } catch { /* Edge aún cierra */ } process.exit(mal ? 1 : 0); }
