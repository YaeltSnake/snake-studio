'use strict';
// NIV-017 paso 8 [PROPUESTA]. EL CUERPO del guardia: esqueleto, articulaciones con limites, brazos y piernas que alcanzan un punto,
// pies que pisan sin patinar y mezcla entre movimientos. No dibuja ni decide nada: eso es de guardia8_pinta.js y guardia8.js.
// Espacio del guardia: x a su izquierda, y arriba, z al frente, en metros de modelo (1.845 m); quien lo usa aplica estatura y giro.
// Tambien corre en Node, para medirlo sin navegador (pruebas_guardia8.js) y para convertir capturas (convertir_movimientos.js).
(raiz=>{
const D=raiz.GUARDIA8; if(!D){ console.error('falta guardia8_datos.js'); return; }
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mez=(a,b,t)=>a+(b-a)*t, sua=t=>{ t=lim(t); return t*t*(3-2*t); }, GR=Math.PI/180, ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ── vectores y giros ──
const V={ s:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k], r:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], k:(a,k)=>[a[0]*k,a[1]*k,a[2]*k], p:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], l:a=>Math.hypot(a[0],a[1],a[2]), n:a=>{ const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; }, m:(a,b,t)=>[mez(a[0],b[0],t),mez(a[1],b[1],t),mez(a[2],b[2],t)] };
const Q={ uno:()=>[0,0,0,1], mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]], inv:q=>[-q[0],-q[1],-q[2],q[3]],
  rot:(q,v)=>{ const x=q[0],y=q[1],z=q[2],w=q[3],a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]); return [v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]; },
  eje:(e,a)=>{ const s=Math.sin(a/2); return [e[0]*s,e[1]*s,e[2]*s,Math.cos(a/2)]; }, nor:q=>{ const l=Math.hypot(q[0],q[1],q[2],q[3])||1; return [q[0]/l,q[1]/l,q[2]/l,q[3]/l]; },
  mez:(a,b,t)=>{ let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3], s=1; if(d<0){ d=-d; s=-1; } let u=1-t,v=t; if(d<.9995){ const o=Math.acos(d),n=Math.sin(o); u=Math.sin((1-t)*o)/n; v=Math.sin(t*o)/n; } return Q.nor([a[0]*u+b[0]*v*s,a[1]*u+b[1]*v*s,a[2]*u+b[2]*v*s,a[3]*u+b[3]*v*s]); },
  // giro que lleva los ejes (a,n) a los ejes (a1,n1): a manda y n solo dice hacia donde rueda
  marco:(a,n)=>{ const x=V.n(a), y=V.n(V.s(n,x,-V.p(n,x))), z=V.x(x,y); return Q.mat(x,y,z); },
  mat:(x,y,z)=>{ const t=x[0]+y[1]+z[2]; let q; if(t>0){ const s=Math.sqrt(t+1)*2; q=[(y[2]-z[1])/s,(z[0]-x[2])/s,(x[1]-y[0])/s,s/4]; } else if(x[0]>y[1]&&x[0]>z[2]){ const s=Math.sqrt(1+x[0]-y[1]-z[2])*2; q=[s/4,(y[0]+x[1])/s,(z[0]+x[2])/s,(y[2]-z[1])/s]; } else if(y[1]>z[2]){ const s=Math.sqrt(1+y[1]-x[0]-z[2])*2; q=[(y[0]+x[1])/s,s/4,(z[1]+y[2])/s,(z[0]-x[2])/s]; } else { const s=Math.sqrt(1+z[2]-x[0]-y[1])*2; q=[(z[0]+x[2])/s,(z[1]+y[2])/s,s/4,(x[1]-y[0])/s]; } return Q.nor(q); },
  lleva:(a,n,a1,n1)=>Q.mul(Q.marco(a1,n1),Q.inv(Q.marco(a,n))),
  de:(a,b)=>{ const u=V.n(a),v=V.n(b),d=V.p(u,v); if(d<-.9999){ const o=Math.abs(u[0])<.8?[1,0,0]:[0,1,0]; return Q.eje(V.n(V.x(u,o)),Math.PI); } const c=V.x(u,v); return Q.nor([c[0],c[1],c[2],1+d]); },
  angulo:q=>2*Math.acos(Math.min(1,Math.abs(q[3]))),
  giroEn:(q,e)=>{ const p=q[0]*e[0]+q[1]*e[1]+q[2]*e[2]; return Q.nor([e[0]*p,e[1]*p,e[2]*p,q[3]||1e-9]); },                       // la parte del giro que es torsion sobre el eje e
  yxz:(y,x,z)=>Q.mul(Q.mul(Q.eje([0,1,0],y),Q.eje([1,0,0],x)),Q.eje([0,0,1],z)) };

