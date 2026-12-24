// Owl en 3D: cabeza, mascara canon en relieve y cuerpo. Unidades: 100 px de la mascara = 1.
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
// contornos canon de mascara/mascara.js, sin cambios
const MASK='M400 234C340 232 272 196 206 130C222 200 236 262 232 318C222 352 210 388 214 424C228 482 244 524 266 548C298 578 330 592 352 610C372 642 388 670 400 694C412 670 428 642 448 610C470 592 502 578 534 548C556 524 572 482 586 424C590 388 578 352 568 318C564 262 578 200 594 130C528 196 460 232 400 234Z';
const EYE='M250 386C298 388 346 410 380 436C373 478 342 495 308 489C272 481 253 440 250 386Z';
const BROW='M204 124C236 222 312 296 400 340L400 414C350 395 298 384 240 376C234 300 224 200 204 124Z';
const BEAK='M400 398C420 420 436 446 434 470C428 522 412 568 400 620C388 568 372 522 366 470C364 446 380 420 400 398Z';
function poly(d){const o=[];let c;for(const m of d.matchAll(/([MCL])([^MCLZ]*)/g)){const q=m[2].trim().split(/\s+/).map(Number);
  if(m[1]==='M'){c=q;o.push(c);}else if(m[1]==='L'){c=q;o.push(c);}else for(let i=0;i<q.length;i+=6){const a=c,p=q.slice(i,i+6);
    for(let k=1;k<=16;k++){const t=k/16,u=1-t;o.push([0,1].map(e=>u*u*u*a[e]+3*u*u*t*p[e]+3*u*t*t*p[2+e]+t*t*t*p[4+e]));}c=p.slice(4);}}return o;}
function sd(P,x,y){let b=1e9,s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[j],[bx,by]=P[i],dx=bx-ax,dy=by-ay,h=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
  b=Math.min(b,(x-ax-dx*h)**2+(y-ay-dy*h)**2);if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)s=!s;}return (s?-1:1)*Math.sqrt(b);}
// mapas: X 180..620, Y 100..720, paso 1 px
const X0=180,Y0=100,NW=441,NH=621;
const fs=require('fs'),CACHE=require('path').join(require('os').tmpdir(),'owl_escena_'+require('crypto').createHash('md5').update(fs.readFileSync(__filename)).digest('hex').slice(0,10)+'.bin'); // los mapas se calculan una vez
function mapas(){const M=poly(MASK),E=poly(EYE),B=poly(BROW),K=poly(BEAK),sil=new Float32Array(NW*NH),h=new Float32Array(NW*NH);
  if(fs.existsSync(CACHE)){const b=fs.readFileSync(CACHE),q=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));sil.set(q.subarray(0,NW*NH));h.set(q.subarray(NW*NH));return {sil,h,M,E};}
  for(let j=0;j<NH;j++)for(let i=0;i<=220;i++){const px=X0+i,py=Y0+j,x=(px-400)/100,y=(430-py)/100;
    const m=sd(M,px,py),e=sd(E,px,py),b=-sd(B,px,py),k=-sd(K,px,py);
    let z=Math.sqrt(2.45*2.45-x*x)-2.45;                       // envuelve la cabeza
    z+=.2*Math.exp(-Math.abs(x)/.55)-.1*Math.max(0,-y-.6)**2-.10*Math.max(0,y-1.4)**2;
    z+=.2*Math.exp(-(((px-282)/46)**2)-(((py-530)/34)**2));     // pomulo
    z-=.13*Math.exp(-((Math.max(0,e)/15)**2));                  // cuenca hundida
    z+=.2*smooth((b+1)/7);                                      // placa del ceño con bisel
    if(k>-1)z+=(.12+.26*smooth((py-500)/100))*smooth((k+1)/4)+.021*Math.max(0,k); // la punta se despega del menton
    else z-=.07*Math.exp(-((k/9)**2))*smooth((py-470)/60);          // pico: dos caras y filo
    z-=.05*(1-smooth(-m/9));                                    // canto exterior redondeado
    const s=Math.max(m,-e)/100;for(const q of [i,440-i]){sil[j*NW+q]=s;h[j*NW+q]=z;}}
  {const T=CACHE+process.pid+require("worker_threads").threadId;fs.writeFileSync(T,Buffer.concat([Buffer.from(sil.buffer),Buffer.from(h.buffer)]));fs.renameSync(T,CACHE);}
  return {sil,h,M,E};}
