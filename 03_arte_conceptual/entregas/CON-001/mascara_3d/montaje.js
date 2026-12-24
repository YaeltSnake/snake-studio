// Owl completo: tela de la ronda 25 (RONDA=ronda22_afinada usa la anterior) con la mascara de relieve.js. Uso: FORMA=mezcla node montaje.js salida.png ancho alto muestras giro altura
const {Worker,isMainThread,workerData,parentPort}=require('worker_threads'),fs=require('fs'),path=require('path'),zlib=require('zlib'),E={...require('../capucha/'+(process.env.RONDA||'ronda25_arco')+'/escena.js')};{const R=require('./relieve.js');for(const k of ['sil','h','hb','M','E','tono'])E[k]=R[k];}const {clamp,smooth}=E;
// POSE="giro,cabeceo,inclinacion,torso,aliento" (grados; aliento -1 a 1). Mueve la cabeza sobre el cuello; la tela la sigue y la tunica solo acompaña al torso.
// giro 0 = pose de la simulacion, 18 = viendo a camara, negativo = hacia el lado. CABEZA=giro es la forma corta.
const [CAB,CPI,CRO,TOR,ALI]=(process.env.POSE||process.env.CABEZA||'0').split(',').concat(0,0,0,0,0).map(Number),RAD=Math.PI/180,MOV=!!(CAB||CPI||CRO||TOR||ALI),CUE=[0,-2.9,-1.5];
const giro3=(v,p,ay,ax,az)=>{let x=v[0]-p[0],y=v[1]-p[1],z=v[2]-p[2],c=Math.cos(ay),n=Math.sin(ay),t=c*x+n*z;z=-n*x+c*z;x=t;c=Math.cos(ax);n=Math.sin(ax);t=c*y-n*z;z=n*y+c*z;y=t;c=Math.cos(az);n=Math.sin(az);t=c*x-n*y;y=n*x+c*y;return [t+p[0],y+p[1],z+p[2]];};
const inv3=(v,p,ay,ax,az)=>giro3(giro3(giro3(v,p,0,0,-az),p,0,-ax,0),p,-ay,0,0);
const mueve=(v,w)=>{const q=w?giro3(v,CUE,CAB*RAD*w,CPI*RAD*w,CRO*RAD*w):v,sube=smooth((q[1]+9.5)/3.5),pecho=Math.exp(-(((q[1]+7.2)/1.5)**2))*smooth((q[2]+1.6)/1.2);const r=giro3(q,CUE,TOR*RAD,0,0);return [r[0],r[1]+.055*ALI*sube,r[2]+.07*ALI*pecho];};
if(MOV){const a0=E.head2w,b0=E.w2head,H=E.HR,O=[0,0,0];E.head2w=v=>{const r=giro3(giro3(a0(v),CUE,CAB*RAD,CPI*RAD,CRO*RAD),CUE,TOR*RAD,0,0);return [r[0],r[1]+.055*ALI,r[2]];};
  E.w2head=v=>b0(inv3(giro3([v[0],v[1]-.055*ALI,v[2]],CUE,-TOR*RAD,0,0),CUE,CAB*RAD,CPI*RAD,CRO*RAD));
  const col=[0,1,2].map(j=>giro3(giro3([H[0][j],H[1][j],H[2][j]],O,CAB*RAD,CPI*RAD,CRO*RAD),O,TOR*RAD,0,0));E.HR=[0,1,2].map(i=>col.map(c=>c[i]));}