// ── esqueleto ──
const NB=D.nombres.length, I=Object.fromEntries(D.nombres.map((n,i)=>[n,i])), PA=D.padres, RE=D.reposo, LO=RE.map((p,i)=>PA[i]<0?p.slice():V.r(p,RE[PA[i]])), MU=D.mueve, IMU=new Int8Array(NB).fill(-1); MU.forEach((b,i)=>IMU[b]=i);
const bin=(s,T)=>{ const b=atob(s),u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return new T(u.buffer); };
const lado=s=>s>0?'L':'R';
// brazos y piernas: huesos largos en reposo, bisagra y que tanto dobla
const MIEM={}; for(const s of [1,-1]){ const L=lado(s);
  const a=V.r(RE[I['antebrazo'+L]],RE[I['brazo'+L]]), b=V.r(RE[I['mano'+L]],RE[I['antebrazo'+L]]); MIEM['brazo'+L]={s,a,b,n:V.n(V.x(a,b)),la:V.l(a),lb:V.l(b),h:[I['brazo'+L],I['antebrazo'+L],I['mano'+L]],min:8*GR,max:142*GR};
  const c=V.r(RE[I['pantorrilla'+L]],RE[I['muslo'+L]]), d=V.r(RE[I['pie'+L]],RE[I['pantorrilla'+L]]); MIEM['pierna'+L]={s,a:c,b:d,n:V.n(V.s([1,0,0],V.n(c),-V.n(c)[0])),la:V.l(c),lb:V.l(d),h:[I['muslo'+L],I['pantorrilla'+L],I['pie'+L]],min:2*GR,max:145*GR}; }
const LEJES={ palma:{L:null,R:null} };
{ // ejes de cada mano en reposo: hacia los dedos y hacia la palma (sale de los nudillos)
  for(const L of ['L','R']){ const w=RE[I['mano'+L]], f=V.n(V.r(RE[I['dedo1a'+L]],w)), la=V.r(RE[I['dedo0a'+L]],RE[I['dedo3a'+L]]), u=V.n(V.s(la,f,-V.p(la,f))); let p=V.x(f,u); const cierra=V.r(RE[I['dedo1c'+L]],RE[I['dedo1b'+L]]); if(V.p(p,cierra)<0) p=V.k(p,-1); LEJES.palma[L]={f,u,p}; } }

