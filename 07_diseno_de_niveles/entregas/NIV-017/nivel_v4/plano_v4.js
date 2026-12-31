// NIV-017 plano v4 [PROPUESTA]: pasillo + nave. Dibuja plano_v4.svg y mide rutas, vistas, cubiertas y camaras. node plano_v4.js
const fs=require('fs'), path=require('path');
// x0,z0,x1,z1 en metros; el pasillo (x 0 a 36) es el de demo_pasillo/pasillo_paso8.html, sin cambios
const PISO=[[0,0,36,3.2],[4,3.2,6.4,9.4],[29.1,3.2,31.5,9.4],[6.4,7,29.1,9.4],
 [36,.8,36.6,2.4],[36.6,.2,39,3.0],                                             // puerta con tarjeta y esclusa
 [39,-4.6,53,9.4],                                                              // nave 14 x 14, techo 6
 [31.5,7,35.4,9.4],[33,4.6,35.4,7],[35.4,4.6,39,7],                             // lateral con quiebre
 [53,6.8,56.4,9.2],[54,3.2,56.4,6.8]];                                          // codo de la salida
const NICHO=[[8,-1.2,12,0,'nicho'],[23,-1.2,27,0,'nicho'],[16,3.2,20,4.6,'APARECES'],[46.2,9.4,49.2,10.6,'nicho'],[37.8,-3.6,39,-1.0,'nicho'],[53,-1.6,54.2,1.2,'nicho']];
const BAJO=[[9.4,2.1,11,3.2],[21.2,0,22.8,1.1],[13,8.3,14.6,9.4],[22,7,23.6,8.1],
 [41.2,-1.0,42.4,.2],[46.2,-1.0,47.8,.1],[50.4,1.2,51.5,2.8],[41.4,7.5,43,8.6],[45.6,6.6,47.2,7.7],[45.4,-4.6,46.6,-3.6]];   // cubiertas de 1.1 m
const ALTO=[[8,7,11,7.6],[25,8.8,28,9.4],[4,7.6,4.5,9.1],[31,3.7,31.5,4.8],
 [45,1.0,45.9,4.0],[50.6,4.6,51.5,7.0],[41.0,3.2,42.8,4.0]];                      // bastidores: tapan la vista