const OSC=!!process.env.OSCURO; // OSCURO=1: tela casi negra y poca luz
let sem=1;const az=()=>{sem=sem+0x6D2B79F5|0;let t=Math.imul(sem^sem>>>15,1|sem);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}; // grano fijo por pixel: no parpadea entre cuadros
const [,,OUT='gris.png',w_,h_,s_,g_='0',cy_='-1.2',TL='tela']=isMainThread?process.argv:workerData.argv;const W=+w_||500,H=+h_||625,SPP=+s_||16,GIRO=+g_*Math.PI/180;
const V=[],Nn=[],T=[],MT=[];const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=v=>{const l=Math.hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function build(){
  const raw=fs.readFileSync(path.join(__dirname,'../capucha/'+(process.env.RONDA||'ronda25_arco')+'/'+(process.env.TELA||'t1')+'.bin')),P=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),parts=JSON.parse(fs.readFileSync(path.join(__dirname,'../capucha/'+(process.env.RONDA||'ronda25_arco')+'/'+(process.env.TELA||'t1')+'.json')));
  if(MOV)for(const q of parts)for(let k=q.base;k<q.base+q.nu*q.nv;k++){const y=P[k*3+1],r=mueve([P[k*3],y,P[k*3+2]],q.name==='tunica'?0:smooth((y+4.85)/1.2));P[k*3]=r[0];P[k*3+1]=r[1];P[k*3+2]=r[2];}
  for(const q of parts){const {nu,nv,wrap,base}=q;let g=Array.from({length:nu*nv},(_,i)=>[P[(base+i)*3],P[(base+i)*3+1],P[(base+i)*3+2]]);
    const iu=i=>wrap?(i+nu)%nu:clamp(i,0,nu-1),G=(i,j)=>g[clamp(j,0,nv-1)*nu+iu(i)];
    for(let k=0;k<2;k++)g=g.map((c,n)=>{const i=n%nu,j=n/nu|0;if(!wrap&&(i===0||i===nu-1)||q.name==='cuello'&&j===0)return c;if(j===0||j===nv-1){return [0,1,2].map(e=>c[e]*.5+(G(i-1,j)[e]+G(i+1,j)[e])*.25);}return [0,1,2].map(e=>c[e]*.4+(G(i-1,j)[e]+G(i+1,j)[e]+G(i,j-1)[e]+G(i,j+1)[e])*.15);});
    if(q.name==='capucha')for(let k=0;k<40;k++)g=g.map((c,n)=>{const i=n%nu,j=n/nu|0;if(j>5||i<2||i>nu-3)return c;const w=.5*(1-j/6);return [0,1,2].map(e=>c[e]*(1-w)+(G(i-1,j)[e]+G(i+1,j)[e])*w/2);}); // borde sin muescas
    if(q.name==='cuello')for(let k=0;k<90;k++)g=g.map((c,n)=>{const i=n%nu,j=n/nu|0,d=nv-1-j;if(d>14)return c;const w=.5*(1-d/15);return [0,1,2].map(e=>c[e]*(1-w)+(G(i-1,j)[e]+G(i+1,j)[e])*w/2);}); // orilla del cuello sin dientes
    const R=2,mu=wrap?nu*R:(nu-1)*R+1,mv=(nv-1)*R+1,cu=(a,b,c,d,t)=>[0,1,2].map(e=>b[e]+.5*t*(c[e]-a[e]+t*(2*a[e]-5*b[e]+4*c[e]-d[e]+t*(3*(b[e]-c[e])+d[e]-a[e]))));
    const f=[];for(let j=0;j<mv;j++)for(let i=0;i<mu;i++){const a=i/R|0,b=j/R|0,u=i/R-a,v=j/R-b;const r=[-1,0,1,2].map(k=>cu(G(a-1,b+k),G(a,b+k),G(a+1,b+k),G(a+2,b+k),u));f.push(cu(...r,v));}
    const ix=(i,j)=>clamp(j,0,mv-1)*mu+(wrap?(i+mu)%mu:clamp(i,0,mu-1)),n=f.map((_,k)=>{const i=k%mu,j=k/mu|0;return norm(cr(sub(f[ix(i+1,j)],f[ix(i-1,j)]),sub(f[ix(i,j+1)],f[ix(i,j-1)])));});
    // dos caras con grosor; dobladillo en el borde libre
    const hem=q.name==='capucha'?0:mv-1,th=(j,i)=>{const d=Math.abs(j-hem),m=q.name==='capucha'?Math.abs(Math.abs(i-(mu-1)/2)-24):99;return (m<9?.006*Math.exp(-(((m-3)/1.6)**2))-.012*Math.exp(-((m/1.2)**2)):0)+.022+(q.name!=='tunica'?(q.name==='capucha'?.045:.022)*(1-smooth((d-5)/2))-.012*Math.exp(-((d-6.5)**2)/2):0);};
    const b0=V.length;for(const sg of [1,-1])f.forEach((c,k)=>{const t=th(k/mu|0,k%mu);V.push([0,1,2].map(e=>c[e]+sg*t*n[k][e]));Nn.push(n[k].map(x=>x*sg));});
    let afu=0;if(q.name!=='tunica')f.forEach((c,k)=>{const o=E.head2w([0,.5,-2.2]);afu+=Math.sign(dot(n[k],sub(c,o)));}); // hacia que lado queda el exterior
    const F=mu*mv,ni=wrap?mu:mu-1;for(let s=0;s<2;s++)for(let j=0;j<mv-1;j++)for(let i=0;i<ni;i++){const a=b0+s*F+ix(i,j),b=b0+s*F+ix(i+1,j),c=b0+s*F+ix(i,j+1),d=b0+s*F+ix(i+1,j+1);T.push(a,b,d,a,d,c);const cs=q.name==='capucha'&&Math.abs(Math.abs(i+.5-(mu-1)/2)-24)<1.1?6:q.name==='capucha'&&(afu>0)===(s===1)||q.name==='cuello'&&j<mv*.3&&(afu>0)===(s===1)||q.name==='tunica'&&j<mv*.08?7:0;MT.push(cs,cs);}
    const edge=(ks)=>{for(let i=0;i+1<ks.length;i++){const a=f[ks[i]],b=f[ks[i+1]];const o=V.length;for(const k of [ks[i],ks[i+1]])for(let z=0;z<=6;z++){const j=k/mu|0,i2=k%mu,A=z/6*Math.PI,t=th(j,i2);
        const inner=j===0&&ks.v?f[ix(i2,1)]:j===mv-1&&ks.v?f[ix(i2,mv-2)]:f[ix(i2?i2-1:1,j)],ou=norm(sub(f[k],inner)),d=[0,1,2].map(e=>Math.cos(A)*n[k][e]+Math.sin(A)*ou[e]);V.push([0,1,2].map(e=>f[k][e]+t*d[e]));Nn.push(d);}
        for(let z=0;z<6;z++){T.push(o+z,o+z+1,o+7+z+1,o+z,o+8+z,o+7+z);MT.push(0,0);}}};
    for(const j of [0,mv-1]){const ks=Array.from({length:wrap?mu+1:mu},(_,i)=>ix(i,j));ks.v=1;edge(ks);}}
  // mascara: frente recortado por el contorno canon + canto + cara trasera
  const st=2;for(const back of [0,1]){const b0=V.length,nx=(E.NW-1)/st+1,ny=(E.NH-1)/st+1;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=(E.X0+i*st-400)/100,y=(430-E.Y0-j*st)/100;V.push(E.head2w([x,y,E.bil(back?E.hb:E.h,x,y)]));Nn.push([0,0,1]);}
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=1;for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])m=Math.min(m,E.sil[(j+b)*st*E.NW+(i+a)*st]);if(m>.03)continue;const a=b0+j*nx+i;T.push(a,a+1,a+nx+1,a,a+nx+1,a+nx);MT.push(back?3:1,back?3:1);}}
  const LD=require('./relieve.js');if(LD.FORMA==='nocturna')for(const [p,n] of LD.pared(LD.M)){const o=V.length;p.forEach((q,i)=>{V.push(E.head2w(q));Nn.push(E.ap(E.HR,norm(n[i])));});T.push(o,o+1,o+2,o,o+2,o+3);MT.push(2,2);}
  for(const C of [...(LD.FORMA==='nocturna'?[]:[E.M]),E.E,E.E.map(([x,y])=>[800-x,y])])for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length],o=V.length;if(Math.hypot(a[0]-b[0],a[1]-b[1])<.01)continue;
    const nn=E.ap(E.HR,norm([(b[1]-a[1]),(b[0]-a[0]),0]));for(const c of [a,b]){const x=(c[0]-400)/100,y=(430-c[1])/100,z=[E.bil(E.h,x,y),E.bil(E.hb,x,y)];for(const k of [0,1]){V.push(E.head2w([x,y,z[k]]));Nn.push(nn);}}T.push(o,o+1,o+3,o,o+3,o+2);MT.push(2,2);}
  // craneo y cuello: negro absoluto
  const [c,r]=E.SK,b0=V.length;for(let j=0;j<=40;j++)for(let i=0;i<=60;i++){const a=i/60*2*Math.PI,b=j/40*Math.PI;V.push(E.head2w([c[0]+r[0]*Math.sin(b)*Math.cos(a),c[1]+r[1]*Math.cos(b),c[2]+r[2]*Math.sin(b)*Math.sin(a)]));Nn.push([0,1,0]);}
  for(let j=0;j<40;j++)for(let i=0;i<60;i++){const a=b0+j*61+i;T.push(a,a+1,a+62,a,a+62,a+61);MT.push(4,4);}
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
const CY=+cy_,Cc=[0,CY-1.5,-1],cam=(()=>{const c=rot([0,CY-3.2,29],GIRO);return [c[0],c[1],c[2]-1];})(),fw=norm(sub(Cc,cam)),rt=norm(cr(fw,[0,1,0])),up=cr(rt,fw),FOV=5.75/30;
const Ll=rot([-11,8,-13],GIRO),Lk=rot([-12,13,8],GIRO),Lr=rot([10,7,-13],GIRO);
const jit=(L,r)=>[L[0]+(az()-.5)*r,L[1]+(az()-.5)*r,L[2]+(az()-.5)*r];
function shade(o,d,depth){if(!trace(o,d,1e9,false))return depth?[.012,.012,.013][0]*(1+1.5*Math.max(0,d[1])):-1;
  const i=hit.i,t=hit.t,u=hit.u,v=hit.v,cos=MTs[i]===6,forro=MTs[i]===7,mt=cos||forro?0:MTs[i],p=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];if(mt===4)return 0;
  let n;if(mt===1||mt===3){const h=E.w2head(p),e=.012,g=(a,b)=>E.bil(E.h,a,b);n=norm(E.ap(E.HR,[(g(h[0]-e,h[1])-g(h[0]+e,h[1]))/(2*e),(g(h[0],h[1]-e)-g(h[0],h[1]+e))/(2*e),1]));if(mt===3)n=n.map(x=>-x);}
  else{const q=i*9;n=norm([0,1,2].map(e=>NF[q+e]*(1-u-v)+NF[q+3+e]*u+NF[q+6+e]*v));}
  if(dot(n,d)>0)n=n.map(x=>-x);
  let al=mt===0?(OSC?.022:.2):mt===3?.05:.46;if(cos)al*=.3;if(forro)al*=.08; // forro negro
  if(mt===0&&!forro){const g=E.w2head(p);al*=1-.95*smooth((-2.3-g[1])/.3)*smooth((g[1]+4.7)/.3)*smooth((1.5-Math.abs(g[0]))/.4)*smooth((-.3-g[2])/.35)*smooth((g[2]+3.2)/.3);} // garganta en negro
  if(mt===1){const g=E.w2head(p);al=.52*E.bil(E.tono,g[0],g[1]);}let s=0;const q=[0,1,2].map(e=>p[e]+n[e]*.006);
  for(const [L,r,I] of (OSC?[[Lk,3.2,2.6],[Lr,2.5,mt===0?26:3],[Ll,2.5,mt===0?20:2]]:[[Lk,3.2,4.3],[Lr,2.5,3.2]])){const l=sub(jit(L,r),q),D=Math.hypot(...l),k=l.map(x=>x/D),c=dot(n,k);if(c<=0)continue;if(trace(q,k,D,true))continue;
    const hv=norm(sub(k,d)),sp=mt===0?(forro?0:OSC?.02:.05)*Math.min(1,al/(OSC?.022:.2))*Math.pow(Math.max(0,dot(n,hv)),12):.16*Math.pow(Math.max(0,dot(n,hv)),38);s+=I*(al*c/Math.PI*1.0+sp*c);}
  if(depth<1){const a=az()*6.2832,z=az()*2-1,r=Math.sqrt(1-z*z),b=norm([n[0]+r*Math.cos(a),n[1]+r*Math.sin(a),n[2]+z]);s+=al*Math.max(0,shade(q,b,depth+1));}
  return s;}