// una postura: giro local de cada hueso, corrimiento de pelvis, cuello y hombros, y enganche del arma en la mano derecha
const nueva=()=>{ const q=new Float32Array(NB*4); for(let i=0;i<NB;i++) q[i*4+3]=1; return {q,d:new Float32Array(MU.length*3),s:Float32Array.from(D.enganche)}; };
const copia=(a,b=nueva())=>{ b.q.set(a.q); b.d.set(a.d); b.s.set(a.s); return b; };
const gq=(a,i)=>[a.q[i*4],a.q[i*4+1],a.q[i*4+2],a.q[i*4+3]], pq=(a,i,v)=>{ a.q[i*4]=v[0]; a.q[i*4+1]=v[1]; a.q[i*4+2]=v[2]; a.q[i*4+3]=v[3]; };
function lerpQ(o,oi,a,ai,b,bi,t){ let s=a[ai]*b[bi]+a[ai+1]*b[bi+1]+a[ai+2]*b[bi+2]+a[ai+3]*b[bi+3]<0?-t:t; const u=1-t; let x=a[ai]*u+b[bi]*s,y=a[ai+1]*u+b[bi+1]*s,z=a[ai+2]*u+b[bi+2]*s,w=a[ai+3]*u+b[bi+3]*s; const l=1/(Math.sqrt(x*x+y*y+z*z+w*w)||1); o[oi]=x*l; o[oi+1]=y*l; o[oi+2]=z*l; o[oi+3]=w*l; }
// mezcla b sobre a; mas = lista de huesos (sin ella, todo)
function mezcla(o,a,b,t,mas){ if(mas){ if(o!==a) copia(a,o); for(const i of mas) lerpQ(o.q,i*4,a.q,i*4,b.q,i*4,t); for(let k=0;k<MU.length;k++) if(mas.includes(MU[k])) for(let e=0;e<3;e++) o.d[k*3+e]=mez(a.d[k*3+e],b.d[k*3+e],t); if(mas.includes(I.manoR)){ for(let e=0;e<3;e++) o.s[e]=mez(a.s[e],b.s[e],t); lerpQ(o.s,3,a.s,3,b.s,3,t); } return o; }
  for(let i=0;i<NB;i++) lerpQ(o.q,i*4,a.q,i*4,b.q,i*4,t); for(let e=0;e<o.d.length;e++) o.d[e]=mez(a.d[e],b.d[e],t); for(let e=0;e<3;e++) o.s[e]=mez(a.s[e],b.s[e],t); lerpQ(o.s,3,a.s,3,b.s,3,t); return o; }
const hijos=r=>{ const L=[]; for(let i=0;i<NB;i++){ let j=i; while(j>=0&&j!==r) j=PA[j]; if(j===r) L.push(i); } return L; };
const ZONA={ brazoL:[...hijos(I.brazoL)], brazoR:[...hijos(I.brazoR)], dedosL:hijos(I.manoL).filter(i=>i!==I.manoL), dedosR:hijos(I.manoR).filter(i=>i!==I.manoR), piernas:[...hijos(I.musloL),...hijos(I.musloR)], torso:[I.columna,I.pecho], cabeza:[I.cuello,I.cabeza] }; ZONA.brazos=[...ZONA.brazoL,...ZONA.brazoR];

// ── posturas que ya traia el soldado en su visor ──
const NC=D.cuerpo.length, LARGO=NC*4+MU.length*3+7, POS={}; for(const k in D.posturas) POS[k]={k:D.posturas[k].k,d:bin(D.posturas[k].d,Float32Array)};
const cuadroV=(P,i,o)=>{ const b=i*LARGO; for(let j=0;j<NC;j++) for(let e=0;e<4;e++) o.q[D.cuerpo[j]*4+e]=P.d[b+j*4+e]; for(let e=0;e<MU.length*3;e++) o.d[e]=P.d[b+NC*4+e]; for(let e=0;e<7;e++) o.s[e]=P.d[b+NC*4+MU.length*3+e]; return o; };
const tA=nueva(), tB=nueva();
function visor(n,u,o=nueva()){ const P=POS[n]; for(let i=0;i<NB;i++) if(D.nombres[i].startsWith('dedo')){ o.q[i*4]=o.q[i*4+1]=o.q[i*4+2]=0; o.q[i*4+3]=1; } if(P.k===1) return cuadroV(P,0,o); const f=((u%1)+1)%1*P.k,a=Math.floor(f)%P.k; copia(o,tA); copia(o,tB); return mezcla(o,cuadroV(P,a,tA),cuadroV(P,(a+1)%P.k,tB),f-Math.floor(f)); }
const dedos=(o,L,pose,t=1)=>{ const P=D.dedos[pose]; for(const n in P) if(n.endsWith(L)){ const i=I[n]; pq(o,i,Q.mez(gq(o,i),P[n],t)); } return o; };

