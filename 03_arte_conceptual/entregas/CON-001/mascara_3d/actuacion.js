// Actuacion de Owl para el mensaje: mira a un lado, gira despacio como una persona, se queda viendo a camara e inclina la cabeza a un lado y al otro sin soltar la mirada.
// Uso: node actuacion.js -> secuencia/actuacion.gif   (node actuacion.js curvas = solo imprime el movimiento). Los cuadros van a la carpeta temporal y se retoman si se corta.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),zlib=require('zlib'),crypto=require('crypto');
const FPS=12.5,DUR=15,W=320,H=372,SPP=7,N=Math.round(FPS*DUR);
// claves [segundo, valor]; cada canal arranca y termina a su propio tiempo, que es lo que quita lo robotico
const GIRO=[[0,-23],[1.4,-23],[1.9,-24.2],[5.1,16.8],[6,15.6],[15,15.9]],            // toma impulso, gira y se asienta
 TORSO=[[0,-4],[2.2,-4],[5.8,2.5],[7.5,2],[15,2]],                                   // los hombros siguen tarde y poco
 CABECEO=[[0,0],[1.7,0],[3.3,4.5],[5.4,-1],[6.4,0],[8.6,1.5],[10.4,1],[12.8,2],[15,1.2]], // la cabeza baja a media vuelta
 INCLINA=[[0,1],[1.8,1],[3.4,-1.5],[5.4,4],[6.6,4],[8.7,11],[10.4,10.4],[13,-3.2],[15,-2.8]]; // 4 = cabeza derecha
const mj=u=>u*u*u*(u*(u*6-15)+10),canal=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const [a,x]=K[i],[b,y]=K[i+1],u=Math.max(0,Math.min(1,(t-a)/(b-a)));return x+(y-x)*mj(Math.pow(u,.85));};
const pose=t=>[canal(GIRO,t)+.3*Math.sin(1.3*t+1)+.15*Math.sin(2.9*t),canal(CABECEO,t)+.25*Math.sin(1.7*t+2)+.1*Math.sin(3.7*t),canal(INCLINA,t)+.25*Math.sin(1.1*t),canal(TORSO,t)+.2*Math.sin(.9*t+.5),Math.sin(2*Math.PI*t/4.3+.35*Math.sin(2*Math.PI*t/4.3))].map(v=>+v.toFixed(3));
if(process.argv[2]==='curvas'){for(let t=0;t<=DUR;t+=.5)console.log(t.toFixed(1),pose(t).join('  '));process.exit();}
const huella=crypto.createHash('md5');for(const f of [__filename,path.join(__dirname,'montaje.js')])huella.update(fs.readFileSync(f));
const tmp=path.join(os.tmpdir(),'owl_actuacion_'+huella.digest('hex').slice(0,8));fs.mkdirSync(tmp,{recursive:true});const arch=i=>path.join(tmp,String(i).padStart(3,'0')+'.png');
const render=i=>new Promise((ok,mal)=>{if(fs.existsSync(arch(i)))return ok();const p=spawn(process.execPath,['montaje.js',arch(i)+'.tmp',W,H,SPP,0,-.6],{cwd:__dirname,env:{...process.env,OSCURO:'1',POSE:pose(i/FPS).join(',')},stdio:'ignore'});p.on('exit',c=>{if(c)return mal(Error('cuadro '+i));fs.renameSync(arch(i)+'.tmp',arch(i));ok();});});
function gris(f){const b=fs.readFileSync(f);let o=8;const d=[];while(o<b.length){const l=b.readUInt32BE(o);if(b.toString('latin1',o+4,o+8)==='IDAT')d.push(b.subarray(o+8,o+8+l));o+=l+12;}const r=zlib.inflateSync(Buffer.concat(d)),q=Buffer.alloc(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)q[y*W+x]=Math.min(254,r[y*(W*3+1)+1+x*3]);return q;}
function lzw(px){const out=[];let acc=0,nb=0,sz=9,sig=258,T=new Map();const put=c=>{acc|=c<<nb;nb+=sz;while(nb>=8){out.push(acc&255);acc>>>=8;nb-=8;}};put(256);let w=px[0];
  for(let i=1;i<px.length;i++){const k=px[i],q=w<<8|k,v=T.get(q);if(v!==undefined){w=v;continue;}put(w);if(sig<4096){T.set(q,sig++);if(sig-1===1<<sz&&sz<12)sz++;}else{put(256);T=new Map();sig=258;sz=9;}w=k;}
  put(w);put(257);if(nb)out.push(acc&255);const b=Buffer.from(out),r=[Buffer.from([8])];for(let i=0;i<b.length;i+=255){const s=b.subarray(i,i+255);r.push(Buffer.from([s.length]),s);}r.push(Buffer.from([0]));return Buffer.concat(r);}
(async()=>{const q=[...Array(N).keys()];await Promise.all([0,1,2].map(async()=>{while(q.length)await render(q.shift());}));
  const u=n=>[n&255,n>>8],p=[Buffer.from('GIF89a'),Buffer.from([...u(W),...u(H),0xF7,0,0]),Buffer.from(Array.from({length:768},(_,i)=>i/3|0)),Buffer.from([0x21,0xFF,11]),Buffer.from('NETSCAPE2.0'),Buffer.from([3,1,0,0,0])];let ant=null;
  for(let i=0;i<N;i++){const g=gris(arch(i)),d=Buffer.from(g);if(ant)for(let k=0;k<d.length;k++)if(Math.abs(g[k]-ant[k])<2){d[k]=255;g[k]=ant[k];}ant=g; // 255 = igual que el cuadro anterior
    p.push(Buffer.from([0x21,0xF9,4,i?5:4,...u(i===N-1?120:100/FPS),i?255:0,0,0x2C,0,0,0,0,...u(W),...u(H),0]),lzw(d));}
  p.push(Buffer.from([0x3B]));fs.writeFileSync(path.join(__dirname,'secuencia','actuacion.gif'),Buffer.concat(p));console.log('actuacion.gif',N,'cuadros');})();