const {sil,h,M,E}=mapas();
function bil(t,x,y){x=clamp(x*100+400-X0,0,NW-1.001);y=clamp(430-y*100-Y0,0,NH-1.001);const i=x|0,j=y|0,u=x-i,v=y-j,k=j*NW+i;
  return (t[k]*(1-u)+t[k+1]*u)*(1-v)+(t[k+NW]*(1-u)+t[k+NW+1]*u)*v;}
// transformaciones: la cabeza gira y se inclina sobre el cuello
const YAW=-18*Math.PI/180,PITCH=9*Math.PI/180,ROLL=-4*Math.PI/180,PIV=[0,-2.2,-1.5],BYAW=10*Math.PI/180;
const mul=(A,B)=>[0,1,2].map(i=>[0,1,2].map(j=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j]));
const Ry=a=>[[Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)]],Rx=a=>[[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]],Rz=a=>[[Math.cos(a),-Math.sin(a),0],[Math.sin(a),Math.cos(a),0],[0,0,1]];
const BAJA=.65,HR=mul(Ry(YAW),mul(Rx(PITCH),Rz(ROLL))),BR=Ry(BYAW);
const ap=(R,v)=>[R[0][0]*v[0]+R[0][1]*v[1]+R[0][2]*v[2],R[1][0]*v[0]+R[1][1]*v[1]+R[1][2]*v[2],R[2][0]*v[0]+R[2][1]*v[1]+R[2][2]*v[2]];
const ti=(R,v)=>[R[0][0]*v[0]+R[1][0]*v[1]+R[2][0]*v[2],R[0][1]*v[0]+R[1][1]*v[1]+R[2][1]*v[2],R[0][2]*v[0]+R[1][2]*v[1]+R[2][2]*v[2]];
const head2w=v=>{const r=ap(HR,[v[0]-PIV[0],v[1]-PIV[1],v[2]-PIV[2]]);return [r[0]+PIV[0],r[1]+PIV[1]-BAJA,r[2]+PIV[2]];};
const w2head=v=>{const r=ti(HR,[v[0]-PIV[0],v[1]+BAJA-PIV[1],v[2]-PIV[2]]);return [r[0]+PIV[0],r[1]+PIV[1],r[2]+PIV[2]];};
const cap=(p,a,b,r)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],t=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]));return Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)-r;};
const ell=(p,c,r)=>{const x=(p[0]-c[0])/r[0],y=(p[1]-c[1])/r[1],z=(p[2]-c[2])/r[2],k=Math.hypot(x,y,z),g=Math.hypot(x/r[0],y/r[1],z/r[2]);return g<1e-6?-1:k*(k-1)/g;};
const smin=(a,b,k)=>{const q=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-q*q*k*.25;};
const SK=[[0,.45,-2.05],[1.72,2.6,1.95]];
function maskD(q){ // solido de la mascara, en espacio cabeza
  if(q[2]>1.2||q[2]<-2.4||Math.abs(q[0])>2.6||q[1]>3.7||q[1]<-3.3)return 1;
  const z=bil(h,q[0],q[1]),ox=Math.max(0,Math.abs(q[0])-2.19),oy=Math.max(0,q[1]-3.29,-2.9-q[1]);let s=bil(sil,q[0],q[1]);
  s=s+Math.hypot(ox,oy);const f=Math.abs(q[2]-z+.16)-.16;return s>0&&f>0?Math.hypot(s,f):Math.max(s,f*.7);}
const COP=[[0,1.0,-2.2],[1.95,2.75,1.95]]; // coronilla de la capucha, solo contacto
const headD=q=>Math.min(ell(q,...COP),ell(q,...SK),maskD(q));
function bodyD(w){const p=ti(BR,w);let d=cap(p,[-3.5,-5.85,-1.3],[3.5,-5.85,-1.3],1.05);
  d=smin(d,cap(p,[0,-4.2,-1.4],[-2.9,-5.5,-1.3],1.0),1);d=smin(d,cap(p,[0,-4.2,-1.4],[2.9,-5.5,-1.3],1.0),1);
  d=smin(d,ell(p,[0,-9,-1.2],[3.5,5,1.95]),.8);d=smin(d,cap(p,[-3.75,-5.95,-1.3],[-4.35,-12,-1],.95),.6);d=smin(d,cap(p,[3.75,-5.95,-1.3],[4.35,-12,-1],.95),.6);
  return smin(d,cap(p,[0,-1.8,-1.6],[0,-5,-1.4],1.12),.5);}
const D=w=>Math.min(headD(w2head(w)),bodyD(w));
module.exports={clamp,smooth,sil,h,M,E,bil,head2w,w2head,ap,ti,HR,BR,D,headD,bodyD,ell,SK,X0,Y0,NW,NH};