// ── capturas convertidas (guardia8_movs.js) ──
const DEDOS=D.nombres.map((n,i)=>n.startsWith('dedo')?i:-1).filter(i=>i>=0); const MOV={}, carga=M=>{ for(const k in M.clips){ const c=M.clips[k]; MOV[k]={...c,q:bin(c.q,Int16Array),p:bin(c.p,Float32Array),huesos:M.huesos.map(n=>I[n])}; } };
if(raiz.GUARDIA8_MOVS) carga(raiz.GUARDIA8_MOVS);
// da la postura del segundo t; la pelvis va en metros de modelo respecto a donde empezo
function clip(n,t,o=nueva()){ const c=MOV[n], f=lim(t*c.fps,0,c.n-1), a=Math.min(c.n-1,Math.floor(f)), b=c.ciclo?(a+1)%c.n:Math.min(c.n-1,a+1), k=f-a, H=c.huesos, w=H.length*4; for(let j=0;j<H.length;j++) lerpQ(o.q,H[j]*4,c.q,a*w+j*4,c.q,b*w+j*4,k); for(let e=0;e<3;e++) o.d[e]=mez(c.p[a*3+e],c.p[b*3+e],k); for(let e=3;e<o.d.length;e++) o.d[e]=0; o.s.set(D.enganche); for(const i of DEDOS){ o.q[i*4]=o.q[i*4+1]=o.q[i*4+2]=0; o.q[i*4+3]=1; } return o; }

