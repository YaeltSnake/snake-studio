// Vistas ortograficas de la mascara. Uso: node vistas.js salida.png ancho alto muestras giro inclinacion
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),fs=require('fs'),path=require('path'),zlib=require('zlib'),E=require('./relieve.js');const {clamp,smooth}=E;const OSC=!!process.env.OSCURO; // OSCURO=1: tela casi negra y poca luz
const [,,OUT='gris.png',w_,h_,s_,g_='0',cy_='0',TL='tela']=isMainThread?process.argv:workerData.argv;const W=+w_||500,H=+h_||625,SPP=+s_||16,GIRO=+g_*Math.PI/180;
const V=[],Nn=[],T=[],MT=[];const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function build(){
  // mascara: frente recortado por el contorno canon + canto + cara trasera
  const st=2;for(const back of [0,1]){const b0=V.length,nx=(E.NW-1)/st+1,ny=(E.NH-1)/st+1;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=(E.X0+i*st-400)/100,y=(430-E.Y0-j*st)/100;V.push(E.head2w([x,y,E.bil(back?E.hb:E.h,x,y)]));Nn.push([0,0,1]);}
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=1;for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])m=Math.min(m,E.sil[(j+b)*st*E.NW+(i+a)*st]);if(m>.03)continue;const a=b0+j*nx+i;T.push(a,a+1,a+nx+1,a,a+nx+1,a+nx);MT.push(back?3:1,back?3:1);}}
  const LD=require('./relieve.js');if(LD.FORMA==='nocturna')for(const [p,n] of LD.pared(LD.M)){const o=V.length;p.forEach((q,i)=>{V.push(E.head2w(q));Nn.push(E.ap(E.HR,norm(n[i])));});T.push(o,o+1,o+2,o,o+2,o+3);MT.push(2,2);}
  for(const C of [...(LD.FORMA==='nocturna'?[]:[E.M]),E.E,E.E.map(([x,y])=>[800-x,y])])for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length],o=V.length;if(Math.hypot(a[0]-b[0],a[1]-b[1])<.01)continue;
    const nn=E.ap(E.HR,norm([(b[1]-a[1]),(b[0]-a[0]),0]));for(const c of [a,b]){const x=(c[0]-400)/100,y=(430-c[1])/100,z=[E.bil(E.h,x,y),E.bil(E.hb,x,y)];for(const k of [0,1]){V.push(E.head2w([x,y,z[k]]));Nn.push(nn);}}T.push(o,o+1,o+3,o,o+3,o+2);MT.push(2,2);}
}
let nT,tv,ord,bb,lk,NF;const sh=(C,n)=>new C(new SharedArrayBuffer(n*C.BYTES_PER_ELEMENT));
if(!isMainThread){({nT,tv,ord,bb,lk,NF}=workerData.g);var MTs=workerData.g.MTs;}else{build();nT=MT.length;var MTs=sh(Uint8Array,nT);MTs.set(MT);NF=sh(Float32Array,nT*9);for(let i=0;i<nT*3;i++)NF.set(Nn[T[i]],i*3);
tv=sh(Float32Array,nT*9);const cen=new Float32Array(nT*3);for(let i=0;i<nT;i++)for(let k=0;k<3;k++)for(let e=0;e<3;e++){const v=V[T[i*3+k]][e];tv[i*9+k*3+e]=v;cen[i*3+e]+=v/3;}
ord=sh(Uint32Array,nT).map((_,i)=>i);{const o=sh(Uint32Array,nT);o.set(ord);ord=o;}bb=sh(Float32Array,nT*12);lk=sh(Int32Array,nT*4);let nn=1;
(function rec(n,a,b){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],cl=[1e9,1e9,1e9],ch=[-1e9,-1e9,-1e9];for(let i=a;i<b;i++){const t=ord[i];for(let e=0;e<3;e++){for(let k=0;k<3;k++){const v=tv[t*9+k*3+e];if(v<lo[e])lo[e]=v;if(v>hi[e])hi[e]=v;}const c=cen[t*3+e];if(c<cl[e])cl[e]=c;if(c>ch[e])ch[e]=c;}}
  for(let e=0;e<3;e++){bb[n*6+e]=lo[e]-1e-5;bb[n*6+3+e]=hi[e]+1e-5;}if(b-a<=4){lk[n*2]=-a-1;lk[n*2+1]=b-a;return;}
  let ax=0;for(let e=1;e<3;e++)if(ch[e]-cl[e]>ch[ax]-cl[ax])ax=e;const mid=(cl[ax]+ch[ax])/2;let i=a,j=b-1;while(i<=j){if(cen[ord[i]*3+ax]<mid)i++;else{const t=ord[i];ord[i]=ord[j];ord[j]=t;j--;}}
  if(i===a||i===b){i=(a+b)>>1;}const l=nn;nn+=2;lk[n*2]=l;lk[n*2+1]=0;rec(l,a,i);rec(l+1,i,b);})(0,0,nT);}
