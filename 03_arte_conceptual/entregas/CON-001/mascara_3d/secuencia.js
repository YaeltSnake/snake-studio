// Prueba de la secuencia de Owl: mira a un lado (cazador), gira solo la cabeza y se queda viendo a camara. Nunca perfil completo.
// Uso: node secuencia.js  -> secuencia/pose_XX.png, secuencia/giro_lento.gif, secuencia/giro_buho.gif   (node secuencia.js gif = solo rearma los gif)
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const N=18,W=400,H=464,DE=-26,A=18,dir=path.join(__dirname,'secuencia'),arch=i=>path.join(dir,'pose_'+String(i).padStart(2,'0')+'.png');
const suave=t=>t*t*t*(t*(t*6-15)+10),ang=i=>DE+(A-DE)*suave(i/(N-1));
function render(i){return new Promise((ok,mal)=>{const p=spawn(process.execPath,['montaje.js',arch(i),W,H,i===0||i===N-1?20:9,0,-.6],{cwd:__dirname,env:{...process.env,OSCURO:'1',CABEZA:String(ang(i)||.001)},stdio:'ignore'});p.on('exit',c=>c?mal(Error('pose '+i)):ok());});}
function gris(f){const b=fs.readFileSync(f);let o=8;const d=[];while(o<b.length){const l=b.readUInt32BE(o);if(b.toString('latin1',o+4,o+8)==='IDAT')d.push(b.subarray(o+8,o+8+l));o+=l+12;}const r=zlib.inflateSync(Buffer.concat(d)),q=Buffer.alloc(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)q[y*W+x]=r[y*(W*3+1)+1+x*3];return q;}
function lzw(px){const out=[];let acc=0,nb=0,sz=9,sig=258,T=new Map();const put=c=>{acc|=c<<nb;nb+=sz;while(nb>=8){out.push(acc&255);acc>>>=8;nb-=8;}};put(256);let w=px[0];
  for(let i=1;i<px.length;i++){const k=px[i],q=w<<8|k,v=T.get(q);if(v!==undefined){w=v;continue;}put(w);if(sig<4096){T.set(q,sig++);if(sig-1===1<<sz&&sz<12)sz++;}else{put(256);T=new Map();sig=258;sz=9;}w=k;}
  put(w);put(257);if(nb)out.push(acc&255);const b=Buffer.from(out),r=[Buffer.from([8])];for(let i=0;i<b.length;i+=255){const s=b.subarray(i,i+255);r.push(Buffer.from([s.length]),s);}r.push(Buffer.from([0]));return Buffer.concat(r);}
function gif(sal,cuadros){const u=n=>[n&255,n>>8],p=[Buffer.from('GIF89a'),Buffer.from([...u(W),...u(H),0xF7,0,0]),Buffer.from(Array.from({length:768},(_,i)=>i/3|0)),Buffer.from([0x21,0xFF,11]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0])],mem={};
  for(const [i,cs] of cuadros){mem[i]=mem[i]||lzw(gris(arch(i)));p.push(Buffer.from([0x21,0xF9,4,4,...u(cs),0,0,0x2C,0,0,0,0,...u(W),...u(H),0]),mem[i]);}p.push(Buffer.from([0x3B]));fs.writeFileSync(path.join(dir,sal),Buffer.concat(p));console.log(sal,cuadros.reduce((a,c)=>a+c[1],0)/100+' s');}
(async()=>{if(process.argv[2]!=='gif'){const q=[...Array(N).keys()];await Promise.all([0,1,2].map(async()=>{while(q.length)await render(q.shift());}));}
  gif('giro_lento.gif',[[0,180],...Array.from({length:N-2},(_,k)=>[k+1,9]),[N-1,260]]);          // giro continuo, 1,4 s
  gif('giro_buho.gif',[[0,220],[6,5],[9,5],[12,5],[15,5],[N-1,300]]);})();                          // golpe seco, 0,2 s