// ── un cuerpo vivo ──
class Cuerpo{
  constructor(){ this.pose=nueva(); this.G=Array.from({length:NB},()=>[0,0,0,1]); this.P=Array.from({length:NB},()=>[0,0,0]); this.M=new Float32Array((NB+1)*16); this.of=null; this.suelta=null; this.oculta=new Set(); this.pies=null; }
  // cadena de huesos: de giros locales a posiciones
  arma(p=this.pose,desde=0){ const G=this.G,P=this.P; for(let i=desde;i<NB;i++){ const a=PA[i],m=IMU[i]; let l=LO[i]; if(m>=0) l=[l[0]+p.d[m*3],l[1]+p.d[m*3+1],l[2]+p.d[m*3+2]]; const q=gq(p,i); if(a<0){ G[i]=q; P[i]=l.slice?l.slice():l; } else { G[i]=Q.mul(G[a],q); P[i]=V.s(P[a],Q.rot(G[a],l)); } } return this; }
  punto(b,r){ return V.s(this.P[b],Q.rot(this.G[b],V.r(r,RE[b]))); }                                      // un punto del cuerpo en reposo, donde esta ahora
  // cambia de movimiento sin salto: guarda la diferencia con lo que habia y la va soltando
  empalma(viene,dur){ const q=new Float32Array(NB*4), d=new Float32Array(this.pose.d.length), s=new Float32Array(3), u=this.ult||this.pose; for(let i=0;i<NB;i++){ const o=Q.mul(gq(u,i),Q.inv(gq(viene,i))); if(o[3]<0) for(let e=0;e<4;e++) o[e]*=-1; q.set(o,i*4); } for(let e=0;e<d.length;e++) d[e]=u.d[e]-viene.d[e]; for(let e=0;e<3;e++) s[e]=u.s[e]-viene.s[e]; this.of={q,d,s,sq:Q.mul(u.s.slice(3),Q.inv(viene.s.slice(3))),t:0,dur}; }
  suelta_of(p,dt){ const o=this.of; if(!o) return p; o.t+=dt; const k=1-sua(o.t/o.dur); if(k<=0){ this.of=null; return p; } for(let i=0;i<NB;i++){ const v=[o.q[i*4],o.q[i*4+1],o.q[i*4+2],o.q[i*4+3]]; if(v[3]>.99999999) continue; pq(p,i,Q.mul(Q.mez([0,0,0,1],v,k),gq(p,i))); } for(let e=0;e<p.d.length;e++) p.d[e]+=o.d[e]*k; for(let e=0;e<3;e++) p.s[e]+=o.s[e]*k; p.s.set(Q.mul(Q.mez([0,0,0,1],o.sq,k),p.s.slice(3)),3); return p; }
  // gira un hueso en ejes del guardia (no del hueso) y recalcula lo que cuelga de el
  gira(i,q){ const p=this.pose,a=PA[i],g=Q.mul(q,this.G[i]); pq(p,i,a<0?g:Q.mul(Q.inv(this.G[a]),g)); this.arma(p,i); return this; }
  // hombro-codo-muneca o cadera-rodilla-tobillo hasta un punto. polo: hacia donde sale el codo o la rodilla. manoG: giro final de la mano o el pie
  alcanza(nom,meta,polo,manoG,torsion=.55,k=1){ const m=MIEM[nom],p=this.pose,[a,b,c]=m.h,S=this.P[a]; let d=V.r(meta,S),L=V.l(d)||1e-6; const corto=Math.sqrt(m.la*m.la+m.lb*m.lb+2*m.la*m.lb*Math.cos(m.max)), largo=Math.sqrt(m.la*m.la+m.lb*m.lb+2*m.la*m.lb*Math.cos(m.min)); const dir=V.k(d,1/L); this.falta=Math.max(0,L-largo); L=lim(L,corto,largo);
    const x=(m.la*m.la+L*L-m.lb*m.lb)/(2*L), h=Math.sqrt(Math.max(0,m.la*m.la-x*x)); let o=V.s(polo,dir,-V.p(polo,dir)); if(V.l(o)<1e-4) o=V.x(dir,[1,0,0]); o=V.n(o); const u=V.s(V.k(dir,x),o,h), l=V.s(V.k(dir,L),u,-1), n=V.n(V.x(o,dir));
    const q0=[gq(p,a),gq(p,b),gq(p,c)], ga=Q.lleva(m.a,m.n,u,n); let gb=Q.lleva(m.b,m.n,l,n), gc=manoG||Q.mul(gb,q0[2]);
    if(manoG&&torsion){ const e=V.n(m.b), r=Q.mul(Q.inv(gb),gc), t=Q.giroEn(r,e); gb=Q.mul(gb,Q.mez([0,0,0,1],t,torsion)); }
    const pa=PA[a], n0=[Q.mul(Q.inv(this.G[pa]),ga),Q.mul(Q.inv(ga),gb),Q.mul(Q.inv(gb),gc)]; [a,b,c].forEach((i,j)=>pq(p,i,k>=1?n0[j]:Q.mez(q0[j],n0[j],k))); this.arma(p,a); return this; }
  // giro que debe tener una mano para apuntar los dedos hacia f y la palma hacia p
  giroMano(L,f,p){ const e=LEJES.palma[L]; return Q.lleva(e.f,e.p,f,p); }
  claviculas(){ for(const L of ['L','R']){ const c=I['clavicula'+L],b=I['brazo'+L]; const r=V.r(RE[b],RE[c]), g=this.G[I.pecho], l=Q.rot(Q.inv(g),V.r(this.P[b],this.P[c])); pq(this.pose,c,Q.de(r,l)); this.G[c]=Q.mul(g,gq(this.pose,c)); } }
  // reparte la mirada entre pecho, cuello y cabeza. y, x en radianes respecto al frente del guardia
  mira(y,x,k=1,pecho=.18){ if(k<=.001) return this; y=lim(y,-1.45,1.45)*k; x=lim(x,-.75,.70)*k; const eY=[0,1,0], eje=[Math.cos(y),0,-Math.sin(y)]; this.gira(I.pecho,Q.eje(eY,y*pecho)); const r=1-pecho; this.gira(I.cuello,Q.mul(Q.eje(eje,x*.4),Q.eje(eY,y*r*.42))); this.gira(I.cabeza,Q.mul(Q.eje(eje,x*.6),Q.eje(eY,y*r*.58))); return this; }
  // matrices para dibujar: 4x4 por columnas, mas la del arma al final
  matrices(){ const M=this.M,G=this.G,P=this.P; const pon=(i,q,t)=>{ const x=q[0],y=q[1],z=q[2],w=q[3],o=i*16; M[o]=1-2*(y*y+z*z); M[o+1]=2*(x*y+w*z); M[o+2]=2*(x*z-w*y); M[o+3]=0; M[o+4]=2*(x*y-w*z); M[o+5]=1-2*(x*x+z*z); M[o+6]=2*(y*z+w*x); M[o+7]=0; M[o+8]=2*(x*z+w*y); M[o+9]=2*(y*z-w*x); M[o+10]=1-2*(x*x+y*y); M[o+11]=0; M[o+12]=t[0]; M[o+13]=t[1]; M[o+14]=t[2]; M[o+15]=1; };
    for(let i=0;i<NB;i++){ const r=Q.rot(G[i],RE[i]); if(this.oculta.has(i)){ const o=i*16; M.fill(0,o,o+16); const c=this.cerca[i]??PA[i]; const w=V.s(P[c],Q.rot(G[c],V.r(RE[i],RE[c]))); M[o+12]=w[0]; M[o+13]=w[1]; M[o+14]=w[2]; M[o+15]=1; } else pon(i,G[i],V.r(P[i],r)); }
    const A=this.enganche(), r0=Q.inv(D.enganche.slice(3)), w0=V.s(RE[I.manoR],D.enganche.slice(0,3)), q=Q.mul(A.q,r0); pon(NB,q,V.r(A.p,Q.rot(q,w0))); return M; }
  // donde esta el arma: en la mano o, si la solto, por su cuenta
  enganche(){ if(this.suelta) return this.suelta; const s=this.pose.s,h=I.manoR; return {p:V.s(this.P[h],Q.rot(this.G[h],[s[0],s[1],s[2]])),q:Q.mul(this.G[h],[s[3],s[4],s[5],s[6]])}; }
  boca(){ const A=this.enganche(); return {p:V.s(A.p,Q.rot(A.q,[0,.075,.42])),d:Q.rot(A.q,[0,0,1])}; }
}
Cuerpo.prototype.cerca={};
// ── hombro derecho: con el arma al frente, el codo caia sobre el pecho y metia el hombro. El arma y las dos manos se quedan donde estaban;
// el codo baja y sale, y el hombro acompana. polo: hacia donde sale el codo · hom: cuanto se mueve el hombro [afuera, arriba, adelante] en m, todo en ejes del pecho ──
const CUADROS={}; function acomoda(n,polo,hom=[0,0,0]){ const P=POS[n], o=CUADROS[n]||(CUADROS[n]=P.d.slice()), c=new Cuerpo(), m=MU.indexOf(I.brazoR); P.d=o.slice(); for(let i=0;i<P.k;i++){ cuadroV(P,i,c.pose); c.arma(); const h=c.P[I.manoR].slice(), g=c.G[I.manoR].slice(), e=Q.rot(c.G[I.pecho],polo); if(m>=0) for(let k=0;k<3;k++) c.pose.d[m*3+k]+=hom[k]*(k?1:-1); c.arma(); c.alcanza('brazoR',h,e,g,.6,1); const b=i*LARGO; for(const q of [I.brazoR,I.antebrazoR,I.manoR]){ const j=D.cuerpo.indexOf(q), v=gq(c.pose,q); for(let k=0;k<4;k++) P.d[b+j*4+k]=v[k]; } for(let k=0;k<MU.length*3;k++) P.d[b+NC*4+k]=c.pose.d[k]; } }
for(const n of ['apunta','apunta_anda']) acomoda(n,[-.60,-.80,0],[.013,0,.012]);
for(const n of ['baja','baja_anda']) acomoda(n,[-.80,-.58,-.15],[.010,0,.004]);
// ── medir una marcha: cuanto avanza el pie apoyado por vuelta, para que no patine ──
const TOBILLO=RE[I.pieL][1], C0=new Cuerpo();
const CICLO=new Set(['militar','firme','vigilante','baja_anda','apunta_anda','anda','trota']);
const vuelta=(n,u,o)=>MOV[n]?clip(n,(((u%1)+1)%1)*(MOV[n].n-1)/MOV[n].fps,o):visor(n,u,o);                 // una vuelta de marcha, u de 0 a 1
function zancada(n){ const N=48,F=[],V_=[]; let y=[9,9]; for(let i=0;i<=N;i++){ vuelta(n,i/N,C0.pose); C0.arma(); const f=['L','R'].map(L=>{ const b=I['pie'+L],a=C0.punto(b,[RE[b][0],0,RE[b][2]]),t=I['punta'+L],q=C0.punto(t,[RE[t][0],0,RE[t][2]]); return a[1]<q[1]?a:q; }); f.forEach((q,k)=>y[k]=Math.min(y[k],q[1])); F.push(f); } for(let i=1;i<=N;i++) for(let k=0;k<2;k++) if(F[i][k][1]<y[k]+.010&&F[i-1][k][1]<y[k]+.010&&F[i-1][k][2]>F[i][k][2]) V_.push(F[i-1][k][2]-F[i][k][2]); V_.sort((x,y)=>x-y); return V_[V_.length>>1]*N; }
// en que momento de la vuelta los pies van a la par: ahi se arranca desde quieto
function arranque(n){ let m=9,u=0; for(let i=0;i<48;i++){ vuelta(n,i/48,C0.pose); C0.arma(); const d=Math.abs(C0.P[I.pieL][2]-C0.P[I.pieR][2]); if(d<m){ m=d; u=i/48; } } return u; }
const PASO={}, FASE0={}; for(const n of CICLO) if(POS[n]||MOV[n]){ PASO[n]=zancada(n); FASE0[n]=arranque(n); }

