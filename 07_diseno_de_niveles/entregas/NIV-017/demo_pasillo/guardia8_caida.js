'use strict';
// NIV-017 paso 8 [PROPUESTA]. LAS CAIDAS del guardia.
// Son 25 puntos con peso, unidos por las medidas de sus huesos. Nadie les dice donde caer: cada parte tiene musculos que buscan una postura y
// se quedan sin fuerza a su tiempo; el peso, el piso, los muros y el balazo deciden el resto. No hay dos caidas iguales.
// El traje trabado de la v9 ('sentado') es lo unico que sigue una pose fija: ahi si lo sostiene el traje.
(raiz=>{
const C8=raiz.CUERPO8; if(!C8){ console.error('falta guardia8_cuerpo.js'); return; }
const {V,Q,I,RE,MIEM,LEJES,TALLA,lim,mez,sua,alMundo,alGuardia}=C8, YY=[0,1,0], XX=[1,0,0], ID=[0,0,0,1], al=()=>Math.random(), alz=()=>al()*2-1, fr=t=>t-Math.floor(t), giroA=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ── los puntos: hueso al que pertenecen, lugar en reposo, grosor hasta el piso y cuanto lo empuja un golpe al tronco ──
const PT=[['pecho',RE[I.cuello],.075,1],['pecho',RE[I.brazoL],.10,1],['pecho',RE[I.brazoR],.10,1],['pelvis',RE[I.musloL],.125,.35],['pelvis',RE[I.musloR],.125,.35],['pecho',[0,1.36,.10],.06,1],['pecho',[0,1.36,-.11],.08,1],
  ['cabeza',[0,1.76,.02],.105,1.25],['cabeza',[0,1.67,.11],.085,1.25],['antebrazoL',0,.055,.8],['manoL',0,.055,.6],['antebrazoR',0,.055,.8],['manoR',0,.055,.6],
  ['pantorrillaL',0,.09,.1],['pieL',0,.085,0],['pieL',[.185,.050,.140],.050,0],['pantorrillaR',0,.09,.1],['pieR',0,.085,0],['pieR',[-.185,.050,.140],.050,0],['pieL',[.179,.050,-.090],.050,0],['pieR',[-.179,.050,-.090],.050,0],
  ['columna',RE[I.columna],.170,.5],['pecho',RE[I.pecho],.160,.8],['pelvis',[0,.97,.10],.090,.35],['pelvis',[0,.97,-.10],.095,.35]].map(([h,r,g,pe])=>({b:I[h],r:r||RE[I[h]],g:g*TALLA,pe}));
const N=PT.length, RAD=PT.map(p=>p.g), CUE=0,HL=1,HR=2,CL=3,CR=4,ESTE_=5,DOR=6,COR=7,CAR=8,CIN=21,TOR=22,VIE=23,SAC=24;
const BRAZO=[{L:'L',s:1,h:HL,c:9,m:10,k:CL},{L:'R',s:-1,h:HR,c:11,m:12,k:CR}], PIERNA=[{L:'L',s:1,h:CL,r:13,t:14,p:15,n:19},{L:'R',s:-1,h:CR,r:16,t:17,p:18,n:20}];
// ── uniones: 0 medida fija, 1 no menos de, 2 no mas de ──
const UNE=[], d0=(a,b)=>V.l(V.r(PT[a].r,PT[b].r))*TALLA, u=(a,b,l=d0(a,b),t=0)=>UNE.push([a,b,l,t]), todos=L=>L.forEach((a,i)=>L.slice(i+1).forEach(b=>u(a,b)));
todos([CL,CR,CIN,VIE,SAC]); todos([CUE,HL,HR,ESTE_,DOR,TOR]); todos([CUE,COR,CAR]); u(CIN,TOR);
for(const [a,b,m,M] of [[ESTE_,VIE,.58,1.10],[DOR,SAC,.82,1.24],[HL,CL,.80,1.10],[HR,CR,.80,1.10],[HL,CR,.87,1.10],[HR,CL,.87,1.10]]){ u(a,b,d0(a,b)*m,1); u(a,b,d0(a,b)*M,2); }   // cuanto se dobla y se tuerce la espalda
for(const [a,b,l] of [[COR,ESTE_,.30],[COR,DOR,.33],[CAR,ESTE_,.215],[CAR,DOR,.375],[CAR,HL,.285],[CAR,HR,.285],[COR,HL,.30],[COR,HR,.30]]) u(a,b,l*TALLA,1);                                // el cuello
const cos3=(a,b,g)=>Math.sqrt(a*a+b*b+2*a*b*Math.cos(g));
for(const q of BRAZO){ const M=MIEM['brazo'+q.L]; u(q.h,q.c,M.la*TALLA); u(q.c,q.m,M.lb*TALLA); u(q.h,q.m,cos3(M.la,M.lb,2.15)*TALLA,1); u(q.h,q.m,cos3(M.la,M.lb,.24)*TALLA,2); }
for(const q of PIERNA){ const M=MIEM['pierna'+q.L], pt=d0(q.t,q.p)/TALLA; u(q.h,q.r,M.la*TALLA); u(q.r,q.t,M.lb*TALLA); todos([q.t,q.p,q.n]); u(q.h,q.t,cos3(M.la,M.lb,2.36)*TALLA,1); u(q.r,q.p,cos3(M.lb,pt,1.48)*TALLA,1); u(q.r,q.p,cos3(M.lb,pt,.45)*TALLA,2); u(q.r,ESTE_,.36*TALLA,1); u(q.r,DOR,.52*TALLA,1); }
u(13,16,.16*TALLA,1); u(14,17,.15*TALLA,1); u(15,18,.13*TALLA,1);

// ── los brazos: cuelgan del hombro y chocan con el cuerpo ──
// hombro: el brazo se mueve dentro de un cono (CONO: eje hacia afuera, abajo y al frente). codo: dobla hacia el frente y gira de GIRO[0] (hacia afuera) a GIRO[1] (sobre el vientre)
// cadera: el muslo tambien tiene su cono (INGLE: casi abajo y al frente): no se abre en compas ni se va hacia atras
const INGLE=V.n([.18,-.72,.66]), CI=Math.cos(1.33), SI=Math.sin(1.33);
const CONO=V.n([.55,-.50,.65]), CC=Math.cos(1.46), SC=Math.sin(1.46), GIRO=[-1.0,1.6], YM=[0,-1,0], ZF=[0,0,1];
// lo que choca del brazo: [parte del antebrazo, grosor]. 0 codo, 1 muneca, 1.4 dedos
const TOCA=[[0,.050],[.5,.046],[1,.038],[1.40,.030]].map(([a,g])=>[a,g*TALLA]), LADO_P=.205*TALLA, LADO_T=.168*TALLA, HONDO=.160*TALLA, MUSLO=.098*TALLA, CRANEO=.118*TALLA;
const marco=(a,b,c,d)=>{ const X=V.n(V.r(a,b)), Z=V.n(V.x(X,V.r(d,c))); return [X,V.x(Z,X),Z]; }, enM=(M,v)=>[V.p(v,M[0]),V.p(v,M[1]),V.p(v,M[2])], deM=(M,v)=>V.s(V.s(V.k(M[0],v[0]),M[1],v[1]),M[2],v[2]);
// hacia donde dobla el codo y hacia donde queda el vientre, segun hacia donde apunta el brazo (todo en ejes del pecho)
const dobla=(l,s)=>{ const a=Q.rot(Q.de(YM,l),ZF); return [a,V.k(V.x(l,a),s)]; };

// ── el traje trabado: etapas de la v9 hasta quedar medio sentado ──
// t · to tronco adelante · la de lado · cu cuanto se encorva · mu muslo y ta espinilla en el mundo (0 colgando, + al frente) [golpeado, otro] · ab separacion · sa brazo al frente, sb afuera, co codo · ca cabeza [adelante, giro]
const CAIDA={
 atras:[{t:0,to:0,la:0,cu:0,mu:[.10,.10],ta:[-.05,-.05],ab:.06,sa:[.1,.1],sb:[.15,.15],co:[.2,.2],ca:[0,0]},
  {t:.15,to:-.14,la:.03,cu:.10,mu:[.22,.16],ta:[-.14,-.10],ab:.07,sa:[.28,.18],sb:[.28,.25],co:[.45,.45],ca:[.30,.05]},
  {t:.48,to:.06,la:.05,cu:.34,mu:[1.02,.92],ta:[-.30,-.24],ab:.11,sa:[.30,.18],sb:[.38,.35],co:[.55,.45],ca:[.28,.08]},
  {t:.78,to:-.26,la:.04,cu:.42,mu:[2.12,1.98],ta:[.98,.76],ab:.15,sa:[.10,-.10],sb:[.50,.50],co:[.35,.35],ca:[.34,.10]},
  {t:1.12,to:-1.30,la:.02,cu:.26,mu:[2.06,1.78],ta:[.98,1.16],ab:.17,sa:[.20,.10],sb:[.75,.65],co:[.5,.5],ca:[.38,.15]}] };
function etapa(k,t){ const L=CAIDA[k]; let i=0; while(i<L.length-2&&t>L[i+1].t) i++; const a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(L.length-1,i+2)],h=c.t-b.t,x=lim((t-b.t)/h),x2=x*x,x3=x2*x, H=(A,B,C,D)=>{ const m0=a===b?0:(C-A)/(c.t-a.t)*h,m1=d===c?0:(D-B)/(d.t-b.t)*h; return (2*x3-3*x2+1)*B+(x3-2*x2+x)*m0+(3*x2-2*x3)*C+(x3-x2)*m1; }, o={}; for(const q in b) o[q]=Array.isArray(b[q])?b[q].map((_,j)=>H(a[q][j],b[q][j],c[q][j],d[q][j])):H(a[q],b[q],c[q],d[q]); return o; }

// nervios de v9: trabado, la cabeza es lo unico que manda. Voltea a saltos, cada vez mas rapido, y a ratos te mira
const VOLT=[-.85,.90,-.45,'tu',.95,-.95,'baja',.6,'tu',-.9,.9,-.9,.9,'tu',-.7,.8,-.9,.9];
function nervios(w,tu){ const q=w*(1.25+w*.16),i=Math.floor(q),k=sua((q-i)/.24), v=j=>{ const a=VOLT[((j%VOLT.length)+VOLT.length)%VOLT.length]; return a==='tu'?[tu,-.05]:a==='baja'?[.1,.42]:[a,-.04]; }, a=i>0?v(i-1):[0,0],b=v(i); return [mez(a[1],b[1],k)+.035*Math.sin(w*31)+.05*Math.sin(w*9),mez(a[0],b[0],k)+.045*Math.sin(w*37)]; }
// un giro con tope: ladeo hasta s y torcedura sobre el eje e hasta t
const tope=(r,e,s,t)=>{ if(r[3]<0) r=r.map(v=>-v); const tw=Q.giroEn(r,e), sw=Q.mul(r,Q.inv(tw)), a=Q.angulo(sw); let w=2*Math.atan2(V.p(tw,e),tw[3]); w=lim(giroA(w),-t,t); return Q.mul(a>s?Q.mez(ID,sw,s/a):sw,Q.eje(e,w)); };
const DED=['dedo0c','dedo1c','dedo2c','dedo4c'];
const LENTO=[['cabeza',16],['cuello',12],...['L','R'].flatMap(L=>[['brazo'+L,20],['antebrazo'+L,20],['mano'+L,16],['pie'+L,18]])].map(([n,w])=>[I[n],w]);
const SENTADO=.63;
const CADERA=[CL,CR,CIN,VIE,SAC], TORAX=[HL,HR,TOR,ESTE_,DOR], PESO=.11;   // lo que se mueve un punto del tronco cuando empuja a un miembro: sin esa reaccion el cuerpo se propulsa solo

// ── los musculos ──
// la postura que busca el cuerpo, dicha en articulaciones y sin decir donde esta en el mundo. Pares [izquierda, derecha]
// cu espalda encorvada, tu torcida, ld de lado · ca cabeza [adelante, giro, de lado] · ha cadera al frente, ro rodilla, ab separacion, to tobillo · sa brazo al frente, sb afuera, co codo
const HM=V.m(PT[CL].r,PT[CR].r,.5), MASA=PT.map((_,i)=>i<7||i>20?1.8:1), en=(B,r,o,b)=>V.s(b,Q.rot(B,V.r(r,o)),TALLA);
function figura(q){ const P=[], Bm=Q.yxz(q.tu*.5,q.cu*.5,-q.ld*.5), Bc=Q.yxz(q.tu,q.cu,-q.ld), C=Q.mul(Bc,Q.yxz(q.ca[1],q.ca[0],-q.ca[2])); for(const i of [CL,CR,CIN,VIE,SAC]) P[i]=en(ID,PT[i].r,HM,[0,0,0]); P[TOR]=en(Bm,PT[TOR].r,PT[CIN].r,P[CIN]); for(const i of [CUE,HL,HR,ESTE_,DOR]) P[i]=en(Bc,PT[i].r,PT[TOR].r,P[TOR]); for(const i of [COR,CAR]) P[i]=en(C,PT[i].r,PT[CUE].r,P[CUE]);
  BRAZO.forEach((m,j)=>{ const M=MIEM['brazo'+m.L], ar=(a,b)=>Q.rot(Bc,[m.s*Math.sin(b),-Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b)]); P[m.c]=V.s(P[m.h],ar(q.sa[j],q.sb[j]),M.la*TALLA); P[m.m]=V.s(P[m.c],ar(q.sa[j]+q.co[j],q.sb[j]*.6-.25*lim(q.co[j]-.6)),M.lb*TALLA);
    if(q.he[j]>0){ const h=en(Bc,[-m.s*.03,1.27,.185],PT[TOR].r,P[TOR]), c=V.s(P[m.h],Q.rot(Bc,V.n([m.s*.40,-.85,.22])),M.la*TALLA); P[m.m]=V.m(P[m.m],h,q.he[j]); P[m.c]=V.m(P[m.c],c,q.he[j]); } });   // la mano en la herida
  PIERNA.forEach((m,j)=>{ const M=MIEM['pierna'+m.L], ar=(x,b)=>[m.s*Math.sin(b),-Math.cos(x)*Math.cos(b),Math.sin(x)*Math.cos(b)], x=q.ha[j]-q.ro[j]; P[m.r]=V.s(P[m.h],ar(q.ha[j],q.ab[j]),M.la*TALLA); P[m.t]=V.s(P[m.r],ar(x,q.ab[j]*.6),M.lb*TALLA); for(const i of [m.p,m.n]){ const o=V.r(PT[i].r,PT[m.t].r); P[i]=V.s(P[m.t],ar(x+q.to[j]+Math.atan2(o[2],-o[1]),.10),Math.hypot(o[1],o[2])*TALLA); } }); return P; }
