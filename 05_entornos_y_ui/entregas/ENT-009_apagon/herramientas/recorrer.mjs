// Recorre el prototipo con teclas y choques reales, toma capturas y mide. Usa la GPU de la máquina.
//   node herramientas/recorrer.mjs recorrido | vistas | etapas | medir | suave | real | puerta | cuarto | rack | cascada | js archivo.js
// Cada parte usa sus propios puertos: se pueden correr a la vez, menos 'medir' y 'real', que van solas.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { iniciar, RAIZ } from './servidor.mjs';
const PARTES = ['recorrido', 'vistas', 'etapas', 'medir', 'suave', 'real', 'puerta', 'cuarto', 'js', 'rack', 'cascada'], parte = process.argv[2] ?? 'recorrido', n = PARTES.indexOf(parte);
if (n < 0) throw new Error(`Partes: ${PARTES.join(', ')}`);
const WEB = 8650 + n, CDP = 9350 + n, espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
const dir = join(RAIZ, 'capturas'); mkdirSync(dir, { recursive: true });
const servidor = await iniciar(WEB), perfil = mkdtempSync(join(tmpdir(), 'apagon-edge-'));
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--use-angle=d3d11', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
let fallos = 0, ws, id = 0; const pend = new Map();
const enviar = (method, params = {}) => new Promise((ok, mal) => { pend.set(++id, { ok, mal }); ws.send(JSON.stringify({ id, method, params })); });
const js = async (e) => { const r = await enviar('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
const foto = async (nombre) => { const r = await enviar('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(dir, `${nombre}.png`), Buffer.from(r.data, 'base64')); };
const revisar = (que, bien, det = '') => { console.log(`${bien ? 'bien ' : 'FALLA'} ${que} ${det}`); if (!bien) fallos++; };
// ver: un punto del cuarto, dado al derecho (en el cuarto espejo se voltea solo). verP: un punto del pasillo
const verP = (x, y, r, i = 0) => js(`Object.assign(prueba.E,{x:${x},y:${y},rumbo:${r},incl:${i},ojos:1.6}); prueba.dibujar()`), ver = (x, y, r, i = 0) => verP(`${x}*prueba.E.espejo`, y, `${r}*prueba.E.espejo`, i);
// Camina a un punto apretando W, a pasos de 1/60 s. Devuelve dónde quedó.
const ir = (x, y, max = 12) => js(`(()=>{const p=prueba,E=p.E;let t=0,min=9,e0=E.estilo;p.teclas.add('w');while(Math.hypot(${x}-E.x,${y}-E.y)>0.12&&t<${max}&&E.estilo===e0){E.rumbo=Math.atan2(${x}-E.x,${y}-E.y)*180/Math.PI;p.avanzar(1/60);t+=1/60;min=Math.min(min,p.holgura().min)}p.teclas.delete('w');return{x:E.x,y:E.y,t,min,estilo:E.estilo,lugar:E.lugar,espejo:E.espejo,falta:Math.hypot(${x}-E.x,${y}-E.y)}})()`);

try {
  let url; for (let i = 0; i < 80 && !url; i++) { try { url = (await (await fetch(`http://127.0.0.1:${CDP}/json/list`)).json()).find((t) => t.type === 'page')?.webSocketDebuggerUrl; } catch { /* arrancando */ } if (!url) await espera(150); }
  ws = new WebSocket(url); await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') { console.log('ERROR', m.params.exceptionDetails.exception?.description); fallos++; } if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) console.log('consola:', m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 900)); const p = pend.get(m.id); if (p) { pend.delete(m.id); m.error ? p.mal(new Error(m.error.message)) : p.ok(m.result); } };
  await enviar('Page.enable'); await enviar('Runtime.enable');
  const [w, h] = ['medir', 'real', 'js'].includes(parte) ? [1920, 1080] : [1280, 720];
  await enviar('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  const t0 = Date.now(); await enviar('Page.navigate', { url: `http://127.0.0.1:${WEB}/${parte === 'real' ? '' : `?prueba=1${parte === 'suave' ? '&suave=1' : ''}`}` });
  let listo = false; for (let i = 0; i < 400 && !listo && !fallos; i++) { await espera(100); listo = await js('window.listo===true'); }
  if (!listo) throw new Error('La página no terminó de cargar');
  console.log(`carga ${((Date.now() - t0) / 1000).toFixed(1)} s · ${parte === 'real' ? '' : await js('prueba.gpu()')}`);
  if (parte !== 'real') await js('prueba.iniciar()');

  if (parte === 'recorrido') {
    revisar('empieza libre y con luz', await js("prueba.E.fase==='juego'&&prueba.E.energia===1")); await js('prueba.avanzar(0.5)'); await foto('01_con_luz');
    const libre = await ir(-0.4, 0); revisar('se puede caminar desde el principio', libre.falta < 0.15);
    await js('prueba.cortar();prueba.avanzar(2.5)'); revisar('la luz se va', await js('prueba.E.energia') === 0); await foto('02_sin_luz');
    await js('prueba.cortar();prueba.avanzar(2.5)'); revisar('la luz regresa', await js('prueba.E.energia===1&&prueba.E.pantalla===1')); await js('prueba.cortar();prueba.avanzar(2.5)');
    { await js('prueba.saltar(1);prueba.avanzar(0.2)'); await ver(-0.3, 0.7, 0, -20); revisar('la laptop invita a seguir', (await js('prueba.objetivo()'))?.[0] === 'hackear'); await js('prueba.usar();prueba.avanzar(4)'); await foto('03_hackeo'); await js('prueba.avanzar(prueba.guion.mensaje-prueba.E.hack+9)'); await foto('04_mensaje'); revisar('durante el mensaje hay luz y la vista se cierra en la laptop', await js("prueba.E.energia===1&&prueba.E.enfoque>0.9&&prueba.E.clave.n==='laptop'")); await js('prueba.avanzar(prueba.guion.fin-prueba.E.hack+2.5)'); revisar('al terminar el mensaje se va la luz', await js('prueba.E.sinLuz&&prueba.E.energia===0')); }
    revisar('la misión no revela nada', (await js("document.getElementById('mision').textContent")) === 'Misión: busca por qué se fue la luz');
    for (const [v, a, b] of [[1, 'bueno', 'codigo'], [2, 'codigo', 'retro']]) {
      let p = v === 1 ? await ir(0, -1.5) : await ir(0, -1.6); revisar(`vuelta ${v}: llega a la puerta`, p.falta < 0.15, JSON.stringify(p));
      const cerrada = await ir(0, -3.2, 2); revisar('la puerta cerrada detiene', cerrada.y > -2.2, `y=${cerrada.y.toFixed(2)}`);
      await js('prueba.E.rumbo=180;prueba.E.incl=0;prueba.usar();prueba.avanzar(0.7)'); await foto(`1${v}_puerta_abierta`);
      p = await ir(0, -3.8); revisar('sale al pasillo', p.falta < 0.15);
      await js('prueba.E.incl=0'); p = await ir(1.6, -3.82); await verP(1.6, -3.82, 62, 4); await foto(`2${v}_reloj`);
      { p = await ir(4.6, -3.5); await js('prueba.E.rumbo=0;prueba.E.incl=0;prueba.dibujar()'); const o = await js('prueba.objetivo()'); if (v === 1) { await js('prueba.usar();prueba.avanzar(0.1)'); revisar('la 404 contesta', o?.[2] === '404' && (await js("document.getElementById('mensaje').textContent")) === '404: Not Found', JSON.stringify(o)); await foto('404_vuelta1'); } else { revisar('en la segunda vuelta la 404 ya no está', !o, JSON.stringify(o)); await foto('404_vuelta2'); } }
      p = await ir(8.6, -3.9); await js('prueba.E.incl=0'); p = await ir(9.1, -6.5); revisar('el cuarto se mudó detrás de la salida', p.lugar === 'fin', `espejo ${p.espejo}`);
      p = await ir(9.1, -10); await js('prueba.avanzar(0.6)'); await foto(`3${v}_salida`);
      p = await ir(9.1, -12.9); await js('prueba.E.rumbo=180;prueba.usar();prueba.avanzar(0.7)'); await foto(`4${v}_salida_abierta`);
      revisar('antes de entrar todo tiene un solo estilo', await js(`prueba.info().estilo`) === a);
      p = await ir(9.1, -16.2, 4); revisar('entra y el estilo cambia al cerrarse', await js('prueba.info().estilo') === a && p.lugar === 'fin' || p.estilo === v, JSON.stringify(p));
      await js('prueba.avanzar(0.5)'); const e = await js('({e:prueba.info().estilo,l:prueba.E.lugar,s:prueba.E.espejo,x:prueba.E.x,y:prueba.E.y,r:prueba.E.rumbo%360,verP:prueba.info().verP})'); revisar(`ahora es ${b}`, e.e === b && !e.verP, JSON.stringify(e)); await foto(`5${v}_entra_${b}`);
    }
    // retro: volvió la luz, se puede salir, pero la salida está bloqueada; de regreso, la laptop
    let p = await ir(0, -1.6); await js('prueba.E.rumbo=180;prueba.E.incl=0;prueba.usar();prueba.avanzar(0.7)'); p = await ir(0, -3.8); revisar('en retro se puede volver a salir', p.falta < 0.15 && p.y < -3, JSON.stringify(p));
    p = await ir(3, -4.0); await js('prueba.E.rumbo=0;prueba.E.incl=14;prueba.avanzar(3)'); await foto('50_reloj_lleno'); p = await ir(8.6, -3.85); p = await ir(9.1, -6.5); await js('prueba.E.incl=0;prueba.dibujar()'); await foto('51_hacia_la_salida'); p = await ir(9.1, -12.9); await js('prueba.E.rumbo=180;prueba.dibujar()'); const bl = await js('prueba.objetivo()'); await js('prueba.usar();prueba.avanzar(1)'); revisar('la salida está bloqueada', bl?.[0] === 'bloqueada' && await js("prueba.E.puerta===0&&prueba.E.lugar==='inicio'&&/bloqueada/.test(document.getElementById('mensaje').textContent)")); await foto('52_bloqueada');
    p = await ir(9.1, -3.9); p = await ir(0, -3.8); await js('prueba.E.rumbo=0;prueba.usar();prueba.avanzar(0.7)'); p = await ir(0, -0.9); revisar('regresa al cuarto', p.falta < 0.15 && await js('prueba.E.casc') < 0, JSON.stringify(p));
    p = await ir(-0.3, 0.75); await js('prueba.E.rumbo=0;prueba.E.incl=-26;prueba.avanzar(1.5)'); revisar('acercarse no basta: la cascada espera a la laptop', await js('prueba.E.casc') < 0 && (await js('prueba.objetivo()'))?.[0] === 'revisar', JSON.stringify(p)); await js('prueba.usar();prueba.avanzar(0.1)'); revisar('con E en la laptop empieza la cascada', await js('prueba.E.casc') >= 0); await js('prueba.avanzar(prueba.dura+0.2)'); revisar('ahora es binario', await js('prueba.info().estilo') === 'binario');
    p = await ir(0, -1.6); p = await ir(-0.9, -1.95); p = await ir(-1.7, -1.95, 3); revisar('llega al conmutador', !!(await js('prueba.E.rumbo=270,prueba.objetivo()')), JSON.stringify(p)); await js('prueba.dibujar()'); await foto('60_conmutador');
    await js('prueba.usar();prueba.avanzar(0.5);prueba.E.rumbo=20;prueba.avanzar(1.6)'); await foto('61_nivel1'); await js('prueba.avanzar(4)'); await foto('62_final');
    revisar('termina', await js('prueba.E.fase') === 'fin');
  }
  if (parte === 'vistas') {
    const col = {};
    for (const [s, nom] of [[2, 'oscuras'], [4, 'codigo'], [6, 'retro'], [9, 'binario']]) {
      await js(`prueba.saltar(${s});prueba.avanzar(0.05)`); const m = 1;
      await ver(-0.355 * m, -2.05, -10 * m, -5); await foto(`v${s}_${nom}_entrada`);
      await ver(1.2 * m, -0.3, -80 * m, -3); await foto(`v${s}_${nom}_mural`);
      await ver(-0.9 * m, 0.9, 150 * m, -6); await foto(`v${s}_${nom}_puerta`);
      await ver(-0.3 * m, 0.55, 12 * m, -14); await foto(`v${s}_${nom}_escritorio`);
      // el mural, medido de frente: en las cuatro etapas
      await ver(-0.95 * m, 0.29, -90 * m, 0); await foto(`v${s}_${nom}_mural_frente`);
      col[nom] = await js(`(()=>{const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d');g.drawImage(document.getElementById('escena'),0,0);return [...g.getImageData(440,265,400,130).data]})()`);
      for (const meta of [[0, -1.6], [-0.4, 0.6]]) { const a = await js(`(()=>{const E=prueba.E;E.x=0;E.y=-1.4;return prueba.alcanzable([${meta[0]}*E.espejo,${meta[1]}],false)})()`); revisar(`${nom}: se llega a ${meta}`, a.mejor < 0.15, JSON.stringify(a)); }
    }
    { // el mural se compone según la etapa: cambia su materia, pero por bloques el dibujo (claros y oscuros) es el mismo
      const blq = (a) => { const o = []; for (let y = 0; y + 26 <= 130; y += 26) for (let x = 0; x + 25 <= 400; x += 25) { let s = 0; for (let j = 0; j < 26; j++) for (let i = 0; i < 25; i++) { const q = ((y + j) * 400 + x + i) * 4; s += a[q] * 0.3 + a[q + 1] * 0.55 + a[q + 2] * 0.15; } o.push(s / 650); } return o; }, me = (l) => l.reduce((s, q) => s + q, 0) / l.length, A = blq(col.oscuras), ma = me(A);
      for (const k of ['retro', 'codigo', 'binario']) { const B = blq(col[k]), mb = me(B); let ab = 0, aa = 0, bb = 0, d = 0; A.forEach((q, i) => { ab += (q - ma) * (B[i] - mb); aa += (q - ma) ** 2; bb += (B[i] - mb) ** 2; }); col.oscuras.forEach((q, i) => { d += Math.abs(q - col[k][i]); }); const r = ab / Math.sqrt(aa * bb), dm = d / col.oscuras.length; revisar(`mural en ${k}: mismo dibujo, otra materia`, r > 0.85 && dm > 3, `correlación ${r.toFixed(3)}, diferencia media ${dm.toFixed(1)} de 255`); }
      let rojo = 0, verde = 0; for (let i = 0; i < col.binario.length; i += 4) { rojo += Math.max(col.binario[i], col.binario[i + 2]); verde += col.binario[i + 1]; } revisar('mural en binario: verde', rojo < verde * 0.8, `rojo o azul ${(rojo / verde).toFixed(2)} del verde`); }
    for (const [s, nom] of [[3, 'bueno'], [5, 'codigo'], [7, 'retro']]) { await js(`prueba.saltar(${s});prueba.avanzar(0.05)`); await foto(`p${s}_${nom}_este`); await verP(3, -4.0, 0, 14);  await foto(`p${s}_${nom}_reloj_cerca`); await verP(1.5, -3.0, 215); await foto(`p${s}_${nom}_aviso`); await verP(8.6, -3.82, 90); await foto(`p${s}_${nom}_reloj`); await verP(9.1, -6, 180); await foto(`p${s}_${nom}_sur`); }
    { // el pasillo nunca cambia: la misma imagen, píxel por píxel, en las tres pasadas (sin contar el reloj)
      const l = await js(`(()=>{const p=prueba,E=p.E,o=[],c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d',{willReadFrequently:true});for(const [x,y,r] of [[4.5,-3.82,90],[1.5,-3.6,215],[9.1,-6,180],[9.1,-11.6,180]]){let a=null;for(const s of [3,5,7]){p.saltar(s);Object.assign(E,{x,y,rumbo:r,incl:0,enfoque:0});p.dibujar();g.drawImage(document.getElementById('escena'),0,0);const d=g.getImageData(0,0,1280,720).data.slice();if(!a)a=d;else{let n=0;for(let i=0;i<d.length;i+=4)if(d[i]!==a[i]||d[i+1]!==a[i+1]||d[i+2]!==a[i+2])n++;o.push(n)}}}return o})()`);
      revisar('el pasillo es idéntico en las tres pasadas', l.length === 8 && l.every((q) => q === 0), `píxeles distintos: ${l.join(' ')}`); }
  }
  if (parte === 'etapas') {  // código y binario: vistas, lo que se lee, el mural, la ficha y la cascada
    const V = { entrada: [-0.36, -2.0, -8, -5], silla: [-0.05, 0.55, 2, -10], librero: [0.35, 0.2, 90, -6], cama: [0.55, -0.25, 268, -20], sur: [-0.5, 0.35, 156, -13], mural: [1.2, -0.3, 280, -3], rincon: [-0.95, 0.5, 325, -44], lejos: [2.0, -2.0, -45, -6] };
    for (const [s, nom] of [[4, 'codigo'], [9, 'binario']]) { await js(`prueba.saltar(${s});prueba.avanzar(0.3)`); for (const [n, q] of Object.entries(V)) { await ver(...q); await foto(`e${s}_${n}`); }
      await ver(0, 1.3, 0, 0); await js("prueba.usar();prueba.avanzar(1.2)"); await foto(`e${s}_ventana`); revisar(`${nom}: la ventana no se usa`, await js('!prueba.objetivo()&&!prueba.E.asomar&&prueba.E.asomo===0')); }
    // cada celda visible debe traer el bit que le toca al nombre de su cosa
    const nombres = await js('prueba.etapas().cosas.map(o=>o.id)'); let malos = 0, total = 0; const letras = new Map(); await js('prueba.saltar(9);prueba.avanzar(0.1)');
    for (const q of Object.values(V)) { await ver(...q); const l = await js('prueba.leer(2)'); for (const [o, f, c, b, lee] of l) { const t = `${nombres[o]}.`, p = c + f * 24, bien = (t.charCodeAt((p >> 3) % t.length) >> (7 - (p & 7))) & 1; total++; if (b !== bien) malos++; if (lee) { const k = `${o}/${f}/${c >> 3}`; const z = letras.get(k) ?? Array(8).fill(null); z[c & 7] = b; letras.set(k, z); } } }
    const leido = new Map(); for (const [k, z] of letras) { if (z.includes(null)) continue; const [o, f, c] = k.split('/').map(Number), t = `${nombres[o]}.`; (leido.get(o) ?? leido.set(o, Array(t.length).fill('?')).get(o))[(c + f * 3) % t.length] = String.fromCharCode(parseInt(z.join(''), 2)); }
    const enteros = [...leido].filter(([o, l]) => l.join('') === `${nombres[o]}.`), mal = [...leido].filter(([o, l]) => l.some((x, i) => x !== '?' && x !== `${nombres[o]}.`[i]));
    revisar('cada carácter binario es el que le toca', total > 5000 && malos / total < 0.001 && !mal.length, `${malos} de ${total}`); console.log(`   nombre completo legible en ${enteros.length} de ${nombres.length} cosas desde ocho vistas; por ejemplo: ${enteros.slice(0, 12).map(([, l]) => l.join('').slice(0, -1)).join(', ')}`);
    // la ficha dice lo que se mira
    await js('prueba.saltar(4);prueba.avanzar(0.1)');
    for (const [q, id] of [[[0.35, 0.2, 90, -6], 'bookshelf|book|eastWall|duct'], [[-0.27, 0.95, 0, -38], 'laptop|crtGreen'], [[0, -1.2, 180, 0], 'door|peephole'], [[0, 0, 0, -80], 'rug'], [[0.5, -0.5, 268, -30], 'bed'], [[1.2, 0.3, 270, 0], 'mural'], [[0, 1.0, 0, 8], 'blinds|sky|farTowers|towers|street|northWall']]) { await ver(...q); const f = await js("({a:document.querySelector('#pestana b').textContent,f:document.getElementById('ficha').innerText,l:document.getElementById('linea').textContent})"); revisar(`ficha ${id.split('|')[0]}`, new RegExp(`^(${id})\\.js$`).test(f.a), JSON.stringify(f)); }
    const titulos = await js(`(()=>{const e=prueba.etapas(),t=new Set();for(let z=0.1;z<1.95;z+=0.02)for(let y=-0.84;y<1.18;y+=0.008){const m=prueba.E.espejo,o=[0.6*m,0.17,1.3],d=[1.95*m-o[0],y-o[1],z-o[2]],l=Math.hypot(...d),r=e.apuntar(o,d.map(q=>q/l),false);if(r?.o.titulo)t.add(r.o.titulo)}return [...t]})()`);
    { // todo compuesto: ningún píxel se queda sin letra o número
      const r = await js(`(async()=>{const T=await import('/libs/three.module.js'),p=prueba,r=p.render,e=p.etapas(),w=innerWidth,h=innerHeight,rt=new T.WebGLRenderTarget(w,h),px=new Uint8Array(w*h*4);let peor=[0,''];for(const s of [4,9])for(const [x,y,ru,inc] of [[-.36,-2,-8,-5],[-.05,.55,2,-10],[.35,.2,90,-6],[.9,.6,60,-10],[.55,-.25,268,-20],[-.5,.35,156,-13],[1.2,-.3,280,-3],[-.95,.5,325,-44],[0,0,20,45],[.4,-1.4,140,-35],[0,-.6,180,0],[.4,-1.6,200,-10]]){p.saltar(s);p.avanzar(.05);const m=p.E.espejo;Object.assign(p.E,{x:x*m,y,rumbo:ru*m,incl:inc});e.uniformes.crudo.value=1;p.salida(rt);p.dibujar();p.salida(null);r.readRenderTargetPixels(rt,0,0,w,h,px);e.uniformes.crudo.value=0;r.setRenderTarget(null);let k=0,c='';for(let j=3;j<px.length;j+=4)if(px[j]===255){if(!k++)c=((j>>2)%w)+','+(h-1-((j>>2)/w|0))}if(k>peor[0])peor=[k,s+' en '+x+','+y+' rumbo '+ru+', desde el píxel '+c]}rt.dispose();return peor})()`); revisar('todo está compuesto de código o binario', r[0] === 0, r[0] ? `${r[0]} píxeles sueltos en ${r[1]}` : 'doce vistas del cuarto por etapa'); }
    revisar('los libros dicen su título, con el perro y el trueno', titulos.length > 50 && titulos.includes('WHO WATCHES THE DOG?') && titulos.includes('THE LAST THUNDER RETURNS'), `${titulos.length} títulos`);
    // cascada ligera: en medio segundo cambia la ventana y casi nada del cuarto
    await js('prueba.saltar(9);prueba.avanzar(0.1)'); await ver(0.1, 0.9, 0, 4);
    const mov = await js(`(()=>{const p=prueba,c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d',{willReadFrequently:true}),f=()=>{g.drawImage(document.getElementById('escena'),0,0);return g.getImageData(0,0,1280,720).data};p.dibujar();const a=f().slice();p.avanzar(0.5);const b=f();const z=(x0,y0,x1,y1)=>{let n=0,t=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*1280+x)*4;t++;if(Math.abs(a[i+1]-b[i+1])>24)n++}return n/t*100};return{ventana:z(420,120,860,300),resto:z(0,440,1280,720)}})()`); revisar('cascada: se mueve la lluvia, no el cuarto', mov.ventana > 0.5 && mov.ventana < 25 && mov.resto < 3, JSON.stringify(mov));
  }
  if (parte === 'medir') {
    for (const [nom, s, x, y, r, puerta, casc] of [['cuarto con luz', 1, 0, -2, 0, 0], ['con luz, viendo la pantallita', 1, 0.3, -0.6, 150, 0], ['cuarto a oscuras', 2, 0, -2, 0, 0], ['cuarto con puerta abierta', 2, 0, 0.3, 180, 1], ['pasillo', 3, 0, -3.8, 90, 0], ['código', 4, 0, -2, 0, 0], ['código, librero', 4, -0.35, 0.2, -90, 0], ['código, puerta abierta', 4, 0, 0.3, 180, 1], ['pasillo, segunda vez', 5, 0, -3.8, 90, 0], ['retro con luz', 6, 0, -2, 0, 0], ['retro, puerta abierta', 6, 0, 0.3, 180, 1], ['pasillo, tercera vez', 7, 0, -3.8, 90, 0], ['cascada, cayendo', 8, -0.3, 0.62, 2, 0, 0.6], ['cascada, en los muros', 8, 0, -2, 0, 0, 2.6], ['binario', 9, 0, -2, 0, 0], ['binario, ventana de cerca', 9, 0, 1.2, 0, 0]].filter(([n]) => !process.env.SOLO || n.includes(process.env.SOLO))) {
      await js(`prueba.saltar(${s});Object.assign(prueba.E,{x:${x},y:${y},rumbo:${r},puerta:${puerta},meta:${puerta}});prueba.avanzar(${casc ?? 0.02},1/30)`);
      const m = await js(`(prueba.E.meta=${puerta},prueba.medir(120))`); console.log(`${nom.padEnd(28)} mediana ${m.mediana.toFixed(2)} ms · p95 ${m.p95.toFixed(2)} · máx ${m.max.toFixed(2)} · ${m.llamadas} llamadas · ${m.triangulos} triángulos`); if ((s === 4 || s === 9) && !puerta) console.log('   ', JSON.stringify(await js('prueba.partes()'))); if (process.env.FOTO) await foto(`m_${nom.replace(/\W+/g, '_')}`);
    }
  }
  if (parte === 'real') {  // sin modo de prueba: teclas del navegador y su propio ciclo
    const tecla = (type, key) => enviar('Input.dispatchKeyEvent', { type, key, ...(key.length === 1 ? { text: type === 'keyDown' ? key : undefined } : {}) }), pulsar = async (k) => { await tecla('keyDown', k); await tecla('keyUp', k); };
    const est = () => js('estado()');
    await pulsar('Enter'); await espera(800); revisar('Enter empieza libre y con luz', (await est()).fase === 'juego' && (await est()).energia === 1);
    await js("window.tirones=[];(()=>{let u=performance.now();const f=()=>{const n=performance.now();if(n-u>120)tirones.push([Math.round(n-u),+estado().reloj.toFixed(2)]);u=n;requestAnimationFrame(f)};requestAnimationFrame(f)})()");
    await espera(700); for (let i = 0; i < 3; i++) { await pulsar('l'); await espera(1400); } const tir = await js('tirones'); revisar('sin tirones de más de 120 ms al prender y apagar', tir.length === 0, JSON.stringify(tir)); revisar('L corta la luz', (await est()).energia === 0);
    { const a = await est(); await pulsar('1'); await espera(1200); const b = await est(); revisar('tecla 1: regresa la luz sin moverte', b.energia === 1 && a.x === b.x && a.y === b.y); await pulsar('2'); await espera(1200); const d = await est(); revisar('tecla 2: apagón sin moverte', d.energia === 0 && a.x === d.x && a.y === d.y); await pulsar('4'); await espera(300); await pulsar('2'); await espera(1200); const g = await est(); revisar('tecla 2 desde otra parte: cuarto y apagón', g.estilo === 'bueno' && g.energia === 0); }
    for (const [k, nom] of [['1', 'cuarto con luz'], ['3', 'pasillo'], ['4', 'código'], ['5', 'pasillo, segunda vez'], ['6', 'retro con luz'], ['7', 'pasillo, tercera vez'], ['9', 'binario'], ['8', 'cascada']]) {
      await pulsar(k); await espera(150); const a = await est(), t = k === '8' ? 's' : 'w'; await tecla('keyDown', t); await espera(700); await tecla('keyUp', t); const b = await est();
      revisar(`tecla ${k} y ${t.toUpperCase()}: ${nom}`, (k !== '8' || b.casc > 0) && Math.hypot(a.x - b.x, a.y - b.y) > 0.4, `avanzó ${Math.hypot(a.x - b.x, a.y - b.y).toFixed(2)} m`);
      const m = await js(`new Promise(ok=>{const r=[];let u=performance.now();const f=(a)=>{const n=performance.now();r.push(n-u);u=n;r.length<150?requestAnimationFrame(f):ok(r.slice(10).sort((a,b)=>a-b))};requestAnimationFrame(f)})`); console.log(`   entre cuadros: mediana ${m[70].toFixed(1)} ms, p95 ${m[133].toFixed(1)} ms`);
    }
  }
  if (parte === 'puerta') {
    // Abre desde varias distancias, por dentro y por fuera, y sigue la puerta 6 s: no debe cerrarse sola ni oscilar
    for (const [s, y, r] of [[1, -0.95, 180], [2, -0.75, 180], [2, -0.95, 180], [2, -1.5, 180], [2, -2.05, 180], [3, -2.9, 0], [3, -3.5, 0], [3, -3.95, 0], [4, -0.8, 180], [4, -2.05, 180], [5, -3.5, 0], [6, -0.8, 180], [6, -2.05, 180], [7, -3.5, 0]]) {
      const r2 = await js(`(()=>{const p=prueba,E=p.E;p.saltar(${s});Object.assign(E,{x:0,y:${y},rumbo:${r},salio:false});p.avanzar(0.05);const o=p.objetivo();p.usar();let giros=0,dir=0,a=E.puerta,x0=E.x,y0=E.y,mov=0;for(let i=0;i<360;i++){p.avanzar(1/60);const d=Math.sign(E.puerta-a);if(d&&dir&&d!==dir)giros++;if(d)dir=d;a=E.puerta;mov=Math.max(mov,Math.hypot(E.x-x0,E.y-y0))}return{o:o&&o[0],puerta:E.puerta,giros,mov}})()`);
      revisar(`parte ${s} desde y=${y}: abre y se queda abierta`, r2.o === 'puerta' && r2.puerta === 1 && r2.giros === 0 && r2.mov < 0.01, JSON.stringify(r2));
    }
    // Cerrada y vista desde el pasillo, la hoja se dibuja (no un hueco negro), en la A y en la salida
    for (const [s, lugar] of [[3, 'inicio'], [5, 'inicio'], [7, 'inicio'], [3, 'fin'], [5, 'fin']]) {
      const b = await js(`(()=>{const p=prueba,E=p.E;p.saltar(${s});if('${lugar}'==='fin'){Object.assign(E,{x:9.1,y:-6,salio:true});p.avanzar(0.05);Object.assign(E,{x:9.1,y:-12,rumbo:180})}else Object.assign(E,{x:0,y:-4.4,rumbo:0});p.dibujar();const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d');g.drawImage(document.getElementById('escena'),0,0);const d=g.getImageData(600,300,80,160).data;let q=0;for(let i=0;i<d.length;i+=4)q+=d[i]+d[i+1]+d[i+2];return{b:q/(d.length/4)/3,l:E.lugar}})()`);
      await foto(`c${s}_${lugar}`); revisar(`parte ${s}, puerta cerrada (${lugar})`, b.b > 10 && b.l === lugar, `brillo ${b.b.toFixed(1)}`);
    }
    // Temblor: con la puerta abierta, moverse 1 mm no debe cambiar la imagen de la hoja
    for (const [s, x, y, r] of [[2, -0.1, -1.6, 165], [2, -0.1, -2.9, 110], [3, -1.2, -3.6, 60], [6, 0.1, -1.6, 195], [7, -1.2, -3.6, 60]]) {
      const d = await js(`(()=>{const p=prueba,E=p.E;p.saltar(${s});Object.assign(E,{puerta:1,meta:1,signo:-1,salio:false});const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d',{willReadFrequently:true}),f=(k)=>{Object.assign(E,{x:${x}+k*0.001,y:${y},rumbo:${r},incl:0});p.dibujar();g.drawImage(document.getElementById('escena'),0,0);return g.getImageData(0,0,1280,720).data};f(0);let ant=f(0),peor=0;for(let k=1;k<8;k++){const b=f(k);let n=0;for(let i=0;i<b.length;i+=4)if(Math.abs(b[i]-ant[i])+Math.abs(b[i+1]-ant[i+1])+Math.abs(b[i+2]-ant[i+2])>60)n++;peor=Math.max(peor,n);ant=b}return peor/(1280*720)*100})()`);
      await foto(`d${s}_${r}`); console.log(`  temblor parte ${s} rumbo ${r}: ${d.toFixed(2)} % de los píxeles`); if (process.env.TOPE) revisar('sin temblor', d < Number(process.env.TOPE));
    }
  }
  if (parte === 'rack') {  // la batería según la etapa, el servidor que se cae y el pitido
    const est = () => js(`(()=>{const p=prueba,r=p.cuartos.bueno.raiz.children.find((o)=>o.userData.nombre==='rack'),f=r.children.slice(-3).map((o)=>o.visible);return{min:p.minutos(),luz:f[0],bat:f[1],srv:f[2],pitos:p.E.pitos??0}})()`), en = async (x, y, r, i) => ver(x, y, r, i);
    await js('prueba.saltar(1);prueba.avanzar(3)'); let a = await est(); revisar('con luz: conectada, dos servidores bien y sin pitido', a.min === null && a.luz && !a.bat && a.srv && a.pitos === 0, JSON.stringify(a)); await en(1.2, 0.25, 17, -35); await foto('k_luz');
    await js('prueba.cortar();prueba.avanzar(3)'); a = await est(); revisar('al irse la luz: 3 minutos, uno caído y el otro aguanta', a.min === 3 && !a.luz && a.bat && a.srv, JSON.stringify(a)); revisar('ya avisó una vez', a.pitos === 1, `${a.pitos}`);
    await js('prueba.avanzar(6)'); a = await est(); revisar('el otro servidor se apaga solo', a.bat && !a.srv, JSON.stringify(a)); await js('prueba.avanzar(28)'); a = await est(); revisar('pitido espaciado: 3 en 37 segundos', a.pitos === 3, `${a.pitos}`); await en(1.05, -0.1, 17.5, -45); await foto('k_oscuras');
    await js('prueba.cortar();prueba.avanzar(3)'); a = await est(); revisar('al volver la luz se recupera', a.min === null && a.luz && !a.bat && a.srv, JSON.stringify(a));
    for (const [s, m] of [[4, 2], [6, 1], [9, 0]]) { await js(`prueba.saltar(${s});prueba.avanzar(0.1)`); a = await est(); revisar(`parte ${s}: quedan ${m}`, a.min === m, JSON.stringify(a)); await en(1.05, -0.1, 17.5, -45); await foto(`k_${s}`); }
    const n0 = (await est()).pitos; await js('prueba.avanzar(30)'); revisar('en cero se queda callada', (await est()).pitos === n0);
    await js('prueba.saltar(4);prueba.avanzar(0.1)'); const vistas = new Set(); for (let r = 8; r < 32; r += 1.5) for (let i = -54; i < -12; i += 1.5) { const f = await js(`(()=>{Object.assign(prueba.E,{x:-1.15,y:0.1,rumbo:-${r},incl:${i},ojos:1.6});prueba.mover();const c=prueba.camara,p=c.position,m=c.matrixWorld.elements;return prueba.etapas().apuntar([p.x,-p.z,p.y],[-m[8],m[10],-m[9]],false)?.o.id})()`); if (f) vistas.add(f); }
    const faltan = ['rack', 'battery', 'batteryScreen', 'nas', 'piStack', 'server', 'deadServer', 'netSwitch'].filter((q) => !vistas.has(q)); revisar('en código, cada aparato del rack tiene su ficha', !faltan.length, faltan.join(', '));
  }
  if (parte === 'cuarto') {  // la recámara: con luz, a oscuras y en píxeles; enfoques, puerta y pantallita en vivo
    const luz = (k) => js(`prueba.saltar(${k ? 1 : 2});prueba.avanzar(0.05);prueba.E.enfoque=0;prueba.dibujar()`);
    const VISTAS = { sur: [-0.5, 0.35, 156, -13], cama: [0.55, -0.25, 268, -20], norte: [0.2, 0.2, 0, -14], entrada: [-0.36, -2.0, -8, -5], rincon: [-0.95, 0.5, 325, -44], librero: [0.4, 0.1, 88, -4], sudadera: [1.2, -1.25, 166, -7], tenis: [-0.62, -1.5, 191, -52], mirilla: [0.25, -1.5, 196, -6] };
    for (const [k, nom] of [[1, 'luz'], [0, 'oscuras']]) { await luz(k); for (const [n, q] of Object.entries(VISTAS)) if (k || ['sur', 'cama', 'norte', 'entrada', 'rincon'].includes(n)) { await ver(...q); await foto(`r_${n}_${nom}`); } }
    await luz(1);
    for (const [n, x, y, r, i] of [['pantallita', 0.8, -1.15, 172, -46], ['disco_perforado', -1.2, 1.0, 336, -64], ['rack', 1.2, 0.25, 17, -35], ['pantalla_bateria', 1.05, -0.05, 18, -46]]) { await ver(x, y, r, i); await js('prueba.avanzar(4)'); const f = await js('({k:prueba.E.enfoque,n:prueba.E.clave?.n,r:prueba.E.rumbo,i:prueba.E.incl})'); revisar(`el enfoque se cierra en ${n}`, f.k > 0.97 && f.n === n, JSON.stringify(f)); await foto(`enfoque_${n}`); }
    await js("prueba.teclas.add('s');prueba.avanzar(1);prueba.teclas.delete('s')"); revisar('al caminar se suelta', await js('prueba.E.enfoque') < 0.05);
    await ver(0.8, -1.15, 100, -20); await js('prueba.avanzar(2)'); revisar('mirando a otro lado no enfoca', await js('prueba.E.enfoque') === 0);
    await js('prueba.saltar(3);prueba.avanzar(0.05)'); await verP(3.1, -4.1, 0, 12); await js('prueba.avanzar(4)'); revisar('el enfoque se cierra en el reloj', await js("prueba.E.enfoque>0.97&&prueba.E.clave.n==='reloj'")); await foto('enfoque_reloj'); await luz(1);
    // Puertas 401, 403 y 404
    const tocar = (x, y, r) => js(`(()=>{const p=prueba;Object.assign(p.E,{x:${x},y:${y},rumbo:${r},incl:0});p.dibujar();const o=p.objetivo();if(o?.[0]==='vecina')p.usar();p.avanzar(0.05);return o?.[0]==='vecina'?document.getElementById('mensaje').textContent:null})()`);
    await js('prueba.saltar(2);prueba.saltar(3)'); revisar('401 y 403 contestan', await tocar(1.9, -4.2, 180) === '401: Unauthorized' && await tocar(4.9, -4.2, 180) === '403: Forbidden'); revisar('las demás solo están cerradas', await tocar(7.6, -3.5, 0) === 'Cerrada.');
    await js('prueba.saltar(5)'); revisar('sin tocarla, la 404 sigue ahí', await tocar(4.6, -3.5, 0) === '404: Not Found'); revisar('no desaparece en tu cara', await tocar(4.6, -3.5, 0) === '404: Not Found'); await js('prueba.saltar(7)'); revisar('tocada en la segunda, falta en la tercera', await tocar(4.6, -3.5, 0) === null); await verP(1.6, -3.9, 78); await foto('404_falta');
    await js('prueba.saltar(2);prueba.saltar(3)'); revisar('al empezar de nuevo, la 404 regresa', await tocar(4.6, -3.5, 0) === '404: Not Found'); await verP(1.6, -3.9, 78); await foto('404_esta'); await luz(1);
    // La ventana: los mensajes siguen en el cuarto retro según lo que alcanzaste a ver
    const asomar = () => js('(()=>{const p=prueba;Object.assign(p.E,{x:0,y:1.0,rumbo:0,incl:0,asomar:false,asomo:0});p.dibujar();if(p.objetivo()?.[0]!=="ventana")return false;p.usar();p.avanzar(1.3,1/30);return true})()'), quedarse = (r, seg) => js(`(()=>{const p=prueba;for(let t=0;t<${seg};t+=1/30){p.E.vista.r=${r};p.avanzar(1/30,1/30)}const a=ciudadAnuncios;return{v:a.vuelta,h:a.h,frios:a.frios,c:a.c,hecho:a.hecho}})()`), salir = () => js('prueba.usar();prueba.avanzar(1.3,1/30)');
    await js('prueba.saltar(2);prueba.saltar(6);prueba.avanzar(0.1)'); revisar('retro: la ventana se puede usar', await asomar()); let a = await quedarse(22, 1); revisar('sin haberte asomado: te lo dicen', a.v === 'noMiraste' && a.h < 0, JSON.stringify(a)); await foto('w_no_miraste'); a = await quedarse(22, 8); revisar('y después sale el que te perdiste', a.frios >= 1, JSON.stringify(a)); await foto('w_perdido');
    await js('prueba.saltar(2);prueba.avanzar(0.1)'); await asomar(); a = await quedarse(22, 9); await salir(); await js('prueba.saltar(6);prueba.avanzar(0.1)'); await asomar(); const b1 = await quedarse(-24, 2); revisar('viste uno: el que falta aparece pronto', a.frios >= 1 && a.c < 0 && b1.v !== 'noMiraste' && b1.frios >= 1 && b1.c > 0, JSON.stringify([a, b1])); await foto('w_faltaba');
    await js('prueba.saltar(2);prueba.avanzar(0.1)'); await asomar(); await quedarse(22, 9); await quedarse(-24, 9); a = await quedarse(22, 13); await salir(); await js('prueba.saltar(6);prueba.avanzar(0.1)'); await asomar(); const b2 = await quedarse(22, 1); revisar('viste todo: WELCOME BACK', a.hecho && b2.v === 'volviste', JSON.stringify([a, b2])); await foto('w_volviste'); await salir(); await luz(1);
    for (const m of [[-1.0, 0.8], [1.3, -1.5], [-0.3, 1.0], [-1.7, -1.75], [1.4, 0.2]]) { const a = await js(`(()=>{const E=prueba.E;E.x=0;E.y=-1.4;return prueba.alcanzable([${m}],false)})()`); revisar(`se llega a ${m}`, a.mejor < 0.15, JSON.stringify(a)); }
    for (const [s, sg] of [['adentro', 1], ['afuera', -1]]) { await luz(1); await js(`Object.assign(prueba.E,{puerta:1,meta:1,signo:${sg}})`); await ver(-0.5, 0.2, 155, -14); await js('prueba.avanzar(0.3)'); await foto(`puerta_hacia_${s}`); }
    await js('prueba.saltar(6);prueba.avanzar(0.05)'); await ver(-0.5, 0.35, 156, -13); await foto('r_sur_retro'); await ver(0.55, -0.25, 268, -20); await foto('r_cama_retro'); await ver(-0.95, 0.5, 325, -44); await foto('r_rincon_retro');
    await luz(1); await ver(-0.05, 0.75, 2, -14); await foto('r_silla_luz'); await luz(0); await ver(-0.05, 0.75, 2, -14); await foto('r_silla_oscuras');
  }
  if (parte === 'cascada') {  // de retro a binario: qué tanto cambió, en qué orden, y que no destelle
    const verde = `(()=>{const c=document.createElement('canvas');c.width=640;c.height=360;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(document.getElementById('escena'),0,0,640,360);const d=g.getImageData(0,0,640,360).data;let v=0,b=0;for(let i=0;i<d.length;i+=4){if(d[i+1]>d[i]*1.25&&d[i+1]>d[i+2]*1.15)v++;b+=d[i]*.2126+d[i+1]*.7152+d[i+2]*.0722}return[v/(d.length/4),b/(d.length/4)]})()`;
    await js('prueba.saltar(8);prueba.avanzar(0.05)'); const t0 = await js('[prueba.E.x,prueba.E.y]'); await js("prueba.teclas.add('s');prueba.avanzar(0.6);prueba.teclas.delete('s')"); const t1 = await js('[prueba.E.x,prueba.E.y]'); revisar('desde que brota puedes caminar', Math.hypot(t0[0] - t1[0], t0[1] - t1[1]) > 0.8);
    { const m = await js('(()=>{const p=prueba,E=p.E;p.saltar(8);Object.assign(E,{rumbo:140,incl:5});p.avanzar(p.dura-0.3);return{r:E.rumbo,i:E.incl,f:p.camara.fov,c:E.casc}})()'); revisar('nadie te mueve la mirada', m.r === 140 && m.i === 5 && m.f === 68 && m.c > 0, JSON.stringify(m)); }
    // hoja: brota de la laptop; luego, desde el centro del cuarto y hacia el mural
    await js('prueba.saltar(8)'); let t = 0; for (const [i, [q, ...v]] of [[0.45], [0.8], [1.2], [1.6], [2.0, 0.5, -1.6, -12, -4], [2.5, 0.5, -1.6, -12, -4], [3.0, 0.5, -1.6, -12, -4], [3.6, 0.5, -1.6, -12, -4], [4.2, 0.5, -1.6, -12, -4], [4.5, 1.0, 0, -82, 0], [4.8, 1.0, 0, -82, 0], [5.4, 1.0, 0, -82, 0]].entries()) { if (v.length) await ver(...v); await js(`prueba.avanzar(${q - t},1/60)`); t = q; await foto(`n_${String(i + 1).padStart(2, '0')}`); }
    await js('prueba.avanzar(0.6)'); revisar('termina en binario y con la misión del conmutador', await js("prueba.info().estilo==='binario'&&/conmutador/.test(document.getElementById('mision').textContent)"));
    // desde un punto fijo, el binario solo avanza
    await js('prueba.saltar(8)'); const pasos = []; for (let q = 0; q < 11; q++) { await js('prueba.avanzar(0.5,1/60)'); await ver(0.6, -1.7, -14, -3); pasos.push((await js(verde))[0]); }
    revisar('desde lejos, el binario solo crece', pasos.every((v, i) => !i || v > pasos[i - 1] - 0.02) && pasos[1] < 0.15 && pasos.at(-1) > 0.85, pasos.map((v) => v.toFixed(2)).join(' '));
    for (const s of [false, true]) {  // destellos: subidas de brillo seguidas de bajada, de más de 10 %, en un segundo cualquiera (límite: 3)
      const l = await js(`(()=>{const p=prueba;p.suave(${s});p.saltar(8);const o=[],c=document.createElement('canvas');c.width=160;c.height=90;const g=c.getContext('2d',{willReadFrequently:true});for(let i=0;i<120;i++){p.avanzar(1/20,1/20);g.drawImage(document.getElementById('escena'),0,0,160,90);const d=g.getImageData(0,0,160,90).data;let b=0;for(let k=0;k<d.length;k+=4)b+=d[k]*.2126+d[k+1]*.7152+d[k+2]*.0722;o.push(b/14400/255)}p.suave(false);return o})()`);
      const picos = []; let base = l[0], alto = l[0], sube = false; l.forEach((v, i) => { if (sube) { if (v > alto) alto = v; else if (alto - v > 0.1) { picos.push(i / 20); sube = false; base = v; } } else { if (v < base) base = v; else if (v - base > 0.1) { sube = true; alto = v; } } }); const peor = Math.max(0, ...picos.map((a) => picos.filter((b) => b >= a && b < a + 1).length));
      revisar(`destellos ${s ? 'reducidos' : 'normales'}: ninguno repetido`, peor <= 1, `${picos.length} en toda la cascada; salto mayor entre cuadros ${(Math.max(...l.slice(1).map((v, i) => Math.abs(v - l[i]))) * 100).toFixed(1)} %`); }
  }
  if (parte === 'js') {  // corre un archivo suelto en la página, para medir o tomar fotos: si devuelve una imagen (toDataURL), la guarda en capturas/js.jpg
    const r = await js(readFileSync(process.argv[3], 'utf8')); if (typeof r === 'string' && r.startsWith('data:image')) { writeFileSync(join(dir, 'js.jpg'), Buffer.from(r.split(',')[1], 'base64')); console.log(join(dir, 'js.jpg')); } else console.log(JSON.stringify(r, null, 1)); }
  if (parte === 'suave') {
    // Al entrar, un estilo se funde en el otro: entre cuadros casi no cambia nada, pero al final sí es otro
    for (const [s, de, a] of [[3, 'con luz', 'codigo'], [5, 'codigo', 'retro']]) {
      const r = await js(`(()=>{const p=prueba,E=p.E;p.saltar(${s});Object.assign(E,{x:9.1,y:-6,salio:true});p.avanzar(0.05);Object.assign(E,{x:9.1,y:p.FIN.y+1.2,rumbo:180,incl:0,puerta:1,meta:1});const c=document.createElement('canvas');c.width=320;c.height=180;const g=c.getContext('2d',{willReadFrequently:true}),o=[];let u=null,uno=null;for(let i=0;i<140;i++){p.avanzar(1/30,1/30);g.drawImage(document.getElementById('escena'),0,0,320,180);const d=g.getImageData(0,0,320,180).data.slice();const dif=(q)=>{let n=0;for(let k=0;k<d.length;k+=4)n+=Math.abs(d[k]-q[k])+Math.abs(d[k+1]-q[k+1])+Math.abs(d[k+2]-q[k+2]);return n/(d.length/4*3)/2.55};if(u)o.push(dif(u));u=d;uno??=d;if(i===139)o.push(dif(uno))}return{e:p.info().estilo,total:o.pop(),mayor:Math.max(...o)}})()`);
      revisar(`de ${de} a ${a}: se funde, sin salto`, r.e === a && r.mayor < 1.5 && r.total > r.mayor * 2, `mayor cambio entre cuadros ${r.mayor.toFixed(2)} %, en total ${r.total.toFixed(1)} %`);
    }
    // brillo medio cuadro a cuadro durante el apagón, con y sin la opción
    for (const s of [false, true]) {
      const r = await js(`(()=>{const p=prueba;p.suave(${s});p.saltar(0);p.avanzar(0.3);p.cortar();const c=document.createElement('canvas');c.width=1280;c.height=720;const g=c.getContext('2d',{willReadFrequently:true}),o=[];for(let i=0;i<100;i++){p.avanzar(1/60);g.drawImage(document.getElementById('escena'),0,0);const d=g.getImageData(0,0,1280,720).data;let q=0;for(let k=0;k<d.length;k+=4)q+=(d[k]*.2126+d[k+1]*.7152+d[k+2]*.0722);o.push(q/(d.length/4))}return o})()`);
      let sub = 0, salto = 0; for (let i = 1; i < r.length; i++) { if (r[i] - r[i - 1] > 1) sub++; salto = Math.max(salto, Math.abs(r[i] - r[i - 1])); }
      console.log('  mayores subidas:', r.slice(1).map((v, i) => +(v - r[i]).toFixed(2)).sort((a, b) => b - a).slice(0, 5).join(', '));
      console.log(`destellos ${s ? 'reducidos' : 'normales'}: brillo ${r[0].toFixed(1)} -> ${r.at(-1).toFixed(1)}, subidas ${sub}, salto mayor entre cuadros ${salto.toFixed(1)}`);
      revisar('subidas de brillo', s ? sub === 0 : sub <= 2);
    }
  }
} catch (e) { console.log('ERROR', e.stack); fallos++; } finally {
  try { await enviar('Browser.close'); } catch { /* ya cerró */ } ws?.close(); edge.kill(); servidor.close();
  for (let i = 0; i < 10; i++) { await espera(300); try { rmSync(perfil, { recursive: true, force: true }); break; } catch { /* Edge tarda en soltar */ } }
}
process.exit(fallos ? 1 : 0);