// ── del guardia al mundo y de regreso. g: {x,y,z,yaw} ──
const TALLA=1.90/1.845;
const alMundo=(g,p)=>{ const c=Math.cos(g.yaw),n=Math.sin(g.yaw),k=TALLA; return [g.x+(c*p[0]+n*p[2])*k,(g.y||0)+p[1]*k,g.z+(c*p[2]-n*p[0])*k]; }, dirMundo=(g,d)=>{ const c=Math.cos(g.yaw),n=Math.sin(g.yaw); return [c*d[0]+n*d[2],d[1],c*d[2]-n*d[0]]; };
const alGuardia=(g,p)=>{ const c=Math.cos(g.yaw),n=Math.sin(g.yaw),k=TALLA,x=(p[0]-g.x)/k,z=(p[2]-g.z)/k; return [c*x-n*z,(p[1]-(g.y||0))/k,n*x+c*z]; }, dirGuardia=(g,d)=>{ const c=Math.cos(g.yaw),n=Math.sin(g.yaw); return [c*d[0]-n*d[2],d[1],n*d[0]+c*d[2]]; };

raiz.CUERPO8={V,Q,D,I,NB,PA,RE,LO,MIEM,LEJES,ZONA,CICLO,vuelta,FASE0,TALLA,alMundo,dirMundo,alGuardia,dirGuardia,PASO,MOV,TOBILLO,lim,mez,sua,ang,GR,bin,nueva,copia,mezcla,gq,pq,visor,dedos,clip,carga,acomoda,Cuerpo};
})(typeof window!=='undefined'?window:globalThis);
