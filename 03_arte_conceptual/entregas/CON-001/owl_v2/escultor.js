// CON-001 [PROPUESTA] Owl v2 en voxeles: mascara canon (relieve.js) + capucha y cuello de la ronda 25 + capa nueva + piernas del cuarto 5.
// Uso: node escultor.js   -> fino.bin y medio.bin (mismo formato de 18 bytes por voxel que lee el cuarto 5). El modelo mira a -Z, Y arriba.
const fs=require('fs'),path=require('path');
const aqui=__dirname,base=path.join(aqui,'..');
const R=require(path.join(base,'mascara_3d/relieve.js')),E=require(path.join(base,'capucha/ronda25_arco/escena.js'));
const {clamp,smooth}=R;
const AJ={ S:.063, BASE_Y:1.486, HOMBROS:1.04, OREJA:1, CAPA_Y:1.20, BAJO:.34, COLA:.17 };
const raw=fs.readFileSync(path.join(base,'capucha/ronda25_arco/t1.bin')),P=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
const partes=JSON.parse(fs.readFileSync(path.join(base,'capucha/ronda25_arco/t1.json')));
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=v=>{const l=Math.hypot(...v)||1;return mul(v,1/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,k)=>add(mul(a,1-k),mul(b,k)),ruido=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
// de la escena (mira a +Z, 100 px de mascara = 1) al modelo (mira a -Z, metros antes de escala)
const BAJA=.65,aModelo=v=>[-v[0]*AJ.S,AJ.BASE_Y+(v[1]+3.29)*AJ.S,-v[2]*AJ.S-.135], dirModelo=n=>[-n[0],n[1],-n[2]];
const cabezaNeutra=v=>[v[0],v[1]-BAJA,v[2]];   // cabeza de frente, sin el giro de la simulacion

// ── la tela simulada, llevada a una pose neutra ──
function rejilla(nombre){
  const q=partes.find(p=>p.name===nombre),{nu,nv,wrap,base:b0}=q;
  let g=Array.from({length:nu*nv},(_,i)=>[P[(b0+i)*3],P[(b0+i)*3+1],P[(b0+i)*3+2]]);
  const k=g.map(p=>nombre==='tunica'?0:smooth((p[1]+4.85)/1.2));
  g=g.map((p,i)=>mix(E.ti(E.BR,p),cabezaNeutra(E.w2head(p)),k[i]));
  const G=(i,j)=>g[clamp(j,0,nv-1)*nu+(wrap?(i+nu)%nu:clamp(i,0,nu-1))];
  for(let it=0;it<(nombre==='cuello'?30:12);it++)g=g.map((c,n)=>{const i=n%nu,j=n/nu|0;if(j===0||j===nv-1||!wrap&&(i===0||i===nu-1))return c;return [0,1,2].map(e=>c[e]*.4+(G(i-1,j)[e]+G(i+1,j)[e]+G(i,j-1)[e]+G(i,j+1)[e])*.15);});
  if(nombre==='capucha'){const s=g.slice();g=s.map((c,n)=>{const i=n%nu,j=n/nu|0,o=s[j*nu+nu-1-i];return [(c[0]-o[0])/2,(c[1]+o[1])/2,(c[2]+o[2])/2];});} // simetrica
  if(nombre==='capucha')g=g.map(p=>{const s=Math.sign(p[0])||1,d=Math.hypot(p[0]-s*1.55,p[1]-2.35,(p[2]+1.1)*.7),w=Math.exp(-((d/.62)**1.4));return [p[0]+s*.55*w,p[1]+1.25*w,p[2]];}); // picos de orejas en la tela
  return {g,nu,nv,wrap};
}
// ── voxelizado ──
const nuevaRejilla=t=>({t,m:new Map()});
const clave=(t,p)=>p.map(v=>Math.round(v/t)).join(',');
function pon(G,p,n,color,mat,h1,h2,w,prio=0){const k=clave(G.t,p);let v=G.m.get(k);
  if(v&&v.prio>prio)return;if(!v||v.prio<prio){v={i:p.map(x=>Math.round(x/G.t)),n:[0,0,0],color,mat,h1,h2,w,prio};G.m.set(k,v);}v.n=add(v.n,n);}
function cuadro(G,a,b,c,d,f){const paso=G.t*.4,nu=Math.max(1,Math.ceil(Math.max(Math.hypot(...sub(b,a)),Math.hypot(...sub(c,d)))/paso)),nv=Math.max(1,Math.ceil(Math.max(Math.hypot(...sub(d,a)),Math.hypot(...sub(c,b)))/paso));
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv;f(mix(mix(a,b,u),mix(d,c,u),v),u,v);}}