const stk=new Int32Array(128),hit={t:0,i:-1,u:0,v:0};
function trace(o,d,tm,any){hit.i=-1;hit.t=tm;const ix=1/(d[0]||1e-12),iy=1/(d[1]||1e-12),iz=1/(d[2]||1e-12);let sp=0;stk[sp++]=0;
  while(sp){const n=stk[--sp],b=n*6;let a0=(bb[b]-o[0])*ix,a1=(bb[b+3]-o[0])*ix,lo=Math.min(a0,a1),hi=Math.max(a0,a1);a0=(bb[b+1]-o[1])*iy;a1=(bb[b+4]-o[1])*iy;lo=Math.max(lo,Math.min(a0,a1));hi=Math.min(hi,Math.max(a0,a1));a0=(bb[b+2]-o[2])*iz;a1=(bb[b+5]-o[2])*iz;lo=Math.max(lo,Math.min(a0,a1));hi=Math.min(hi,Math.max(a0,a1));
    if(hi<Math.max(lo,0)||lo>hit.t)continue;const l=lk[n*2];if(l>=0&&lk[n*2+1]===0){stk[sp++]=l;stk[sp++]=l+1;continue;}
    for(let k=-l-1,m=k+lk[n*2+1];k<m;k++){const i=ord[k],q=i*9,e1x=tv[q+3]-tv[q],e1y=tv[q+4]-tv[q+1],e1z=tv[q+5]-tv[q+2],e2x=tv[q+6]-tv[q],e2y=tv[q+7]-tv[q+1],e2z=tv[q+8]-tv[q+2];
      const px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<1e-12)continue;const inv=1/det,tx=o[0]-tv[q],ty=o[1]-tv[q+1],tz=o[2]-tv[q+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
      const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)*inv;if(v<0||u+v>1)continue;const t=(e2x*qx+e2y*qy+e2z*qz)*inv;if(t<1e-4||t>=hit.t)continue;
      const mt=MTs[i];if(mt===1||mt===3){const h=E.w2head([o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t]);if(E.bil(E.sil,h[0],h[1])>0)continue;}
      hit.t=t;hit.i=i;hit.u=u;hit.v=v;if(any)return true;}}return hit.i>=0;}
const rot=(v,a)=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];
const PIC=+cy_*Math.PI/180,Cc=[0,.18,-.55],fw=[-Math.sin(GIRO)*Math.cos(PIC),-Math.sin(PIC),-Math.cos(GIRO)*Math.cos(PIC)],rt=norm(cr(fw,Math.abs(PIC)>1.5?[0,0,PIC>0?-1:1]:[0,1,0])),up=cr(rt,fw),MA=3.2; // medio alto en unidades
const Lk=rot([-12,13,8],GIRO),Lr=rot([10,7,-13],GIRO);
const jit=(L,r)=>[L[0]+(Math.random()-.5)*r,L[1]+(Math.random()-.5)*r,L[2]+(Math.random()-.5)*r];
function shade(o,d,depth){if(!trace(o,d,1e9,false))return depth?.13*(1+1.5*Math.max(0,d[1])):-1;
  const i=hit.i,t=hit.t,u=hit.u,v=hit.v,mt=MTs[i],p=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];if(mt===4)return 0;
  let n;if(mt===1||mt===3){const h=E.w2head(p),e=.012,g=(a,b)=>E.bil(E.h,a,b);n=norm(E.ap(E.HR,[(g(h[0]-e,h[1])-g(h[0]+e,h[1]))/(2*e),(g(h[0],h[1]-e)-g(h[0],h[1]+e))/(2*e),1]));if(mt===3)n=n.map(x=>-x);}
  else{const q=i*9;n=norm([0,1,2].map(e=>NF[q+e]*(1-u-v)+NF[q+3+e]*u+NF[q+6+e]*v));}
  if(dot(n,d)>0)n=n.map(x=>-x);
  const al=mt===0?(OSC?.022:.2):mt===3?.3:.46;let s=0;const q=[0,1,2].map(e=>p[e]+n[e]*.006);
  for(const [L,r,I] of (OSC?[[Lk,3.2,2.6],[Lr,2.5,2.2]]:[[Lk,3.2,4.3],[Lr,2.5,3.2]])){const l=sub(jit(L,r),q),D=Math.hypot(...l),k=l.map(x=>x/D),c=dot(n,k);if(c<=0)continue;if(trace(q,k,D,true))continue;
    const hv=norm(sub(k,d)),sp=mt===0?(OSC?.02:.05)*Math.pow(Math.max(0,dot(n,hv)),12):.16*Math.pow(Math.max(0,dot(n,hv)),38);s+=I*(al*c/Math.PI*1.0+sp*c);}
  if(depth<1){const a=Math.random()*6.2832,z=Math.random()*2-1,r=Math.sqrt(1-z*z),b=norm([n[0]+r*Math.cos(a),n[1]+r*Math.sin(a),n[2]+z]);s+=al*Math.max(0,shade(q,b,depth+1));}
  return s;}
if(!isMainThread){const {k,n}=workerData,out=[];for(let y=k;y<H;y+=n){const row=new Float32Array(W);for(let x=0;x<W;x++){let s=0;for(let m=0;m<SPP;m++){const a=((x+Math.random())/W*2-1)*MA*W/H,b=(1-(y+Math.random())/H*2)*MA,c=shade([0,1,2].map(e=>Cc[e]+rt[e]*a+up[e]*b-fw[e]*30),fw,0);s+=Math.min(c<0?(OSC?.0006:.0022):c,1.5);}row[x]=s/SPP;}out.push([y,row]);}parentPort.postMessage(out);}
else{const n=4,img=[];let done=0;console.log('triangulos',nT);for(let k=0;k<n;k++)new Worker(__filename,{workerData:{k,n,g:{nT,tv,ord,bb,lk,NF,MTs},argv:process.argv}}).on('message',r=>{for(const [y,o] of r)img[y]=o;if(++done===n)save();});
  function save(){const raw=Buffer.alloc(H*(W*3+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=img[y][x]*1.5;v=v/(1+v*.35);v=Math.pow(clamp(v),1/2.2)*255;for(let e=0;e<3;e++)raw[y*(W*3+1)+1+x*3+e]=Math.min(255,v);}
    const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^(0xEDB88320&-(c&1));}return (~c)>>>0;},ck=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c]);};
    const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2;fs.writeFileSync(OUT,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',ih),ck('IDAT',zlib.deflateSync(raw)),ck('IEND',Buffer.alloc(0))]));console.log('listo',OUT);}}