const COL=[[43,0],[49,0],[43,5.6],[49,5.6]].map(([x,z])=>[x-.55,z-.55,x+.55,z+.55]);
const ENT=[41.4,-4.6,50.6,-2.2], ESC=[[39.9,-4.6,41.4,-2.2],[50.6,-4.6,52.1,-2.2]];   // segundo nivel de 1.2 m y sus dos escaleras
const CAM=[{n:'C1',p:[35.6,.3],a:168,b:12},{n:'C2',p:[31.2,9.1],a:188,b:10},{n:'C3',p:[52.7,-4.3],a:142,b:30},{n:'C4',p:[39.3,9.1],a:-38,b:26}], ALC=9, ABRE=14;   // a = rumbo, b = barrido a cada lado, grados
const APARECE=[18,3.9], PTA=[36.3,1.6], SALIDA=[55.2,3.5], PALANCA=[18,8.7], CENTRO=[46.8,2.2];
const S=.1,X0=-1,Z0=-6,W=600,H=180, d=(q,x,z)=>x>q[0]-1e-6&&x<q[2]+1e-6&&z>q[1]-1e-6&&z<q[3]+1e-6, R=(L,x,z)=>L.some(q=>d(q,x,z));
const libre=(x,z)=>(R(PISO,x,z)||R(NICHO,x,z))&&!R(BAJO,x,z)&&!R(ALTO,x,z)&&!R(COL,x,z), tapa=(x,z)=>!(R(PISO,x,z)||R(NICHO,x,z))||R(ALTO,x,z)||R(COL,x,z);
const ENT_LADO=(x,z,X,Z)=>{ const e=d(ENT,x,z),f=d(ENT,X,Z); return e!==f&&!R(ESC,x,z)&&!R(ESC,X,Z); };                       // al segundo nivel solo se sube por las escaleras (bajar si se puede; aqui no se cuenta)
const L=new Uint8Array(W*H); for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const x=X0+(i+.5)*S,z=Z0+(j+.5)*S; let ok=1; for(const [a,b] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25]]) if(!libre(x+a,z+b)) ok=0; L[j*W+i]=ok; }
const cel=p=>Math.floor((p[1]-Z0)/S)*W+Math.floor((p[0]-X0)/S), pos=k=>[X0+(k%W+.5)*S,Z0+(Math.floor(k/W)+.5)*S];
function dist(o,veto,muro){ const D=new Float32Array(W*H).fill(1e9), de=new Int32Array(W*H).fill(-1), B=[]; const mete=(k,v,p)=>{ if(v<D[k]-1e-4){ D[k]=v; de[k]=p; (B[Math.floor(v*10)]=B[Math.floor(v*10)]||[]).push(k); } }; mete(cel(o),0,-1); for(let b=0;b<B.length;b++) for(let q=0;B[b]&&q<B[b].length;q++){ const k=B[b][q]; if(Math.floor(D[k]*10)<b) continue; const [x,z]=pos(k); for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const n=k+j*W+i; if(!L[n]||veto&&veto(n)) continue; const [X,Z]=pos(n); if(muro&&muro(x,z,X,Z)||ENT_LADO(x,z,X,Z)) continue; mete(n,D[k]+S*Math.hypot(i,j),k); } } return {D,de}; }
const ve=(a,b)=>{ const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.05); for(let i=1;i<n;i++) if(tapa(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)) return false; return true; };
const reja=(x,z,X)=>(x-39)*(X-39)<=0&&z>4.6&&z<7, puerta=(x,z,X)=>(x-36.3)*(X-36.3)<=0&&z>.8&&z<2.4;
const linea=(r,k)=>{ const P=[]; for(;k>=0;k=r.de[k]) P.push(pos(k)); return P.reverse(); };
if(require.main===module){ const f=v=>v.toFixed(1), t=m=>`${f(m)} m (${f(m/8.6)} s corriendo, ${f(m/2.4)} s agachado)`;
 const A=dist(APARECE,null,reja), a2=dist(PTA), c=dist(CENTRO); console.log('nicho a puerta con tarjeta',t(A.D[cel(PTA)])); console.log('puerta a salida',t(a2.D[cel(SALIDA)])); console.log('centro de la nave a palanca: por el lateral',t(c.D[cel(PALANCA)]),'| sin lateral',t(dist(CENTRO,null,reja).D[cel(PALANCA)])); console.log('palanca a salida',t(dist(PALANCA).D[cel(SALIDA)]));
 { const q=dist(APARECE,null,(x,z,X,Z)=>reja(x,z,X)||puerta(x,z,X)).D; console.log('sin tarjeta se llega a la nave:',q[cel(CENTRO)]<1e8?'SI (mal)':'no'); }
 let tot=0,solo=0; for(let k=0;k<L.length;k++) if(L[k]){ tot++; if(A.D[k]>1e8) solo++; } console.log('cuadros sin acceso',solo,'de',tot);
 console.log('desde la puerta se ve la salida:',[[36.8,1.6],[38.9,.5],[38.9,2.7]].some(p=>[[54.5,3.4],[55.2,3.4],[55.9,3.4]].some(q=>ve(p,q)))?'SI (mal)':'no');
 const nave=[]; for(let x=39.3;x<53;x+=.3)for(let z=-4.3;z<9.4;z+=.3) if(libre(x,z)) nave.push([x,z]); const CB=[...BAJO.slice(4),...ALTO.slice(4),...COL], NI=NICHO.slice(3), dq=(q,p)=>Math.hypot(Math.max(q[0]-p[0],0,p[0]-q[2]),Math.max(q[1]-p[1],0,p[1]-q[3]));
 const m=nave.map(p=>Math.min(...CB.map(q=>dq(q,p)))).sort((a,b)=>a-b); console.log('nave: a la cubierta mas cercana, mitad',f(m[m.length>>1]),'peor',f(m[m.length-1]),'m');  console.log("peor lugar", nave.reduce((a,p)=>{ const v=Math.min(...CB.map(q=>dq(q,p))); return v>a[0]?[v,p]:a; },[0]).flat().map(f).join(" ")); const e=nave.map(p=>Math.min(...NI.map(q=>dq(q,p)))).sort((a,b)=>a-b); console.log('nave: al nicho mas cercano, mitad',f(e[e.length>>1]),'peor',f(e[e.length-1]),'m');
 let vis=0,n=0,rec=[]; const mu=nave.filter((_,i)=>i%9===0); for(const p of mu){ let q=0; for(const o of mu) if(ve(p,o)) q++; rec.push([q/mu.length,p]); } rec.sort((a,b)=>b[0]-a[0]); console.log('nave: de un punto se ve en promedio',f(rec.reduce((s,r)=>s+r[0],0)/rec.length*100),'%, el que mas ve',f(rec[0][0]*100),'% en',rec[0][1].map(f).join(','));
 const en=(q,p,gi,ab)=>{ const x=p[0]-q.p[0],z=p[1]-q.p[1],l=Math.hypot(x,z); if(l>ALC) return false; let g=Math.atan2(z,x)*57.2958-(q.a+gi); g=((g+540)%360)-180; return Math.abs(g)<=ab&&ve(q.p,p); };
 for(const q of CAM.slice(2)){ console.log(q.n,'cubre de la nave: en un instante',f([-1,-.5,0,.5,1].reduce((s,k)=>s+nave.filter(p=>en(q,p,k*q.b,ABRE)).length,0)/5/nave.length*100),'% | con todo el barrido',f(nave.filter(p=>en(q,p,0,ABRE+q.b)).length/nave.length*100),'%'); }
 const veto=new Uint8Array(W*H); for(let k=0;k<L.length;k++) if(L[k]){ const p=pos(k); if(p[0]>39&&CAM.slice(2).some(q=>en(q,p,0,ABRE+q.b))) veto[k]=1; } for(const [n,cs] of [['C3 y C4',CAM.slice(2)],['solo C3',[CAM[2]]],['solo C4',[CAM[3]]]]){ const v=k=>{ const p=pos(k); return p[0]>39&&cs.some(q=>en(q,p,0,ABRE+q.b)); }, M=new Int8Array(W*H).fill(-1); const r=dist(PTA,k=>M[k]<0?(M[k]=v(k)?1:0):M[k]).D[cel(SALIDA)]; console.log('camino puerta a salida que nunca pisa',n+':',r<1e8?t(r):'no hay'); }
}
module.exports={PISO,NICHO,BAJO,ALTO,COL,ENT,ESC,CAM,ALC,ABRE,PTA,SALIDA,PALANCA,APARECE,CENTRO,dist,linea,cel,ve,en:0,reja};