// que puntos mueve cada musculo: tronco, cuello, piernas y brazos. Cada uno se apoya en el tronco, asi que lo que jala de un lado lo paga del otro
// resuelve I·x = w, con I simetrica [xx,yy,zz,xy,xz,yz]
const entre3=([a,b,c,d,e,f],w)=>{ const p=b*c-f*f,q=e*f-d*c,r=d*f-e*b,k=a*p+d*q+e*r||1e-9; return [(p*w[0]+q*w[1]+r*w[2])/k,(q*w[0]+(a*c-e*e)*w[1]+(d*e-a*f)*w[2])/k,(r*w[0]+(d*e-a*f)*w[1]+(a*b-d*d)*w[2])/k]; };
const MUSC={ tronco:[CL,CR,CIN,VIE,SAC,CUE,HL,HR,ESTE_,DOR,TOR], cuello:[CUE,HL,HR,ESTE_,DOR,COR,CAR], piernaL:[CL,CR,CIN,VIE,SAC,13,14,15,19], piernaR:[CL,CR,CIN,VIE,SAC,16,17,18,20], brazoL:[CUE,HL,HR,ESTE_,DOR,TOR,9,10], brazoR:[CUE,HL,HR,ESTE_,DOR,TOR,11,12] };

class Caida{
  // g: el guardia · d: hacia donde empuja el golpe (mundo) · f: fuerza · o: {tipo, lado, x (que tan de lado pego), sosten, vel, v}
  constructor(g,d=[0,0,0],f=.35,o={}){ this.R={}; this.echado=0; const c=g.cuerpo; this.g=g; this.P=PT.map(p=>alMundo(g,c.punto(p.b,p.r))); this.t=0; this.acu=0; this.reloj=0; this.K=null; this.quieto=0; this.sosten=o.sosten||null; this.s=0; this.kp=this.ky=this.kt=0; this.sube=0; this.codo={}; this.palma={}; this.gm={}; this.rod={}; this.flojo=0; this.yace=0; this.alza=new Float32Array(N); this.C=PT.map(()=>[0,0,0]); this.primera=true;
    const v0=o.v||[Math.sin(g.yaw)*g.v,0,Math.cos(g.yaw)*g.v], vi=o.antes; this.A=this.P.map((p,i)=>p.map((q,e)=>q-((vi?lim(vi[i][e],-3,3):v0[e]*(i>12&&i<21?.3:1))+d[e]*f*PT[i].pe)/120));   // sigue con la velocidad que ya traia cada parte
    for(let i=0;i<N;i++){ const q=this.P[i].slice(); this.saca(i); for(let e=0;e<3;e++) this.A[i][e]+=this.P[i][e]-q[e]; } if(this.sosten) this.guiaA('atras',d,o); else this.rinde(o.tipo||Caida.tipo(g.yaw,d),d,o); }
  static tipo(yaw,d){ const z=d[0]*Math.sin(yaw)+d[2]*Math.cos(yaw),x=d[0]*Math.cos(yaw)-d[2]*Math.sin(yaw); return Math.abs(x)>Math.abs(z)*1.15?'lado':z<0?'atras':'frente'; }
  // de que lado se vence y cuanto se tuerce. t0: desde que etapa
  guiaA(k,d,{lado=0,x=0,vel=1,t0=0,suave=.30}={}){ const r=this.rumbo(), z=d[0]*Math.sin(r)+d[2]*Math.cos(r), dx=d[0]*Math.cos(r)-d[2]*Math.sin(r), es=lado||(k==='lado'&&Math.abs(dx)>.35?Math.sign(dx):al()<.5?1:-1);
    this.t=t0; this.K=null; const h=V.m(this.P[CL],this.P[CR],.5); this.V={k,r,es,gira:alz()*.14+(k==='lado'?0:lim(z<0?-dx:dx,-.6,.6)*.45)+lim(x*(z<0?-1:1)*2.4,-.55,.55),ab:al()*.07,vel:(.93+al()*.14)*vel,o:[h[0],0,h[2]],T:CAIDA[k][CAIDA[k].length-1].t,dif:null,ini:this.reloj,suave,azar:[alz(),alz(),alz(),alz()]};
    const F=this.cuerpoEn(t0),q=V.m(F[CL],F[CR],.5); this.V.o[0]-=q[0]; this.V.o[2]-=q[2]; }
  rumbo(){ const x=V.r(this.P[HL],this.P[HR]); return Math.atan2(-x[2],x[0]); }
  cuerpoEn(t){ const v=this.V,q=etapa(v.k,t),es=v.es,w=this.s, par=a=>es<0?[a[1],a[0]]:a, az=v.azar;
    { const k=lim(w/.5), tu=lim(giroA(Math.atan2(J.x-v.o[0],J.z-v.o[2])-v.r),-.95,.95), n=nervios(Math.max(0,w-.7),tu); q.to+=this.kt; q.ca=[mez(q.ca[0],n[0]-q.to*.5,k)+this.kp,(n[1]*k+this.ky)*es]; q.sa=[mez(q.sa[0],.42,k),mez(q.sa[1],.36,k)]; q.co=[mez(q.co[0],.75,k),mez(q.co[1],.6,k)]; }
    const ab0=q.ab+v.ab, fl=1-sua((t-.5)/.5), Bp=Q.yxz(v.r+v.gira*sua(t/1.0),q.to-q.cu*.6,-q.la*es), Bm=Q.yxz(v.r+v.gira*sua(t/.9),q.to,-q.la*es), Bc=Q.yxz(v.r+v.gira*sua(t/.8),q.to+q.cu*.4,-q.la*es), P=[], hm=V.m(PT[CL].r,PT[CR].r,.5), en=(B,r,o,b)=>V.s(b,Q.rot(B,V.r(r,o)),TALLA);
    const mu=par(q.mu),ta=par(q.ta),sa=par(q.sa),sb=par(q.sb),co=par(q.co); for(const i of [CL,CR,CIN,VIE,SAC]) P[i]=en(Bp,PT[i].r,hm,[0,0,0]); P[TOR]=en(Bm,PT[TOR].r,PT[CIN].r,P[CIN]); for(const i of [CUE,HL,HR,ESTE_,DOR]) P[i]=en(Bc,PT[i].r,PT[TOR].r,P[TOR]);
    { const C=Q.mul(Bc,Q.yxz(q.ca[1]*es,q.ca[0],0)); for(const i of [COR,CAR]) P[i]=en(C,PT[i].r,PT[CUE].r,P[CUE]); }
    BRAZO.forEach((m,j)=>{ const M=MIEM['brazo'+m.L], ar=(a,b)=>Q.rot(Bc,[m.s*Math.sin(b),-Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b)]), s=sa[j]+az[j]*.12; P[m.c]=V.s(P[m.h],ar(s,sb[j]),M.la*TALLA); P[m.m]=V.s(P[m.c],ar(s+co[j],sb[j]*.8),M.lb*TALLA); });
    // el pie se queda plano mientras la espinilla lo permita: dobla el tobillo, no se clava la punta
    PIERNA.forEach((m,j)=>{ const M=MIEM['pierna'+m.L], a=ab0*(j?.6+.4*Math.abs(az[2]):1), pt=q.to-q.cu*.6, ld=(q.cr||0)*es*(m.s===es?.1:1), ar=(x,b)=>{ const w=m.s*b+ld; return Q.rot(Bp,[Math.sin(w),-Math.cos(x+pt)*Math.cos(w),Math.sin(x+pt)*Math.cos(w)]); }; const b=ta[j]+az[2+j]*.06*(1-fl), pie=b-lim(b,-.60,.50); P[m.r]=V.s(P[m.h],ar(mu[j],a),M.la*TALLA); P[m.t]=V.s(P[m.r],ar(b,a*.7),M.lb*TALLA); for(const i of [m.p,m.n]){ const o=V.r(PT[i].r,PT[m.t].r), l=Math.hypot(o[1],o[2]); P[i]=V.s(P[m.t],ar(pie+Math.atan2(o[2],-o[1]),.10),l*TALLA); } });
    return P; }
  // el punto mas bajo de la guia no se mueve: el cuerpo rueda sobre pies, rodillas y cadera sin patinar (v9)
  guia(){ const v=this.V,F=this.cuerpoEn(this.t*v.vel); let m=1e9,i0=0; F.forEach((p,i)=>{ if(i>8&&i<13||i===CIN||i===TOR) return; const y=p[1]-RAD[i]; if(y<m){ m=y; i0=i; } }); if(v.F){ const c=v.ic; v.o[0]+=v.F[c][0]-F[c][0]; v.o[2]+=v.F[c][2]-F[c][2]; } v.F=F; v.ic=i0; const K=F.map(p=>[p[0]+v.o[0],p[1]-m,p[2]+v.o[2]]), k=1-sua((this.reloj-v.ini)/v.suave); if(!v.dif) v.dif=this.P.map((p,i)=>V.r(p,K[i])); return K.map((p,i)=>{ const q=V.s(p,v.dif[i],k); q[1]=Math.max(q[1],RAD[i]); return q; }); }
  // ── se vence: cuanta fuerza le queda (fz: 0 un tiro en la cabeza, .3 dormido, 1 herido), que pierna cede primero y hacia donde se dobla ──
  rinde(k,d,{lado=0,x=0,fz=.5,mano=0}={}){ const r=this.rumbo(), dx=d[0]*Math.cos(r)-d[2]*Math.sin(r), es=lado||(k==='lado'&&Math.abs(dx)>.35?Math.sign(dx):al()<.5?1:-1), n=(a,b)=>mez(a,b,al()), pri=k==='lado'?es:al()<.5?1:-1, D=mez(.05,.30,fz)*n(.8,1.25), D2=D+mez(.03,.16,fz)*n(.6,1.4)+(k==='lado'?n(.10,.24):0); this.t=0; this.echado=0;
    this.V={k,es,fz,mano,T:1.5,vel:1,D:pri>0?[D,D2]:[D2,D],Dt:mez(.10,.55,fz)*n(.8,1.3)+(k==='frente'?.25*sua(fz*3):0),tu:lim(x*(k==='frente'?-1:1)*1.6,-.45,.45)+alz()*.22,ld:(k==='lado'?.30*es:alz()*.20),cu:k==='frente'?n(.25,.50):n(.05,.28),ro:n(.10,.34)*(k==='lado'?es:al()<.5?1:-1),ca:[n(.1,.45),alz()*.6,alz()*.25],a:[al(),al(),al(),al(),al(),al()]};
    // el peso ya iba hacia alla cuando cedieron las piernas: cadera y tronco llevan ese camino, los pies se quedan
    const c=Math.cos(r),s=Math.sin(r), w={atras:[alz()*.25,-n(.70,1.25)],frente:[alz()*.15,n(.30,.75)],lado:[es*n(.65,1.15),alz()*.25]}[k]; for(let i=0;i<N;i++){ if(i>12&&i<21) continue; const u=this.P[i][1]/1.7*1.2; this.A[i][0]-=(c*w[0]+s*w[1])*u/120; this.A[i][2]-=(-s*w[0]+c*w[1])*u/120; } }
  // lo que cada musculo busca y con cuanta fuerza, en este instante
  tono(){ const v=this.V,t=this.t,z=v.fz,a=v.a,y=this.yace,fl=1-.7*this.flojo, baja=(D,x)=>sua((t-D*.25)/(D*x)), pierna=j=>baja(v.D[j],1), K={}, q={cu:mez(v.cu,.06,y),tu:v.tu*(1-.5*y),ld:v.ld*(1-y),ca:[v.ca[0]*(1-y),v.ca[1],v.ca[2]],ha:[0,0],ro:[0,0],ab:[0,0],to:[0,0],sa:[0,0],sb:[0,0],co:[0,0],he:[0,0]};
    // piernas: primero aguantan flexionadas, luego se doblan como caen; en el piso quedan medio flojas
    const VA={atras:[.55,1.00],frente:[.12,1.75],lado:[.38,1.15]}[v.k]; for(const j of [0,1]){ const c=pierna(j), b=.75+.5*a[j]; q.ha[j]=mez(mez(.38,VA[0]*b,c),.10+.55*a[j]*a[j],y); q.ro[j]=mez(mez(.62,VA[1]*b,c),.12+.85*a[j]*a[j],y); q.ab[j]=.07+.10*a[j+2]*y+v.ro*(j?-1:1)*c;   // las dos rodillas se van al mismo lado
      q.to[j]=mez(0,-.35,c); K['pierna'+'LR'[j]]=(mez(.0020,.026,z)*(1-c)+(v.k==='frente'?mez(.0013,.0075,z):mez(.0013,.0018,z))*(1-y)+.0007+.0075*y*(1-sua((this.echado-.45)/.7)))*fl; }
    // tronco y cuello: se vencen despues que las piernas; la cabeza cuelga
    const ct=baja(v.Dt,1); K.tronco=(mez(.004,.030,z)*(1-ct)+.0022)*fl; K.cuello=mez(.0035,.022,z)*(1-ct)+.0016;
    // brazos: cuelgan. Herido, una mano se queda en la herida un rato y la otra busca el piso
    for(const j of [0,1]){ const m=v.mano&&(v.mano>0?0:1)===j, h=m?1-sua((t-.25)/.45):0, pi=!m&&z>.45&&v.k!=='atras'?sua((t-.18)/.2)*(1-sua((t-.62)/.3)):0; q.he[j]=h; q.sa[j]=mez(.10+.35*a[j+4],1.05,pi); q.sb[j]=mez(.18+.30*a[j+2],.30,pi); q.co[j]=mez(.35+.5*a[j+4],.55,pi); K['brazo'+'LR'[j]]=.0011*(1-.5*y)+.012*h+.007*pi; }
    return {F:figura(q),K}; }
  // jala a sus puntos hacia la postura, puesta donde ya esta el cuerpo. Conserva el impulso: no empuja al cuerpo entero ni lo sostiene en el aire
  // am: la carne no rebota; frena lo que cada parte se mueve respecto a las demas
  jala(F,n,k,am){ const L=MUSC[n],{P,A}=this; let M=0; const cp=[0,0,0],cf=[0,0,0],cv=[0,0,0]; for(const i of L){ const m=MASA[i]; M+=m; for(let e=0;e<3;e++){ cp[e]+=P[i][e]*m; cf[e]+=F[i][e]*m; cv[e]+=(P[i][e]-A[i][e])*m; } } for(let e=0;e<3;e++){ cp[e]/=M; cf[e]/=M; cv[e]/=M; }
    const B=[[0,0,0],[0,0,0],[0,0,0]], w=[0,0,0]; let xx=0,yy=0,zz=0,xy=0,xz=0,yz=0; for(const i of L){ const m=MASA[i],p=V.r(P[i],cp),f=V.r(F[i],cf),v=V.r(V.r(P[i],A[i]),cv); for(let c=0;c<3;c++) for(let e=0;e<3;e++) B[c][e]+=m*p[e]*f[c]; const x=V.x(p,v); for(let e=0;e<3;e++) w[e]+=m*x[e]; xx+=m*(p[1]*p[1]+p[2]*p[2]); yy+=m*(p[0]*p[0]+p[2]*p[2]); zz+=m*(p[0]*p[0]+p[1]*p[1]); xy-=m*p[0]*p[1]; xz-=m*p[0]*p[2]; yz-=m*p[1]*p[2]; }
    let R=this.R[n], it=R?3:25; if(!R) R=Q.eje(YY,this.rumbo()); while(it--){ const o=[0,0,0]; let d=1e-9; for(let c=0;c<3;c++){ const e=Q.rot(R,[+(c===0),+(c===1),+(c===2)]), x=V.x(e,B[c]); for(let u=0;u<3;u++) o[u]+=x[u]; d+=V.p(e,B[c]); } const g=V.k(o,1/Math.abs(d)), l=V.l(g); if(l<1e-6) break; R=Q.nor(Q.mul(Q.eje(V.k(g,1/l),l),R)); } this.R[n]=R;
    const W=entre3([xx,yy,zz,xy,xz,yz],w);
    for(const i of L){ const p=V.r(P[i],cp),g=Q.rot(R,V.r(F[i],cf)),x=V.x(W,p); for(let e=0;e<3;e++){ const v=P[i][e]-A[i][e]; A[i][e]-=am*(cv[e]+x[e]-v); } for(let e=0;e<3;e++) P[i][e]+=k*(g[e]-p[e]); } }
  saca(i){ const p=this.P[i],o={x:p[0],z:p[2]}; sacaC(o,i===15||i===18?.12:i===10||i===12?.10:Math.min(RAD[i],.11),Math.max(0,p[1]-RAD[i]),Math.min(.1,RAD[i])); p[0]=o.x; p[2]=o.z; }
  cuerda(h){ const {P,A}=this, v=this.V, de=P.map(p=>p.slice()); this.reloj+=h; this.s+=h;
    if(this.sosten){ if(this.t<SENTADO) this.t=Math.min(SENTADO,this.t+h); else { const x=fr(this.s/1.9), j=x<.16?Math.sin(Math.PI*x/.16):0; this.sube=j; this.t=SENTADO-(.075*j-.003*Math.sin(this.s*70)); } } else this.t+=h;
    const t=this.t, so=!!this.sosten; this.flojo*=.965; this.yace=so?0:lim(this.yace+(Math.max(P[CUE][1],(P[CL][1]+P[CR][1])/2,P[TOR][1])<.32?h:-h)/.18); if(this.yace>.9) this.echado+=h; const fre=so?.990:mez(.997,this.echado>2?.80:this.echado>.9?.92:.955,this.yace);
    if(so){ const Kp=this.K, Kn=this.guia(); this.K=Kn; for(let i=0;i<N;i++){ const br=i>8&&i<13, cab=i===COR||i===CAR, gu=Kp?(br?.5:cab?.35:.60):0, hb=i<11?HL:HR; for(let e=0;e<3;e++){ let q=(P[i][e]-A[i][e])*fre; if(br){ const vh=P[hb][e]-A[hb][e]; q=vh+(q-vh)*.970; } if(gu) q=mez(q,Kn[i][e]-Kp[i][e],gu*.8); A[i][e]=P[i][e]; P[i][e]+=q-(e===1?9.8*h*h*(1-gu):0); if(gu) P[i][e]+=(Kn[i][e]-P[i][e])*gu*(br?.12:.30); } } }
    else { const {F,K}=this.tono(); for(let i=0;i<N;i++) for(let e=0;e<3;e++){ const q=(P[i][e]-A[i][e])*(i>8&&i<13?Math.max(fre,.965):fre); A[i][e]=P[i][e]; P[i][e]+=q-(e===1?9.8*h*h:0); } if(this.echado<1.2) for(const n in MUSC) this.jala(F,n,K[n],n==='tronco'?.045:n==='cuello'?.055:.026);
      // nadie guarda el equilibrio hecho bolita: si a medio segundo sigue sobre sus pies o rodillas, se vence hacia donde ya se inclina
      const vu=sua((t-.40)/.4)*(1-this.yace); if(vu>0){ const b=[0,2].map(e=>(P[13][e]+P[14][e]+P[16][e]+P[17][e])/4), r=this.rumbo(), g=[P[CUE][0]-b[0]+Math.cos(r)*v.es*.06,P[CUE][2]-b[1]-Math.sin(r)*v.es*.06], l=Math.hypot(...g)||1; for(const i of [CUE,HL,HR,TOR,ESTE_,DOR,COR,CAR]){ P[i][0]+=g[0]/l*.00024*vu; P[i][2]+=g[1]/l*.00024*vu; } } }
    for(let i=0;i<N;i++){ const q=V.r(P[i],A[i]),L=V.l(q), mx=so?.058:.050; if(L>mx) A[i]=V.s(P[i],q,-mx/L); }
    // una pantorrilla parada no guarda el equilibrio: se vence hacia los pies
    if(this.yace>.3) for(const m of PIERNA) if(P[m.t][1]-P[m.r][1]>.10){ const d=V.r(V.m(P[CL],P[CR],.5),P[CUE]), l=Math.hypot(d[0],d[2])||1; for(const i of [m.t,m.p,m.n]){ P[i][0]+=d[0]/l*.0011; P[i][2]+=d[2]/l*.0011; } }
    const pon=(a,b,l,k)=>{ const p=P[a],q=P[b],x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],L=Math.sqrt(x*x+y*y+z*z)||1e-6; if(k===1&&L>=l||k===2&&L<=l) return; const wa=a<7||a>20?.55:1,wb=b<7||b>20?.55:1,f=(L-l)/L/(wa+wb)*(k?.6:1); p[0]+=x*f*wa; p[1]+=y*f*wa; p[2]+=z*f*wa; q[0]-=x*f*wb; q[1]-=y*f*wb; q[2]-=z*f*wb; };
    const ini=this.reloj<.035?P.map(p=>p.slice()):null; this.C.forEach(q=>q.fill(0)); for(let k=0;k<14;k++){ for(const q of UNE) pon(q[0],q[1],q[2],q[3]);
      // el frente se queda al frente: sin esto, un golpe fuerte puede voltear el tronco como un guante
      for(const [a,b,c,q,w,k] of [[CL,CR,CIN,VIE,SAC,1],[HL,HR,TOR,ESTE_,DOR,-1]]){ const me=V.m(P[a],P[b],.5), n=V.n(V.x(V.r(P[a],P[b]),V.k(V.r(P[c],me),k))); for(const [i,s] of [[q,1],[w,-1]]){ const x=V.p(V.r(P[i],me),n)*s; if(x<.05) for(let e=0;e<3;e++) P[i][e]+=n[e]*s*(.05-x); } }
      // la cintura se tuerce hasta 38 grados; de ahi, hombros y cadera giran juntos
      { const sp=V.n(V.r(P[CUE],V.m(P[CL],P[CR],.5))), pl=v=>V.s(v,sp,-V.p(v,sp)), a=pl(V.r(P[CL],P[CR])), b=pl(V.r(P[HL],P[HR])), g=Math.atan2(V.p(V.x(a,b),sp),V.p(a,b)); if(Math.abs(g)>.66){ const w=V.k(sp,lim((Math.abs(g)-.66)*.2,0,.08)*Math.sign(g)); for(const i of [HL,HR,ESTE_,DOR]) P[i]=V.s(P[i],V.x(w,V.r(P[i],P[TOR])),-1); for(const i of [CL,CR,VIE,SAC]) P[i]=V.s(P[i],V.x(w,V.r(P[i],P[CIN])),1); } }
      if(k&1){ this.piernas(); this.brazos(); } for(let i=0;i<N;i++) if(P[i][1]<RAD[i]) P[i][1]=RAD[i]; if(k===6||k===13) for(let i=0;i<N;i++) this.saca(i); }
    // en el primer instante el cuerpo solo se acomoda a sus medidas, sin tomar velocidad por eso
    if(ini) for(let i=0;i<N;i++) for(let e=0;e<3;e++) A[i][e]+=P[i][e]-ini[i][e];
    // un choque o un tope frena, no avienta: lo que corrigieron no se vuelve impulso
    if(!ini) this.C.forEach((c,i)=>{ const l=V.l(c); if(l<1e-6) return; const n=V.k(c,1/l), v=V.p(V.r(P[i],A[i]),n); if(v>0) A[i]=V.s(A[i],n,Math.min(v,l)*.95); });
    // tendido pesa: rueda despacio (1.8 m/s) y no da volteretas
    { const mx=so?.115:mez(.052,.015,this.yace); for(let i=0;i<N;i++){ if(i>8&&i<13) continue; const q=V.r(P[i],de[i]),L=V.l(q); if(L>mx){ const n=V.s(de[i],q,mx/L), x=V.r(n,P[i]); P[i]=n; A[i]=V.s(A[i],x); this.saca(i); } } }
    // un brazo suelto no pasa de 3.4 m/s respecto a su hombro, ni una pierna vencida de 3 respecto a su cadera
    if(!ini) for(const [h,L,mx] of !so?[[HL,[9,10],.026],[HR,[11,12],.026],[CL,[13,14,15,19],.030],[CR,[16,17,18,20],.030]]:[[HL,[9,10],.028],[HR,[11,12],.028]]){ const vh=V.r(P[h],de[h]); for(const i of L){ const q=V.r(V.r(P[i],de[i]),vh), l=V.l(q); if(l>mx){ const n=V.s(V.s(de[i],vh),q,mx/l); n[1]=Math.max(n[1],RAD[i]); const x=V.r(n,P[i]); P[i]=n; A[i]=V.s(A[i],x); } } }
    // un cuerpo vencido no rebota solo: lo que las uniones empujan hacia arriba no se vuelve impulso
    if(!so) for(let i=0;i<N;i++){ const y=P[i][1]-A[i][1]; const s=Math.max(mez(.020,.0015,this.yace),this.alza[i]); if(y>s) A[i][1]=P[i][1]-s; } this.alza.forEach((x,i)=>this.alza[i]=x*.90);
    let mv=0; for(let i=0;i<N;i++){ if(P[i][1]<RAD[i]+.002){ const r=so?0:i>12&&i<21?.60:.30; for(const e of [0,2]) A[i][e]+=(P[i][e]-A[i][e])*r; if(A[i][1]>P[i][1]) A[i][1]=mez(A[i][1],P[i][1],.75); } mv=Math.max(mv,Math.abs(P[i][0]-A[i][0])+Math.abs(P[i][1]-A[i][1])+Math.abs(P[i][2]-A[i][2])); }
    this.quieto=mv<(this.echado>2?.0012:.0006)&&this.echado>.3?this.quieto+h:0; }
  get fin(){ return !this.sosten&&(this.echado>.35||this.t>3); }
  paso(dt){ this.acu+=dt; for(let n=0;this.acu>=1/120&&n<8;n++){ this.acu-=1/120; if(this.sosten||this.t<7&&this.quieto<.6) this.cuerda(1/120); } for(const k of ['kp','ky','kt']) this[k]*=Math.exp(-dt*6); }
  // topes de cadera, rodilla y tobillo
  piernas(){ const P=this.P, ap=.25+.75*sua(this.reloj/.30), c0=V.m(P[CL],P[CR],.5), B=marco(P[CL],P[CR],c0,P[TOR]), O=[0,0,0], CA=[O,O,O,O,O]; for(const m of PIERNA){ const TODO=[m.r,m.t,m.p,m.n,...CADERA], pon=(a,b,c)=>this.parejo(TODO,[a,b,c||b,c||b,...CA]);
      // cadera: el muslo no sale de su cono ni se cruza mas de 20 grados sobre la otra pierna
      { const u=V.r(P[m.r],P[m.h]), lu=V.l(u)||1e-6, l=enM(B,V.k(u,1/lu)); l[0]*=m.s; const c=V.p(l,INGLE); let n=l; if(c<CI) n=V.s(V.k(INGLE,CI),V.n(V.s(l,INGLE,-c)),SI); if(n[0]<-.34) n=V.n([-.34,n[1],n[2]]); if(n!==l){ const d=V.r(V.s(P[m.h],deM(B,[n[0]*m.s,n[1],n[2]]),lu),P[m.r]), k=Math.min(1,.05/(V.l(d)||1))*.45*ap, e=V.k(d,k); pon(e,e); } }
      const u=V.n(V.r(P[m.r],P[m.h])), kf=deM(B,Q.rot(Q.de(YM,enM(B,u)),ZF)), la=V.x(u,kf), es=V.r(P[m.t],P[m.r]);
      // rodilla: la espinilla dobla hacia atras, con 50 grados de giro de cadera a cada lado; al frente no dobla
      { const f=V.s(es,u,-V.p(es,u)), L=V.l(f); if(L>.02){ const w=Math.atan2(V.p(f,la),-V.p(f,kf)), q=lim(w,-.87,.87); if(q!==w){ const d=V.r(Math.abs(w)>1.9?O:V.s(V.k(kf,-Math.cos(q)*L),la,Math.sin(q)*L),f), k=Math.min(1,.05/(V.l(d)||1))*.20*ap; { const y0=CADERA.map(i=>P[i][1]); pon(V.k(d,-k*.4),V.k(d,k)); let y=0; CADERA.forEach((i,j)=>y=Math.max(y,P[i][1]-y0[j])); if(y>.0001) for(const i of CADERA){ P[i][1]-=y-.0001; this.C[i][1]-=y-.0001; } } } } }
      // tobillo: el pie apunta a donde apunta la rodilla, con 35 grados de juego a cada lado
      { const s=V.n(V.r(P[m.t],P[m.r])), pl=v=>V.s(v,s,-V.p(v,s)), f=pl(kf), d=pl(V.r(P[m.p],P[m.n])), ld=V.l(d); if(V.l(f)>.25&&ld>.10){ const g=Math.atan2(V.p(V.x(f,d),s),V.p(f,d)), to=mez(.6,1.0,this.yace), x=lim((lim(g,-to,to)-g)*.20*ap*(1-sua((this.echado-.6)/.8)),-.12,.12); if(x) this.parejo([m.r,m.t,m.p,m.n],[O,O,...[m.p,m.n].map(i=>V.k(V.x(s,V.r(P[i],P[m.t])),x))]); } } } }
  // aplica unas correcciones quitandoles lo que empujarian o harian girar al conjunto: un tope acomoda el cuerpo, nunca lo mueve de lugar ni lo levanta
  parejo(L,D){ const {P,C}=this; let M=0; const c=[0,0,0],d=[0,0,0],w=[0,0,0]; L.forEach((i,j)=>{ const m=MASA[i]; M+=m; for(let e=0;e<3;e++){ c[e]+=P[i][e]*m; d[e]+=D[j][e]*m; } }); for(let e=0;e<3;e++){ c[e]/=M; d[e]/=M; } const T=[4e-3,4e-3,4e-3,0,0,0]; L.forEach((i,j)=>{ const m=MASA[i],p=V.r(P[i],c),x=V.x(p,V.r(D[j],d)); for(let e=0;e<3;e++) w[e]+=m*x[e]; T[0]+=m*(p[1]*p[1]+p[2]*p[2]); T[1]+=m*(p[0]*p[0]+p[2]*p[2]); T[2]+=m*(p[0]*p[0]+p[1]*p[1]); T[3]-=m*p[0]*p[1]; T[4]-=m*p[0]*p[2]; T[5]-=m*p[1]*p[2]; }); const W=entre3(T,w);
    const E=L.map((i,j)=>V.r(V.r(D[j],d),V.x(W,V.r(P[i],c)))); L.forEach((i,j)=>{ for(let e=0;e<3;e++){ P[i][e]+=E[j][e]; C[i][e]+=E[j][e]; } }); }
  // topes del hombro y del codo, y choques del antebrazo y la mano con el tronco, los muslos, la cabeza y el otro brazo
  brazos(){ const P=this.P, ap=.25+.75*sua(this.reloj/.30), T=marco(P[HL],P[HR],P[TOR],P[CUE]), c0=V.m(P[CL],P[CR],.5), B=marco(P[CL],P[CR],c0,P[TOR]), lp=V.l(V.r(P[TOR],c0)), lt=V.l(V.r(P[CUE],P[TOR]));
    for(const m of BRAZO){ const S=P[m.h],E=P[m.c],H=P[m.m],s=m.s, sum=(i,v,k)=>{ const p=P[i],q=this.C[i]; for(let e=0;e<3;e++){ const x=v[e]*k; p[e]+=x; q[e]+=x; } };
      const us=V.r(E,S), lu=V.l(us)||1e-6; let l=enM(T,V.k(us,1/lu)); l[0]*=s; const c=V.p(l,CONO);
      if(c<CC){ const t=V.n(V.s(l,CONO,-c)), n=V.s(V.k(CONO,CC),t,SC), w=deM(T,[n[0]*s,n[1],n[2]]), d=V.r(V.s(S,w,lu),E); sum(m.c,d,.45*ap); sum(m.m,d,.45*ap); for(const j of TORAX) sum(j,d,-.9*PESO*ap); l=n; }
      { const lw=[l[0]*s,l[1],l[2]], [a,b]=dobla(lw,s), f=enM(T,V.r(H,E)), fu=V.p(f,lw), g=V.s(f,lw,-fu), L=V.l(g); if(L>.02){ const w=Math.atan2(V.p(g,b),V.p(g,a)), q=lim(w,GIRO[0],GIRO[1]); if(q!==w){ const d=deM(T,V.r(V.s(V.k(a,Math.cos(q)*L),b,Math.sin(q)*L),g)), x=V.l(d), k=Math.min(1,.05/(x||1))*ap; sum(m.m,d,.40*k); sum(m.c,d,-.16*k); } } }
      const o=BRAZO[s>0?1:0]; for(const [a,g] of TOCA){ const p=V.s(V.k(E,1-a),H,a), sale=(n,h)=>{ const x=Math.min(h,.03)*ap, wm=Math.min(1,a), we=1-wm, z=1/(wm*wm+we*we); sum(m.c,n,x*we*z*.8); sum(m.m,n,x*wm*z*.8); };
        // tronco: dos tramos de corte ovalado, cadera y pecho, cada uno con su giro
        { const v=enM(B,V.r(p,c0)), alto=v[1]>lp, M=alto?T:B, q=alto?enM(T,V.r(p,P[TOR])):v, y=alto?q[1]:v[1]; if(y>-.08&&y<(alto?lt*.92:lp+.01)){ const A=(alto?LADO_T:mez(LADO_P,LADO_T,lim(y/lp)))+g, D=HONDO+g, e=(q[0]/A)**2+(q[2]/D)**2; if(e<1){ const rr=Math.sqrt(e)||1e-4, gx=q[0]/(A*A), gz=q[2]/(D*D), gl=Math.hypot(gx,gz)||1e-6; let n=V.s(V.k(M[0],gx/gl),M[2],gz/gl), h=(1-rr)*rr/gl; if(n[1]<-.35&&p[1]<.26){ n=V.k(M[0],s); n=V.n([n[0],0,n[2]]); h=.006; } sale(n,Math.min(h,.05)); for(const j of alto?TORAX:CADERA) sum(j,n,-Math.min(h,.03)*ap*PESO); } } }
        for(const q of PIERNA){ const A=P[q.h],d=V.r(P[q.r],A),t=lim(V.p(V.r(p,A),d)/V.p(d,d),.12,1),n=V.r(p,V.s(A,d,t)),x=V.l(n)||1e-6,h=MUSLO+g-x; if(h>0){ sale(V.k(n,1/x),h*.8); sum(q.r,n,-h/x*.10*t*ap); } }
        { const n=V.r(p,P[COR]),x=V.l(n)||1e-6,h=CRANEO+g-x; if(h>0){ sale(V.k(n,1/x),h*.8); sum(COR,n,-h/x*.10*ap); } }
        if(a>0){ const A=P[o.c],d=V.r(P[o.m],A),t=lim(V.p(V.r(p,A),d)/V.p(d,d)),n=V.r(p,V.s(A,d,t)),x=V.l(n)||1e-6,h=.046*TALLA+g-x; if(h>0){ sale(V.k(n,1/x),h*.45); sum(o.m,n,-h/x*.35*t*ap); sum(o.c,n,-h/x*.35*(1-t)*ap); } } } } }
  // un tiro a un cuerpo que ya cae o ya cayo: empuja la parte que toca; lo demas la sigue porque esta unido a ella
  golpe(p,d,f=1){ if(this.t>5) this.t=5; this.quieto=0; let j=0,m=9; this.P.forEach((q,i)=>{ const x=V.l(V.r(q,p))-RAD[i]; if(x<m){ m=x; j=i; } }); const zo=i=>i>8&&i<13?(i<11?1:2):i>12&&i<21?(i<16||i===19?3:4):0, z=zo(j), fu=z===0?1.55:z<3?1.9:1.5, su=z===0?.55:z<3?1.0:.6;
    for(let i=0;i<N;i++){ if(zo(i)!==z&&!(z===1&&i===HL||z===2&&i===HR)) continue; const w=Math.exp(-((Math.max(0,V.l(V.r(this.P[i],p))-RAD[i])/.20)**2))*(zo(i)===z?1:.4); if(w>.02) for(let e=0;e<3;e++) this.A[i][e]-=((e===1?Math.max(d[1],-.2):d[e])*fu+(e===1?su:0))*w*f/120; if(w>.02) this.alza[i]=Math.max(this.alza[i],su*w*f/120); } if(z===0) this.flojo=1; }
  // el traje lo suelta: sigue cayendo desde donde estaba, hacia donde lo empujan
  suelta(d,f=.6,tipo,o={}){ this.sosten=null; const k=tipo||Caida.tipo(this.rumbo(),d); this.quieto=0; this.R={}; this.rinde(k,d,{fz:.15,...o}); for(const i of [CUE,HL,HR,ESTE_,DOR,COR,CAR,TOR]) for(let e=0;e<3;e++) this.A[i][e]-=d[e]*f/120; }

  // ── de los puntos a los huesos ──
  aPose(p,c,dt=1/60){ const g=this.g, q=this.P.map(w=>alGuardia(g,w)), xp=V.r(q[CL],q[CR]), xc=V.r(q[HL],q[HR]), R=(a,b)=>V.r(PT[a].r,PT[b].r); const hm=V.m(q[CL],q[CR],.5), hr=V.m(PT[CL].r,PT[CR].r,.5);
    const gp=Q.lleva(V.r(PT[CIN].r,hr),XX,V.r(q[CIN],hm),xp), gt=Q.lleva(R(CUE,TOR),XX,V.r(q[CUE],q[TOR]),xc), gm=Q.lleva(R(TOR,CIN),XX,V.r(q[TOR],q[CIN]),V.s(V.n(xp),V.n(xc))), gh=Q.mul(gt,tope(Q.mul(Q.inv(gt),Q.lleva(R(COR,CUE),R(CAR,COR),V.r(q[COR],q[CUE]),V.r(q[CAR],q[COR]))),YY,.80,1.10)), gc=Q.mez(gt,gh,.45);
    // si el cuello llego a su tope, los puntos de la cabeza tambien se quedan ahi
    for(const i of [COR,CAR]){ const w=alMundo(g,V.s(q[CUE],Q.rot(gh,V.r(PT[i].r,PT[CUE].r)))), m=V.k(V.r(w,this.P[i]),.5); if(V.l(m)>.004) for(let e=0;e<3;e++){ this.P[i][e]+=m[e]; this.A[i][e]+=m[e]; } }
    p.d.fill(0); const o=V.r(hm,Q.rot(gp,V.r(hr,RE[I.pelvis]))); for(let e=0;e<3;e++) p.d[e]=o[e]-RE[I.pelvis][e]; const pq=C8.pq; pq(p,I.pelvis,gp); pq(p,I.columna,Q.mul(Q.inv(gp),gm)); pq(p,I.pecho,Q.mul(Q.inv(gm),gt)); pq(p,I.cuello,Q.mul(Q.inv(gt),gc)); pq(p,I.cabeza,Q.mul(Q.inv(gc),gh)); for(const L of ['L','R']){ for(const n of ['clavicula','mano','punta']) pq(p,I[n+L],ID); } c.arma(p);
    for(const m of BRAZO){ const l=Q.rot(Q.inv(gt),V.n(V.r(q[m.c],q[m.h]))), k=sua((l[1]+.35)/1.1), j=m.s>0?9:6; p.d[j]-=m.s*.012*k; p.d[j+1]+=.030*k; } c.arma(p);
    const fp=Q.rot(gp,[0,0,1]), polo=(a,j,b,f)=>{ const d=V.n(V.r(b,a)), m=V.r(j,a); return V.s(V.s(m,d,-V.p(m,d)),f,.06); };
    for(const m of PIERNA){ const t=q[m.t], ro=V.r(q[m.r],t), me=(a,b)=>V.m(a,b,.5), gi=Q.lleva(R(m.p,m.n),V.r(PT[m.t].r,me(PT[m.p].r,PT[m.n].r)),V.r(q[m.p],q[m.n]),V.r(t,me(q[m.p],q[m.n])));   // el pie se orienta con sus propios puntos: la espinilla acostada lo volteaba
      // hacia donde apunta la rodilla no cambia de golpe, y casi estirada mira al frente
      const aj=V.n(V.r(t,q[m.h])), pe=v=>V.n(V.s(v,aj,-V.p(v,aj))), des=polo(q[m.h],q[m.r],t,fp), l0=pe(des), an=this.rod[m.L]; let po=l0; if(an){ const l1=pe(Q.rot(Q.de(an.e,aj),an.p)), g=Math.atan2(V.p(V.x(l1,l0),aj),V.p(l1,l0)), mx=dt*(7+16*lim((V.l(des)-.05)/.14)); po=Q.rot(Q.eje(aj,lim(g,-mx,mx)),l1); } this.rod[m.L]={e:aj,p:po}; c.alcanza('pierna'+m.L,t,po,gi,0,1); }
    // mano suelta: sigue al antebrazo, cuelga un poco y la palma mira al cuerpo
    const den=Q.rot(gt,[1,0,0]); for(const m of BRAZO){ const lw=Q.rot(Q.inv(gt),V.n(V.r(q[m.c],q[m.h]))), da=dobla(lw,m.s), fl=Q.rot(Q.inv(gt),V.r(q[m.m],q[m.c])), fx=V.s(fl,lw,-V.p(fl,lw)), lf=V.l(fx), w0=lf>.004?Math.atan2(V.p(fx,da[1]),V.p(fx,da[0])):.4, w1=this.codo[m.L]===undefined?w0:this.codo[m.L]+lim(giroA(w0-this.codo[m.L])*(1-Math.exp(-dt*(3+27*lim(lf/.13)))),-dt*8,dt*8); this.codo[m.L]=lim(giroA(w1),GIRO[0]-.1,GIRO[1]+.1); const fc=Q.rot(gt,V.s(V.k(da[0],Math.cos(w1)),da[1],Math.sin(w1))); const e=V.n(V.r(q[m.m],q[m.c])); let f=V.n(V.s(e,YY,-.22)), n=V.s(V.s(V.k(den,-m.s),YY,-.45),fp,-.15); n=V.s(n,fp,-sua((Math.abs(V.p(V.n(n),f))-.70)/.25)); const gm=this.gm[m.L]=this.gm[m.L]?Q.mez(this.gm[m.L],c.giroMano(m.L,f,n),1-Math.exp(-dt*14)):c.giroMano(m.L,f,n); c.alcanza('brazo'+m.L,q[m.m],V.k(fc,-1),gm,.6,1); this.mano(p,c,m); }
    // los dedos no entran al piso: la mano se levanta lo que falte
    for(const m of BRAZO){ const h=I['mano'+m.L]; if(c.oculta.has(h)) continue; const w=c.P[h], y=Math.min(...DED.map(n=>c.punto(I[n+m.L],RE[I[n+m.L]])[1])); if(y<.030){ const f=Q.rot(c.G[h],LEJES.palma[m.L].f), ej=V.x(f,YY), l=V.l(ej); if(l>.05) c.gira(h,Q.eje(V.k(ej,1/l),Math.min(1.1,Math.asin(lim((.034-y)/.13,0,.95))))); } }
    // la muneca de una persona no pasa de 68 grados
    for(const m of BRAZO){ const h=I['mano'+m.L]; if(!c.oculta.has(h)) C8.pq(p,h,tope(C8.gq(p,h),V.n(MIEM['brazo'+m.L].b),1.19,1.35)); } c.arma(p);
    // ninguna articulacion salta: tope de giro por cuadro
    const an=this.antes; if(an){ let mal=false; for(const [i,w] of LENTO){ const a=C8.gq(an,i),b=C8.gq(p,i),k=w*dt/(Q.angulo(Q.mul(b,Q.inv(a)))||1e-9); if(k<1){ pq(p,i,Q.mez(a,b,k)); mal=true; } } if(mal) c.arma(p); } this.antes=C8.copia(p,an||C8.nueva());
  }
  // la mano cae suelta; cerca del piso se acuesta en vez de atravesarlo
  mano(p,c,m){ const h=I['mano'+m.L], w=c.P[h], e=LEJES.palma[m.L], k=1-sua((w[1]-.05)/.13); if(k<=0||c.oculta.has(h)) return; const g0=c.G[h], f=Q.rot(g0,e.f), n=Q.rot(g0,e.p); let f1=[f[0],lim(f[1],-.12,.25),f[2]]; if(Math.hypot(f1[0],f1[2])<.15) f1=V.s(f1,Q.rot(c.G[I['antebrazo'+m.L]],[0,0,1]),.5); f1[1]=lim((.028-w[1])/.16,-.5,.35); const pa=this.palma[m.L]=n[1]>.60?1:n[1]<-.10?-1:this.palma[m.L]||(n[1]>.35?1:-1), n1=[n[0]*.25,pa,n[2]*.25]; let r=Q.mul(c.giroMano(m.L,f1,n1),Q.inv(g0)); if(r[3]<0) r=r.map(v=>-v); const a=Q.angulo(r); r=Q.mez(ID,r,k*Math.min(1,1.0/(a||1))); c.gira(h,r); }
}
raiz.CAIDA8={Caida,PT,UNE,RAD,etapa,CAIDA,SENTADO,N};
})(typeof window!=='undefined'?window:globalThis);