if(!isMainThread){const {k,n}=workerData,out=[];for(let y=k;y<H;y+=n){const row=new Float32Array(W);for(let x=0;x<W;x++){let s=0;sem=Math.imul(y*W+x+1,0x9E3779B1);for(let m=0;m<SPP;m++){const a=((x+az())/W*2-1)*FOV,b=(1-(y+az())/H*2)*FOV*H/W,d=norm([0,1,2].map(e=>fw[e]+rt[e]*a+up[e]*b));const c=shade(cam,d,0);s+=Math.min(c<0?(OSC?.0006:.0022):c,1.5);}row[x]=s/SPP;}out.push([y,row]);}parentPort.postMessage(out);}
else{const n=4,img=[];let done=0;console.log('triangulos',nT);for(let k=0;k<n;k++)new Worker(__filename,{workerData:{k,n,g:{nT,tv,ord,bb,lk,NF,MTs},argv:process.argv}}).on('message',r=>{for(const [y,o] of r)img[y]=o;if(++done===n)save();});
  function save(){const raw=Buffer.alloc(H*(W*3+1));for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=img[y][x]*1.5;v=v/(1+v*.35);v=Math.pow(clamp(v),1/2.2)*255;for(let e=0;e<3;e++)raw[y*(W*3+1)+1+x*3+e]=Math.min(255,v);}
    const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^(0xEDB88320&-(c&1));}return (~c)>>>0;},ck=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c]);};
    const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2;fs.writeFileSync(OUT,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',ih),ck('IDAT',zlib.deflateSync(raw)),ck('IEND',Buffer.alloc(0))]));console.log('listo',OUT);}}