function esculpir(k){ // k: 1 fino, 2 medio
  const C=nuevaRejilla(.008*k),F=nuevaRejilla(.00269*k);
  const tela=(p)=>{const c=30+Math.round((ruido(...p.map(v=>Math.round(v/.008)))-.5)*7);return [c,c,c+2];};
  const huesosCapa=y=>{const w=clamp((y-.6)/.5);return w>=.5?[1,0,Math.round(w*255)]:[0,1,Math.round((1-w)*255)];};
  const esclavina=th=>{const d=Math.abs(Math.atan2(Math.sin(th-Math.PI),Math.cos(th-Math.PI)));return 1.165-.14*Math.max(0,1-d/1.1)**1.3-.05*Math.max(0,1-Math.abs(th)/.7);};
  // capucha, cuello y hombros
  for(const nombre of ['capucha','cuello','tunica']){const {g,nu,nv,wrap}=rejilla(nombre);
    const centro=nombre==='tunica'?null:cabezaNeutra([0,.5,-2.2]);
    let signo=0;const N=g.map((c,n)=>{const i=n%nu,j=n/nu|0,G=(a,b)=>g[clamp(b,0,nv-1)*nu+(wrap?(a+nu)%nu:clamp(a,0,nu-1))];const m=norm(cr(sub(G(i+1,j),G(i-1,j)),sub(G(i,j+1),G(i,j-1))));signo+=Math.sign(dot(m,sub(c,centro||[0,c[1],-1.3])));return m;});
    const Nf=N.map(m=>signo<0?mul(m,-1):m);
    const ancho=p=>nombre==='tunica'?[p[0]*AJ.HOMBROS,p[1],p[2]]:p;
    for(let j=0;j<nv-1;j++)for(let i=0;i<(wrap?nu:nu-1);i++){const id=(a,b)=>b*nu+(a%nu),q=[id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)];
      const esq=q.map(x=>{let p=ancho(g[x]);if(nombre==='cuello'&&p[2]>-1.2)p=[p[0],p[1]-.45*smooth((p[2]+1.2)/1.2)*smooth((p[1]+5)/1.2),p[2]];return aModelo(p);});
      const nn=norm(dirModelo(Nf[q[0]]));
      cuadro(C,...esq,p=>{
        if(nombre==='tunica'){const e=esclavina(Math.atan2(p[0],-p[2]));if(p[1]<e)return;if(p[1]<e+.024){pon(C,p,nn,[19,19,21],0,1,0,255,1);return;}}
                const [h1,h2,w]=nombre==='capucha'?(p[1]>1.55?[2,1,230]:[2,1,150]):[1,0,255];
        pon(C,p,nn,tela(p),0,h1,h2,w);
        if(nombre==='capucha'){pon(C,sub(p,mul(nn,.009*k)),mul(nn,-1),[13,13,15],6,h1,h2,w,-1);if(j<3)pon(C,add(p,mul(nn,.008*k)),nn,tela(p),0,h1,h2,w);}
      });}
  }
  // capa: continua la tunica simulada desde los hombros
  const anillo=new Array(72).fill(0);
  for(const v of C.m.values()){const p=v.i.map(x=>x*C.t);if(Math.abs(p[1]-AJ.CAPA_Y)<.03&&v.mat===0){const th=Math.atan2(p[0],-p[2]),b=Math.floor((th/(2*Math.PI)+1)*72)%72;anillo[b]=Math.max(anillo[b],Math.hypot(p[0],p[2]));}}
  const liso=anillo.map((_,i)=>{let s=0,n=0;for(let d=-6;d<=6;d++){const v=anillo[(i+d+72)%72],w=7-Math.abs(d);if(v){s+=v*w;n+=w;}}return n?s/n:.24;});
  const r0=th=>{const x=((th/(2*Math.PI)+1)*72)%72,i=Math.floor(x),u=x-i;return liso[i]*(1-u)+liso[(i+1)%72]*u;};   // sin escalones: la normal sale limpia
  const bajo=th=>{const d=Math.abs(Math.atan2(Math.sin(th-Math.PI),Math.cos(th-Math.PI)));return AJ.BAJO-AJ.COLA*Math.max(0,1-d/.85)**1.4+.008*Math.sin(th*23);};
  const pliegue=a=>Math.sin(a*7+1.6*Math.sin(a*3));
  const radio=(th,y)=>{const y1=bajo(th),t=clamp((AJ.CAPA_Y-y)/(AJ.CAPA_Y-y1)),rx=.36,rz=.25,rh=1/Math.hypot(Math.sin(th)/rx,Math.cos(th)/rz),a=Math.abs(th);
    const pl=.13*pliegue(a);
    return (r0(th)*.99*(1-smooth(t*1.25))+rh*smooth(t*1.25))*(1+pl*smooth(t*1.6))*(.93+.07*smooth(t*3));};
  const NA=Math.round(560/k),NY=Math.round(150/k);
  for(let i=0;i<NA;i++)for(let j=0;j<NY;j++){const th=-Math.PI+2*Math.PI*i/NA,y1=bajo(th),y=AJ.CAPA_Y-(AJ.CAPA_Y-y1)*j/(NY-1),t=j/(NY-1);
    if(Math.abs(th)<.15*smooth((t-.42)*1.9))continue;                        // abertura al frente
    const r=radio(th,y),p=[r*Math.sin(th),y,-r*Math.cos(th)],dr=(radio(th+.02,y)-radio(th-.02,y))/.04;
    const nn=norm([r*Math.sin(th)-dr*Math.cos(th),.22*r,-(r*Math.cos(th)+dr*Math.sin(th))]);
    const costura=Math.abs(Math.abs(th)-Math.PI)<.022||t>.985,borde=t>.42&&Math.abs(th)<.035+.15*smooth((t-.42)*1.9);
    const hondo=1+.42*pliegue(Math.abs(th))*smooth(t*1.8);let col=tela(p).map(c=>Math.round(c*hondo));if(costura)col=col.map(c=>Math.round(c*.55));if(borde)col=col.map(c=>Math.round(c*1.25));
    pon(C,p,nn,col,0,...huesosCapa(y));
    pon(C,sub(p,mul(nn,.019*k)),mul(nn,-1),[13,13,15],6,...huesosCapa(y),-1);}
  // craneo: negro absoluto detras de la mascara
  {const [c,r]=E.SK;for(let j=0;j<=140;j++)for(let i=0;i<=200;i++){const a=i/200*Math.PI,b=j/140*Math.PI,v=[c[0]+r[0]*.92*Math.sin(b)*Math.cos(a),c[1]+r[1]*.93*Math.cos(b),c[2]+r[2]*.9*Math.sin(b)*Math.sin(a)];
    pon(C,aModelo(cabezaNeutra(v)),dirModelo([0,0,1]),[6,6,6],8,2,2,255,2);}}
  // mascara canon; las puntas de las orejas se adelantan (solo profundidad) para que asomen sobre la capucha
  const oreja=(x,y)=>AJ.OREJA*smooth((y-2.15)/.75)*smooth((Math.abs(x)-1.05)/.6);
  const mz=(x,y,z)=>z+.55*oreja(x,y);
  const pm=(x,y,z)=>aModelo(cabezaNeutra([x,y,mz(x,y,z)]));
  const colorM=(x,y)=>{const v=Math.round(clamp(R.bil(R.tono,x,y))*168);return [v,v,Math.max(0,v-3)];};
  const e=.012,nor=(x,y)=>dirModelo(norm([(R.bil(R.h,x-e,y)-R.bil(R.h,x+e,y))/(2*e),(R.bil(R.h,x,y-e)-R.bil(R.h,x,y+e))/(2*e),1]));
  const paso=F.t/AJ.S*.35;
  for(let x=-2.2;x<=2.2;x+=paso)for(let y=-2.9;y<=3.3;y+=paso){if(R.bil(R.sil,x,y)>0)continue;pon(F,pm(x,y,R.bil(R.h,x,y)),nor(x,y),colorM(x,y),5,2,2,255,1);
    if(oreja(x,y)>.05)pon(F,pm(x,y,R.bil(R.h,x,y)-.09),mul(nor(x,y),-1),colorM(x,y).map(c=>c>>1),5,2,2,255,0);}
  for(const C2 of [R.E,R.E.map(([x,y])=>[800-x,y]),R.M])for(let i=0;i<C2.length;i++){const a=C2[i],b=C2[(i+1)%C2.length],n=dirModelo(norm([b[1]-a[1],b[0]-a[0],0]));
    for(let u=0;u<=1;u+=.2){const x=(a[0]+(b[0]-a[0])*u-400)/100,y=(430-a[1]-(b[1]-a[1])*u)/100,z0=R.bil(R.h,x,y),z1=R.bil(R.hb,x,y);for(let z=z1;z<z0;z+=paso)pon(F,pm(x,y,z),n,colorM(x,y).map(c=>c*.7|0),5,2,2,255,0);}}
  if(R.FORMA==='nocturna')for(const [p,n] of R.pared(R.M))cuadro(F,...p.map(v=>pm(...v)),(q)=>pon(F,q,dirModelo(norm(n[0])),[78,78,76],5,2,2,255,-1));
  return [C,F];
}
function empaquetar(k,[C,F]){
  const piernas=fs.readFileSync(path.join(aqui,'piernas_'+(k===1?'fino':'medio')+'.bin'));
  const todo=new Set([...C.m.values()].map(v=>v.i.join()));
  const D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const registros=G=>{const out=[];for(const v of G.m.values()){
    let caras=0;D.forEach((d,c)=>{if(!G.m.has((v.i[0]+d[0])+','+(v.i[1]+d[1])+','+(v.i[2]+d[2])))caras|=1<<c;});if(!caras)continue;
    const n=norm(v.n),p=v.i.map(x=>x*G.t);
    // sombra propia: rayos cortos desde la superficie contra la rejilla gruesa
    let tapa=0;const T=C.t;for(let r=0;r<14;r++){const z=1-2*(r+.5)/14,s=Math.sqrt(1-z*z),a=r*2.39996;let d=[s*Math.cos(a),z,s*Math.sin(a)];if(dot(d,n)<0)d=mul(d,-1);d=norm(add(d,mul(n,.9)));
      for(let h=3;h<=10;h+=1){const q=add(p,mul(d,h*T));if(todo.has(q.map(x=>Math.round(x/T)).join())){tapa+=1-h/12;break;}}}
    const ao=v.mat===5?clamp(1-tapa/22,.72,1):clamp(1-tapa/12,.3,1);
    const b=Buffer.alloc(18);b.writeUInt16LE(Math.round((p[0]+1)*20000),0);b.writeUInt16LE(Math.round((p[1]+.1)*20000),2);b.writeUInt16LE(Math.round((p[2]+1)*20000),4);
    n.forEach((x,i)=>b.writeInt8(Math.round(x*127),6+i));v.color.forEach((c,i)=>b[9+i]=clamp(c,0,255));b[12]=Math.round(ao*255);b[13]=v.mat;b[14]=v.h1;b[15]=v.h2;b[16]=v.w;b[17]=caras;out.push(b);}
    return out;};
  const gruesos=registros(C),finos=registros(F),np=piernas.length/18,h=Buffer.alloc(24);
  [[C.t,gruesos.length+np],[C.t/2,0],[F.t,finos.length]].forEach(([t,c],i)=>{h.writeFloatLE(t,i*8);h.writeUInt32LE(c,i*8+4);});
  const nombre=k===1?'fino':'medio';fs.writeFileSync(path.join(aqui,nombre+'.bin'),Buffer.concat([h,...gruesos,piernas,...finos]));
  console.log(nombre,'gruesos',gruesos.length,'+ piernas',np,'+ finos',finos.length);
}
for(const k of [1,2])empaquetar(k,esculpir(k));
