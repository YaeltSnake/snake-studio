// Filma la demo del cuarto (TEC-006, solo lectura) y guarda los cuadros en cuarto/.
// cuarto/so.png es el sistema recién abierto: sale de apertura.html. El mural usa la imagen de C:/snake-bocetos si existe.
// Uso: node cuarto.mjs [todo|viaje|reflejo]     viaje = acercamiento a la laptop; reflejo = lo que devuelve la pantalla apagada
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, mkdtemp } from 'node:fs/promises';
import { join, normalize, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { spawn } from 'node:child_process';
const AQUI=dirname(fileURLToPath(import.meta.url)),DEMO=join(AQUI,'../../../../08_tecnologia/entregas/demo_cuarto_inicial/cuarto-inicial'),OUT=join(AQUI,'cuarto');
const TIPO={'.html':'text/html','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg'};
const srv=createServer(async(q,s)=>{try{let p=decodeURIComponent(new URL(q.url,'http://x').pathname),b=DEMO;if(p.startsWith('/ent/')){b=AQUI;p=p.slice(4);}const f=normalize(join(b,p));if(!f.startsWith(normalize(b+sep)))throw 0;const d=await readFile(f).catch(()=>readFile(join('C:/snake-bocetos/cuarto-inicial/referencias',p.split('/').pop())));s.writeHead(200,{'Content-Type':TIPO[extname(f)]??'application/octet-stream'});s.end(d);}catch{s.writeHead(404);s.end();}});
await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));const web=srv.address().port,cdp=9400+Math.floor(Math.random()*400),espera=ms=>new Promise(r=>setTimeout(r,ms));
const nav=spawn(process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port='+cdp,'--user-data-dir='+await mkdtemp(join(tmpdir(),'ent002c_')),'--window-size=1920,1080','about:blank'],{stdio:'ignore'});
let l;for(let i=0;i<50&&!l;i++){await espera(200);try{l=(await(await fetch(`http://127.0.0.1:${cdp}/json`)).json()).find(x=>x.type==='page');}catch{}}
const ws=new WebSocket(l.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={};ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)pend[m.id](m);else if(m.method==='Runtime.consoleAPICalled')console.log('consola',m.params.args.map(a=>a.value??a.description).join(' ').slice(0,300));else if(m.method==='Runtime.exceptionThrown')console.log('ERROR',m.params.exceptionDetails.exception?.description);};
const cmd=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}));}),ev=async x=>(await cmd('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result.result.value;
await cmd('Runtime.enable');await cmd('Page.navigate',{url:`http://127.0.0.1:${web}/ent/cuarto.html`});let ok;for(let i=0;i<240&&!ok;i++){await espera(250);ok=await ev('window.LISTO===true');}if(!ok){console.log('la demo no cargó');await cmd('Browser.close');process.exit(1);}
await mkdir(OUT,{recursive:true});const guarda=(n,u)=>writeFile(join(OUT,n+'.webp'),Buffer.from(u.split(',')[1],'base64'));
const parte=process.argv[2]??'todo';
if(parte!=='viaje'){await guarda('fondo',await ev('fondo()'));for(let i=0;i<17;i++){const u=(i-8)/8;await guarda('yo'+String(i).padStart(2,'0'),await ev(`yo(${(u*.30).toFixed(4)},${(u*.05).toFixed(4)})`));}}
if(parte!=='reflejo'){
const QUIETO=20,VIAJE=56,FPS=24;
for(let i=0;i<QUIETO+VIAJE;i++){const u=Math.max(0,(i-QUIETO)/(VIAJE-1));await guarda('c'+String(i).padStart(3,'0'),await ev(`toma(${u},${(3+i/FPS).toFixed(4)})`));}
const ap=await ev('fija()');await guarda('apagada',ap.s);await writeFile(join(OUT,'pantalla.json'),JSON.stringify(ap.P));console.log('pantalla',ap.P);}
await cmd('Browser.close');srv.close();process.exit();
