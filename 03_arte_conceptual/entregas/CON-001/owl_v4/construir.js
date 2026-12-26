// CON-001 [PROPUESTA] Owl v4: la figura original del cuarto 5 con su mascara original, mas las mejoras de la v3: cuello, botas, capucha, sombras, noche y caras de sprite.
// Uso: node construir.js <cuarto5-buho-tres-formas.html> [salida.html]    El modelo mira a -Z, Y arriba; 18 bytes por voxel.
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const [,,entrada,salida=path.join(__dirname,'owl_v4.html')]=process.argv;
const AJ={ COLUMNAS:64, PLANA:48, S:.0635, Y0:1.486, CAPUCHA:1.07 };   // columnas de la cara en los sprites · escala y base de la mascara · cuanto crece la capucha
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),norm=v=>{const l=Math.hypot(...v)||1;return mul(v,1/l);},clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),suave=t=>{t=clamp(t);return t*t*(3-2*t);};
const DIR=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];

// ── leer y escribir voxeles ──
function leer(d){const g=[0,1,2].map(i=>[d.readFloatLE(i*8),d.readUInt32LE(i*8+4)]);let o=24;return g.map(([t,n])=>({t,v:Array.from({length:n},()=>{const v={p:[d.readUInt16LE(o)/20000-1,d.readUInt16LE(o+2)/20000-.1,d.readUInt16LE(o+4)/20000-1],n:[0,1,2].map(i=>d.readInt8(o+6+i)/127),c:[d[o+9],d[o+10],d[o+11]],ao:d[o+12],m:d[o+13],h1:d[o+14],h2:d[o+15],w:d[o+16],f:d[o+17]};o+=18;return v;})}));}
function escribir(G){const h=Buffer.alloc(24),R=[];G.forEach((g,i)=>{h.writeFloatLE(g.t,i*8);h.writeUInt32LE(g.v.length,i*8+4);for(const v of g.v){const b=Buffer.alloc(18);b.writeUInt16LE(Math.round((v.p[0]+1)*20000),0);b.writeUInt16LE(Math.round((v.p[1]+.1)*20000),2);b.writeUInt16LE(Math.round((v.p[2]+1)*20000),4);v.n.forEach((x,k)=>b.writeInt8(Math.round(clamp(x,-1,1)*127),6+k));v.c.forEach((x,k)=>b[9+k]=clamp(Math.round(x),0,255));b[12]=v.ao;b[13]=v.m;b[14]=v.h1;b[15]=v.h2;b[16]=v.w;b[17]=v.f;R.push(b);}});return Buffer.concat([h,...R]);}

// ── mascara: la original, cubo por cubo. Esta curvada: cada columna tiene su propia profundidad, fuera de la cuadricula, y por eso
// al girar la cabeza se veia a traves de las rendijas. Se rellena hacia atras, en cada columna, hasta pasar el escalon del vecino ──
const LADOS4=[[1,0],[-1,0],[0,1],[0,-1]];
function mascara(vieja,t){const p0=vieja[0].p,F=new Map(),L=[];for(const v of vieja){const i=[0,1].map(e=>Math.round((v.p[e]-p0[e])/t)),k=i.join();if(!F.has(k))F.set(k,{i,V:[]});F.get(k).V.push(v);}
  for(const c of F.values()){c.V.sort((m,n)=>m.p[2]-n.p[2]);c.z=c.V[0].p[2];}
  for(const c of F.values()){let hasta=c.z+t;for(const [a,b] of [...LADOS4,[1,1],[1,-1],[-1,1],[-1,-1]]){const o=F.get((c.i[0]+a)+','+(c.i[1]+b));if(o)hasta=Math.max(hasta,o.z+t*1.5);}
    const pon=(v,z)=>L.push({...v,p:[v.p[0],v.p[1],z],i:[...c.i,Math.round(z/t)]});let z=c.z;for(;z<hasta+t*.01;z+=t){const v=c.V.reduce((m,n)=>Math.abs(n.p[2]-z)<Math.abs(m.p[2]-z)?n:m);pon(Math.abs(v.p[2]-z)<t*.75?v:c.V[0],z);}
    for(const v of c.V)if(v.p[2]>z-t*.5)pon(v,v.p[2]);}
  return {t,v:L};}
// una cara se quita solo si lo de al lado la tapa completa
function carasMascara(L,t){const C=new Map(),k=(a,b)=>a+','+b;for(const v of L){const q=k(v.i[0],v.i[1]);if(!C.has(q))C.set(q,[]);C.get(q).push(v.p[2]);}const e=t*.02,tapa=(Z,z)=>!!Z&&Z.some(o=>o<=z+e&&o>z-t+e)&&Z.some(o=>o>=z-e&&o<z+t-e);
  return L.filter(v=>{const z=v.p[2],yo=C.get(k(v.i[0],v.i[1]));v.f=0;LADOS4.forEach(([a,b],n)=>{if(!tapa(C.get(k(v.i[0]+a,v.i[1]+b)),z))v.f|=1<<n;});if(!yo.some(o=>Math.abs(o-z-t)<e))v.f|=16;if(!yo.some(o=>Math.abs(o-z+t)<e))v.f|=32;return v.f;});}
const caras=(L,hay)=>L.filter(v=>{v.f=0;DIR.forEach((d,b)=>{if(!hay(add(v.i,d)))v.f|=1<<b;});return v.f;});
// lo que se saldria por la tela de la capucha se quita, igual de los dos lados
function recorta(M,tela){const paso=.012,B=new Map();for(const v of tela){if(v.p[1]<1.76||Math.abs(v.p[0])<.04)continue;const k=Math.round(v.p[1]/paso)+','+Math.round(v.p[2]/paso);B.set(k,Math.min(B.get(k)??9,Math.abs(v.p[0])));}
  const fuera=new Set();for(const v of M.v){if(v.p[1]<1.765)continue;let m=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)m=Math.min(m,B.get((Math.round(v.p[1]/paso)+a)+','+(Math.round(v.p[2]/paso)+b))??9);if(Math.abs(v.p[0])>m-.009)fuera.add(Math.abs(Math.round(v.p[0]/M.t*2))+','+v.i[1]+','+v.i[2]);}
  M.v=M.v.filter(v=>!fuera.has(Math.abs(Math.round(v.p[0]/M.t*2))+','+v.i[1]+','+v.i[2]));return fuera.size;}

// ── cuello: un tubo de tela por dentro, que pasa de seguir al pecho a seguir a la cabeza ──
function tubo(t){const L=new Map();for(let y=1.44;y<=1.64;y+=t*.5)for(let a=0;a<360;a+=1.5){const s=Math.sin(a*Math.PI/180),c=Math.cos(a*Math.PI/180),z=.036-.112*c;if(c>0&&y>1.545-.02*c)continue;   // al frente queda bajo: el negro de debajo de la mascara no se tapa
    const i=[s*(y<1.56?.142:.130),y,z].map(v=>Math.floor(v/t)),k=i.join();if(L.has(k))continue;const w=suave((y-1.45)/.16);L.set(k,{i,p:i.map(v=>(v+.5)*t),n:norm([s,.1,-c]),c:y>1.55?[7,7,8]:[27,27,29],ao:150,m:y>1.55?6:0,h1:w>.5?2:1,h2:w>.5?1:2,w:Math.round(Math.max(w,1-w)*255)});}
  return caras([...L.values()],i=>L.has(i.join()));}

// ── capucha: crece un poco sobre el cuello; el forro que asomaba en el borde pasa a ser dobladillo ──
function capucha(L,t){const orilla=new Map(),k=v=>Math.round(v.p[1]/t)+','+Math.sign(v.p[0]);
  for(const v of L)if((v.m===0||v.m===6)&&v.p[1]>1.56&&v.p[2]<.02)orilla.set(k(v),Math.min(orilla.get(k(v))??9,v.p[2]));
  for(const v of L)if(v.m===6&&v.p[1]>1.56&&v.p[1]<1.85&&Math.abs(v.p[0])>.05){const d=(v.p[2]-(orilla.get(k(v))??9))/.05;if(d<1){v.m=0;const g=5+29*(1-suave(d))**1.5;v.c=[g,g,g*1.05];}}   // de tela a negro, sin dientes
  {const i=v=>v.p.map(x=>Math.floor(x/t+1e-6)),tela=new Set(L.filter(v=>v.m===0&&v.p[1]>1.55).map(v=>i(v).join())),centro=[0,1.68,.03];       // puntitos: forro a la vista por un hueco de la tela
    for(const v of L){if(v.m!==6||v.p[1]<1.57)continue;const d=norm(sub(v.p,centro));if(d[2]<-.45||!DIR.some((q,b)=>v.f>>b&1&&q[0]*d[0]+q[1]*d[1]+q[2]*d[2]>.45))continue;let tapado=false;const nuca=v.p[2]>0&&v.p[1]<1.78;for(let h=.5;h<=5&&!tapado&&!nuca;h+=.5)tapado=tela.has(add(v.p,mul(d,h*t)).map(x=>Math.floor(x/t+1e-6)).join());if(!tapado){v.m=0;v.c=[33,33,35];v.copia=1;}}
    const K=new Map(L.filter(v=>v.m===0&&v.p[1]>1.57).map(v=>[i(v).join(),v])),todo=new Set(L.map(v=>i(v).join()));
    for(let vez=0;vez<2;vez++)for(const [k,v] of [...K])for(const d of DIR){const c=add(i(v),d),q=c.join();if(K.has(q)||todo.has(q))continue;const ve=DIR.map(e=>K.get(add(c,e).join())).filter(Boolean);if(ve.length<4)continue;const n={...v,p:c.map(x=>(x+.5)*t),f:63};K.set(q,n);L.push(n);}
    // lo que era forro miraba hacia adentro y se veia como puntos en la nuca: copia direccion y luz de la tela vecina
    for(const v of L){const c0=norm(sub(v.p,centro));if(v.m!==0||v.p[1]<1.57||!(v.copia||v.n[0]*c0[0]+v.n[1]*c0[1]+v.n[2]*c0[2]<-.2&&v.p[2]>.02))continue;const c=i(v);let n=[0,0,0],ao=0,q=0;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)for(let e=-3;e<=3;e++){const o=K.get([c[0]+a,c[1]+b,c[2]+e].join());if(!o||o.copia||o.n[0]*c0[0]+o.n[1]*c0[1]+o.n[2]*c0[2]<.2)continue;n=add(n,o.n);ao+=o.ao;q++;}if(q){v.n=norm(n);v.ao=Math.round(ao/q);}}}
  // al crecer 7 % los cubos se separaban y se veia el negro de adentro: la capucha crecida se vuelve a armar en la cuadricula exacta
  const crece=v=>{const w=v.h1===2?v.w/255:v.h2===2?1-v.w/255:0;return (v.m===0||v.m===6)&&w>.3&&v.p[1]>1.54;},G=AJ.CAPUCHA,kY=y=>1+(G-1)*suave((y-1.54)/.08),cel=q=>q.map(x=>Math.floor(x/t+1e-6)),V=new Map(L.filter(crece).map(v=>[cel(v.p).join(),v]));
  const antes=c=>{const q=c.map(x=>(x+.5)*t),y=1.54+(q[1]-1.54)/G,k=kY(y);return cel([q[0]/k,y,q[2]<0?q[2]:.02+(q[2]-.02)/k]);};
  const N=new Map(),rango=[0,1,2].map(e=>{const X=[...V.values()].map(v=>v.p[e]);return [Math.floor(Math.min(...X)*(e===1?1:G*1.02)/t)-2,Math.ceil(Math.max(...X)*G*1.02/t)+2];});
  for(let x=rango[0][0];x<=rango[0][1];x++)for(let y=rango[1][0];y<=rango[1][1];y++)for(let z=rango[2][0];z<=rango[2][1];z++){const c=[x,y,z],s=antes(c),v=V.get(s.join());if(v)N.set(c.join(),{c,s,v});}
  const nueva=[];for(const {c,s,v} of N.values()){let f=0;DIR.forEach((d,q)=>{const k=add(c,d);if(N.has(k.join()))return;const o=sub(antes(k),s);if(o.every((x,e)=>x===d[e])&&!(v.f>>q&1))return;f|=1<<q;});if(f)nueva.push({...v,p:c.map(x=>(x+.5)*t),f});}
  return [...L.filter(v=>!crece(v)),...nueva];}
// ── capa: es de doble pared y todas las normales miraban afuera; la de adentro se voltea para poder distinguirla ──
const FORRO=+process.env.FORRO||170;   // luz minima del forro de la capa: si es negro, salpica de puntos el pliegue del frente
const CARAS=+(process.env.CARAS??1.05);
function forro(L,t){const cel=v=>v.p.map(x=>Math.floor(x/t+1e-6)),C=L.filter(v=>v.m===0&&v.p[1]<1.05),K=new Set(C.map(v=>cel(v).join()));
  for(const v of C){if(v.ao>=110)continue;const ao=v.ao;v.ao=Math.max(ao,FORRO);const l=Math.hypot(v.p[0],v.p[2])||1,e=[v.p[0]/l,0,v.p[2]/l],yo=cel(v).join();let tapado=false;for(let h=1;h*t<=.05&&!tapado;h+=.5){const k=cel({p:add(v.p,mul(e,h*t))}).join();tapado=k!==yo&&K.has(k);}if(tapado){v.n=[-v.n[0],v.n[1],-v.n[2]];v.dentro=1;}}
  // al estirarse la tela se separan los cubos y hacen falta las caras de lado que el modelo borraba: sin ellas se veia el piso junto al talon
  for(const v of C)if(!v.dentro&&v.p[1]<CARAS)v.f|=1|2;   // solo las de los costados: la tela se estira hacia adelante y atras
  return L;}
// ── pantalon: por encima del ruedo (.25) siempre va tapado; ahi se adelgaza hacia el hueso para que no atraviese la capa al caminar ──
const MUSLO=+(process.env.MUSLO??.72);   // de aqui para arriba el pantalon nunca se ve: se quita y compensa las caras que gana la capa
const PIERNA=+process.env.PIERNA||.5;
function pantalon(L){const eje=y=>y>.505?[.104-.012*(y-.505)/.425,-.012+.012*(y-.505)/.425]:[.112-.008*(y-.095)/.41,.022-.034*(y-.095)/.41];
  for(const v of L){if(v.m!==1||v.p[1]<.31)continue;const k=1-(1-PIERNA)*suave((v.p[1]-.31)/.12),[x,z]=eje(v.p[1]),l=Math.sign(v.p[0])||1;v.p=[l*x+(v.p[0]-l*x)*k,v.p[1],z+(v.p[2]-z)*k];}
  return L.filter(v=>v.m!==1||v.p[1]<MUSLO);}
// ── botas: mismo cuero y misma forma, macizas; suela nueva pegada a la huella ──
function botas(todos,t){const quedan=todos.filter(v=>v.m!==2&&v.m!==3),nuevas=[];
  for(const lado of [1,-1]){const cel=v=>v.p.map(x=>Math.floor(x/t+1e-6)),B=todos.filter(v=>v.m===2&&v.p[0]*lado>0),K=new Map(B.map(v=>[cel(v).join(),v]));if(!B.length)continue;
    const I=B.map(cel),mi=[0,1,2].map(e=>Math.min(...I.map(i=>i[e]))),ma=[0,1,2].map(e=>Math.max(...I.map(i=>i[e])));let S=new Set();
    for(let y=mi[1];y<=ma[1];y++)for(let x=mi[0];x<=ma[0];x++)for(let z=mi[2];z<=ma[2];z++){const toca=(e,s)=>{const p=[x,y,z];for(let q=0;q<60;q++){if(K.has(p.join()))return true;p[e]+=s;if(p[e]<mi[e]||p[e]>ma[e])return false;}};if(toca(0,1)&&toca(0,-1)&&toca(2,1)&&toca(2,-1))S.add([x,y,z].join());}
    // quita bultos y tapa huecos de un cubito
    const cuenta=(x,y,z)=>{let n=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++)if(S.has([x+a,b?clamp(y+b,mi[1],ma[1]):y,z+c].join()))n++;return n;};
    for(let r=0;r<2;r++){const N=new Set();for(let y=mi[1];y<=ma[1];y++)for(let x=mi[0]-1;x<=ma[0]+1;x++)for(let z=mi[2]-1;z<=ma[2]+1;z++)if(cuenta(x,y,z)>13)N.add([x,y,z].join());S=N;}
    for(let y=mi[1];y<=ma[1];y++)for(let x=mi[0];x<=ma[0];x++)for(let z=mi[2];z<=ma[2];z++){const h=(a,b,c)=>S.has([x+a,y+b,z+c].join())&&S.has([x-a,y-b,z-c].join());if(!S.has([x,y,z].join())&&h(1,0,0)+h(0,1,0)+h(0,0,1)>=2)S.add([x,y,z].join());}
    // huella: lo que ocupa la bota en sus capas de abajo
    const H=new Set();for(const k of S){const [x,y,z]=k.split(',').map(Number);if(y<=mi[1]+Math.round(.024/t))H.add(x+','+z);}
    const zs=[...H].map(k=>+k.split(',')[1]),z0=Math.min(...zs),largo=Math.max(...zs)-z0+1,capas=mi[1],mat=new Map();for(const k of S)mat.set(k,2);
    for(let y=0;y<capas;y++)for(const k of H){const z=(+k.split(',')[1]-z0)/largo;   // 0 punta · 1 talon
      if(y===0&&capas>1&&z<.05)continue;   // la punta despega un poco
      const [x,zz]=k.split(',');mat.set([x,y,zz].join(),y===capas-1?4:3);}
    // el cuero conserva hacia donde miraba: en una pared delgada el calculo por volumen sale al reves y brilla gris
    const deCuero=i=>{let n=[0,0,0];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){const v=K.get([i[0]+a,i[1]+b,i[2]+c].join());if(v)n=add(n,mul(v.n,1/(1+a*a+b*b+c*c)));}return Math.hypot(...n)>.05?n:null;};
    const L=[];for(const [k,m] of mat){const i=k.split(',').map(Number);let n=[0,0,0];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)if(mat.has([i[0]+a,i[1]+b,i[2]+c].join()))n=sub(n,[a,b,c]);
      const r=((Math.sin(i[0]*12.9+i[1]*78.2+i[2]*37.7)*43758.5)%1+1)%1,viejo=K.get(k);if(m===2)n=deCuero(i)||n;L.push({i,p:i.map(v=>(v+.5)*t),n:norm(n),c:m===2?(viejo?.c||[36,33,31]):m===4?[45+r*4,40+r*4,35+r*4]:[20,20,21],ao:m===2?(viejo?.ao||200):m===4?225:170,m:m===4?2:m,h1:lado>0?11:12,h2:lado>0?9:10,w:m===2&&viejo?viejo.w:255});}
    nuevas.push(...caras(L,i=>mat.has(i.join())));}
  return [...quedan,...nuevas];}

let t=fs.readFileSync(entrada,'utf8');const bin=t.match(/const CUERPO=\{fino:"([^"]+)",\s*medio:"([^"]+)"/).slice(1).map(b=>leer(zlib.gunzipSync(Buffer.from(b,'base64'))));
const vieja=bin[0][2].v.filter(v=>v.m===5),tela=capucha(bin[0][0].v.filter(v=>v.m===0||v.m===6).map(v=>({...v})),bin[0][0].t);let quitados=0;
const M=mascara(vieja,bin[0][2].t);quitados=recorta(M,tela);M.v=carasMascara(M.v,M.t);
const nuevos=bin.map(G=>{const cuerpo=[...forro(capucha(pantalon(botas(G[0].v,G[0].t)),G[0].t),G[0].t),...tubo(G[0].t)].sort((a,b)=>b.p[1]-a.p[1]),ojos=G[2].v.filter(v=>v.m===8);return [{t:G[0].t,v:cuerpo},{t:G[2].t,v:ojos},M];});   // grupos: cuerpo, negro de los ojos, mascara
const cambia=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(n+' veces: '+a.slice(0,70));t=t.replace(a,()=>b);};
const b64=G=>zlib.gzipSync(escribir(G),{level:9}).toString('base64');
t=t.replace(/const CUERPO=\{fino:"[^"]+",\s*medio:"[^"]+"/,()=>`const CUERPO={fino:"${b64(nuevos[0])}",medio:"${b64(nuevos[1])}"`).replace(/const ATLAS=\[[^\]]*\];/,'const ATLAS=[];');
cambia('ATLAS.length?cargarAtlas():0]); sincronizar();','ATLAS.length?cargarAtlas():0]); if(!ATLAS.length) hornearAtlas(); sincronizar();');   // los sprites se fotografian del modelo nuevo
const CRECE=process.env.CRECE||'30.',ANCHO=process.env.ANCHO||'2.6';   // cuanto engorda el cubo donde la tela se estira · que tan ancho reparte el empuje
cambia('smoothstep(2.6*r,0.,per)','smoothstep('+ANCHO+'*r,0.,per)');
// la luz de la tela gira con el estiron: antes la capa se movia pero seguia iluminada como en reposo
cambia('vec3 empuja(','vec3 NT; bool SOM=false; vec3 empuja(');cambia('const VS_SOM_BUHO=HUESOS_GL+`out float vW; void main(){','const VS_SOM_BUHO=HUESOS_GL+`out float vW; void main(){ SOM=true;');cambia('p.xz+=e*.5*(t+sqrt(t*t+.0016))*w; return p;','float F=.5*(t+sqrt(t*t+.0016)), x=clamp(1.-per/('+ANCHO+'*r),0.,1.); NT.xz+=F*6.*x*(1.-x)/('+ANCHO+'*r)*sign(q.x*e.y-q.y*e.x)*vec2(e.y,-e.x)*dot(NT.xz,e); p.xz+=e*F*w; return p;');
cambia('vec3 lugar(mat4 M){','vec3 lugar(mat4 M){ NT=normal;');cambia('(uForma?normal:aCara)','(uForma?NT:aCara)');cambia('mat3(uSitio)*mat3(M)*normal;','mat3(uSitio)*mat3(M)*NT;');
cambia('uPierna[i+1].xyz,uPierna[i].w);','uPierna[i+1].xyz,uPierna[i].w-(dot(normal.xz,e)<0.?.024:0.));');   // la pared interior de la capa no se aplasta contra la de afuera
cambia('gr+=min(length(p-p0)*13.,2.6)*','gr+=min(length(p-p1)*'+CRECE+',dot(normal.xz,e)<0.?.5:2.6)*');   // ni sus cubos crecen hasta atravesarla
// la capa se empuja con una recta de cadera a talon, que la estira como carpa; la rodilla doblada se salia de esa recta y la atravesaba.
// Debajo del talon el empuje se cortaba de golpe y rasgaba la tela: ahora se apaga poco a poco (.3 en vez de .8).
// Se conserva la carpa y se suma un empuje mas delgado que si dobla en la rodilla; debajo de ella la tela cuelga
const RODILLA=process.env.RODILLA||'.03';
cambia('uniform vec4 uPierna[4];','uniform vec4 uPierna[6];');cambia('vec3 empuja(vec3 p,vec2 e,vec3 a,vec3 b,float R){','vec3 empuja(vec3 p,vec2 e,vec3 a,vec3 b,float R,float cae){');cambia('r=R*R-y*y*.8;','r=R*R-y*y*(y<0.?cae:.8);');
cambia('for(int i=0;i<4;i+=2){ p=empuja(p,e,uPierna[i].xyz,uPierna[i+1].xyz,uPierna[i].w-(dot(normal.xz,e)<0.?.024:0.));','for(int i=0;i<6;i+=3){ float den=dot(normal.xz,e)<0.?.024:0.; p=empuja(p,e,uPierna[i].xyz,uPierna[i+2].xyz,uPierna[i].w-den,.3); p=empuja(p,e,uPierna[i].xyz,uPierna[i+1].xyz,'+RODILLA+'-den,.25); p=empuja(p,e,uPierna[i+1].xyz,uPierna[i+2].xyz,'+RODILLA+'-den,.3);');
cambia('uPierna:{ value:Array.from({length:4}','uPierna:{ value:Array.from({length:6}');cambia('[llevar(m[7+L],J[7+L]),','[llevar(m[7+L],J[7+L]),llevar(m[9+L],J[9+L]),');cambia('set(...p,i%2?.1:.125)','set(...p,.125)');
cambia('if(position.y<1.05) for(int i','vec3 p1=p; if(position.y<1.05) for(int i');cambia('smoothstep(1.05,.95,position.y); } }','smoothstep(1.05,.95,position.y); } if(SOM) gr=max(gr,2.2); else if(dot(normal.xz,e)<0.) gr*=1.-smoothstep(.004,.02,length(p-p1)); float sube=smoothstep(1.05,.88,position.y); p=mix(p1,p,sube); NT=normalize(mix(normal,NT,sube)); }');   // donde la pierna estira la tela, el forro quedaba en el mismo lugar que la capa y se mezclaban; para la sombra (SOM) se conserva, o se cuela la luz
cambia('smoothstep(1.68,1.60,position.y);','smoothstep(1.68,1.60,position.y)*float(m==0);');          // solo la tela engorda: ni mascara ni forro
// sombra de contacto: una suave del cuerpo y una por bota, que se borra cuando el pie se levanta
cambia('new Float32Array((MAX_AG+16)*4)','new Float32Array((MAX_AG*3+40)*4)');
cambia('const VS_PIE=`in vec4 iPie; out vec2 q; void main(){','const VS_PIE=`in vec4 iPie0; out vec2 q; flat out float vF; void main(){ vec4 iPie=vec4(iPie0.xyz,fract(iPie0.w)); vF=floor(iPie0.w)/10.;');
cambia("g.setAttribute('iPie',","g.setAttribute('iPie0',");cambia('gPie.attributes.iPie,','gPie.attributes.iPie0,');
cambia('in vec2 q; out vec4 sale; void main(){ float r=dot(q,q); sale=vec4(vec3(1.-.6*','in vec2 q; flat in float vF; out vec4 sale; void main(){ float r=dot(q,q); sale=vec4(vec3(1.-vF*');
cambia('...todos.map(a=>[...a.pos,.40])','...todos.flatMap(piesDe)');cambia('[...b.c.pos,.48]','[...b.c.pos,6.48]');cambia('PREMIOS.map(q=>[...q,.30])]','PREMIOS.map(q=>[...q,6.30])]');
cambia('function posar(u,b){','function piesDe(b){ const M=Buho.pose(b), e=Buho.ESCALA, c=Math.cos(b.giro), s=Math.sin(b.giro), P=[[b.pos[0],b.pos[1],b.pos[2],3.36]]; for(const L of [0,1]){ const m=M[11+L], x=L?-.114:.114, z=-.045, q=[0,1,2].map(i=>(m[i]*x+m[8+i]*z+m[12+i])*e), f=Math.round(8*Math.max(0,1-q[1]/.11)); if(f>0) P.push([b.pos[0]+q[0]*c-q[2]*s,b.pos[1],b.pos[2]+q[0]*s+q[2]*c,f+.15]); } return P; }\nfunction posar(u,b){');

const CLARA=+process.env.CLARA||4;   // cuanto se aclara de dia la mascara plana (1 = como el original)
const PINTA=+process.env.PINTA||.60;   // que tan clara va la mascara en la version plana (la original: .60)
// ── la cara de los sprites: el sprite tiene pixeles de 8,3 mm (la mascara daria 23 columnas); la cara se hornea aparte, con un pixel por columna: 48 la plana, 64 la de relieve ──
const TOPE=.84*(AJ.Y0+5.64*AJ.S),cara=(N,W,H,sube)=>{const px=388/N/100*AJ.S*.84;return {W,H,px,y0:TOPE-sube*px};},CP=cara(AJ.PLANA,192,128,96),CR=cara(AJ.COLUMNAS,256,172,128);
cambia('let v=0,f=0;\n  for(const [t,cu] of G) for(let i=0;','let v=0,f=0; const cortes=[];\n  for(const [t,cu] of G) for(let i=(cortes.push(f),0);');
cambia('cuerpoB[cual]={ vox,','cuerpoB[cual]={ cortes, vox,');
cambia('let rtAtlas; function hornearAtlas(){',`const rtCaras=[]; function hornearCara(i,W,A,px,y0,mascara){ rtCaras[i]?.dispose(); const rtCara=rtCaras[i]=new THREE.WebGLRenderTarget(W*LADOS,A*FILAS_A,{ minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter, depthBuffer:true }); const e=new THREE.Scene(), u=unir(), c=new THREE.OrthographicCamera(-W*px/2,W*px/2,y0+A*px,y0,.1,6), m=hacer(VS_ATLAS,FS_ATLAS.replace('layout(location=1) out vec4 b;','vec4 b;').replace(/\\}$/,i?' if(vMat==5) a.rgb=vec3(n.xy*.5+.5,vColor.g); }':' if(vMat==5) a.rgb*=sqrt(${PINTA}*(.30+1.15*pow(max(dot(n,normalize(vec3(-.45,.75,.55))),0.),1.2))); }'),{},u), F=cuerpoB.fino.g, sin=new THREE.BufferGeometry();
  for(const k in F.attributes) sin.setAttribute(k,F.attributes[k]); sin.setIndex(F.index); const Y=F.attributes.position.array; let nc=0; while(nc*12<Y.length&&Y[nc*12+1]>1.25) nc++; sin.setDrawRange(0,nc*6); const ojos=new THREE.BufferGeometry(); for(const k in F.attributes) ojos.setAttribute(k,F.attributes[k]); ojos.setIndex(F.index); ojos.setDrawRange(cuerpoB.fino.cortes[1],cuerpoB.fino.cortes[2]-cuerpoB.fino.cortes[1]); malla(ojos,m,e); if(!mascara){ mascara=new THREE.BufferGeometry(); for(const k in F.attributes) mascara.setAttribute(k,F.attributes[k]); mascara.setIndex(F.index); mascara.setDrawRange(cuerpoB.fino.cortes[2],F.index.count-cuerpoB.fino.cortes[2]); } malla(sin,m,e); malla(mascara,m,e); c.position.z=3; c.updateMatrixWorld();
  render.setClearColor(0,0); render.setRenderTarget(rtCara); render.clear(); for(let f=0;f<FILAS_A;f++) for(let k=0;k<LADOS;k++){ posar(u,poseAtlas(f,k)); rtCara.viewport.set(k*W,f*A,W,A); render.setRenderTarget(rtCara); render.render(e,c); gl.finish(); } render.setClearColor(0,1); render.setRenderTarget(null); U[i?'uCaraR':'uCara'].value=rtCara.texture; }
const poseAtlas=(f,k)=>{ const b=Buho.crear(); b.pos=[0,0,0]; b.t=0; b.giro=k*2*Math.PI/LADOS+Math.PI; if(f<PASOS){ b.marcha=1; b.fase=(f+.5)/PASOS; b.cz=.10; } else [b.cab_giro,b.cab_ladeo]=CABEZAS[f-PASOS]; return b; };
let rtAtlas; function hornearAtlas(){`);
cambia('const b=Buho.crear(); b.pos=[0,0,0]; b.t=0; b.giro=k*2*Math.PI/LADOS+Math.PI; if(f<PASOS){ b.marcha=1; b.fase=(f+.5)/PASOS; b.cz=.10; } else [b.cab_giro,b.cab_ladeo]=CABEZAS[f-PASOS]; posar(u,b); rtAtlas','posar(u,poseAtlas(f,k)); rtAtlas');
cambia('U.uAtlasA.value=rtAtlas.textures[0]; U.uAtlasB.value=rtAtlas.textures[1]; }','U.uAtlasA.value=rtAtlas.textures[0]; U.uAtlasB.value=rtAtlas.textures[1]; hornearCara(0,'+[CP.W,CP.H,CP.px,CP.y0]+'); hornearCara(1,'+[CR.W,CR.H,CR.px,CR.y0]+'); }');
// cuatro muestras por pixel de pantalla: de cerca se ven las 48 columnas, de lejos se promedian y no hormiguean
cambia('uniform bool uRetro;\n  void main(){',`uniform bool uRetro; uniform sampler2D uCara,uCaraR;
  void main(){ vec2 gC=vUV*vec2(${'${LADOS}.,${FILAS_A}.'}),celda=floor(gC),mC=(gC-celda)*vec2(${'${TAM[0]},${TAM[1]}'}),dC=fwidth(gC)*vec2(${'${TAM[0]},${TAM[1]}'}); mC-=vec2(${'${TAM[0]/2}'},.10);`);
cambia('if(mat==5) pinta*=.60; if(uRetro)',`vec3 LP=vE+focos(vPos,vec3(0.),2,vCentro), LM=enPlana(LP); if(mat==5) pinta*=${PINTA};
      if(!uRetro){ vec3 suma=vec3(0.); float cara=mat==5||mat==8?1.:0.; for(int i=0;i<4;i++){ vec2 t=(mC+dC*(vec2(float(i&1),float(i>>1))*.5-.25)-vec2(${-CP.W/2*CP.px},${CP.y0}))/vec2(${CP.W*CP.px},${CP.H*CP.px}); if(t!=clamp(t,vec2(.001),vec2(.999))){ cara=-9.; break; } vec4 k=textureLod(uCara,(celda+t)/vec2(${'${LADOS}.,${FILAS_A}.'}),0.); int mk=int((k.a-.5)*32.+.5); vec3 bk=k.rgb*k.rgb; if(k.a<.4||mk==8){ suma+=vec3(.0006); cara+=float(mk==8); } else if(mk==5){ suma+=bk*LM; cara+=1.; } else suma+=bk*(mat==5?.6:pinta)*LP*(.35+.65*r.a); }
        if(cara>0.){ sale=vec4(suma*.25,1.); gl_FragDepth=gl_FragCoord.z; return; } }
      if(uRetro)`);
cambia('gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.); sale=',`gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.);
      if(!uRetro){ vec3 bM=vec3(0.),bT=vec3(0.),nM=vec3(0.); float cM=0.,cO=0.,cT=0.; bool dentro=true; for(int i=0;i<4;i++){ vec2 t=(mC+dC*(vec2(float(i&1),float(i>>1))*.5-.25)-vec2(${-CR.W/2*CR.px},${CR.y0}))/vec2(${CR.W*CR.px},${CR.H*CR.px}); if(t!=clamp(t,vec2(.001),vec2(.999))){ dentro=false; break; } vec4 k=textureLod(uCaraR,(celda+t)/vec2(${'${LADOS}.,${FILAS_A}.'}),0.); int mk=int((k.a-.5)*32.+.5); if(k.a<.4||mk==8) cO+=1.; else if(mk==5){ vec3 l=vec3(k.rg*2.-1.,0.); l.z=sqrt(max(1.-dot(l.xy,l.xy),0.)); nM+=der*l.x+vec3(0.,l.y,0.)+vHacia*l.z; bM+=vec3(k.b*k.b); cM+=1.; } else { bT+=k.rgb*k.rgb; cT+=1.; } }
        if(dentro&&(cM>0.||mat==5||mat==8)){ vec3 c=vec3(.0006)*cO; if(cM>0.){ nM=normalize(nM); c+=cM*piel(p,nM,bM/cM,1.,5,deSondas(p,nM),true,vCentro); } if(cT>0.) c+=cT*piel(p,n,bT/cT,mat==5||mat==8?.5:r.a,mat==5||mat==8?6:mat,deSondas(p,n),true,vCentro); sale=vec4(c*.25,1.); return; } }
      sale=`);
cambia('*(vE+focos(vPos,vec3(0.),2,vCentro))*(.35+.65*r.a),1.);','*(mat==5?LM:LP)*(.35+.65*r.a),1.);');

// ── de noche ──
// L apaga el cuarto (parpadea y muere); la mascara no brilla de golpe: sube despacio, como cuando el ojo se acostumbra. M cambia cuanto
cambia('uniform vec3 uSondaO,uSondaP,uSondaN;','uniform vec3 uSondaO,uSondaP,uSondaN; uniform float uAmbiente;');
cambia('vec3(u,(b+z1)/T),0.).rgb,f); }','vec3(u,(b+z1)/T),0.).rgb,f)*uAmbiente; }');
cambia('uniform sampler2D uMapa; uniform float uMapaE;','uniform sampler2D uMapa; uniform float uMapaE,uAmbiente;');
cambia('if(vMat==7){ sale=vec4(vTono,1.); return; } if(vMat==8){ sale=vec4(vTono*(uPrende.x+.02),1.); return; }','if(vMat==7){ sale=vec4(vTono*uAmbiente,1.); return; } if(vMat==8){ sale=vec4(vTono*(uPrende.x+.02*uAmbiente),1.); return; }');
cambia('E=E*E*uMapaE;','E=E*E*uMapaE*uAmbiente;');
// el piso de luz: raiz de la suma de cuadrados. Con luz de verdad casi no pesa; sin ella, es lo que queda
cambia('const PIEL_GL=LUZ_GL+SONDAS_GL+`','const PIEL_GL=LUZ_GL+SONDAS_GL+`uniform float uMascara; vec3 enPlana(vec3 L){ L*='+CLARA.toFixed(2)+'; L=sqrt(L*L+uMascara*uMascara*2.25); return L/(1.+max(max(L.r,max(L.g,L.b))-1.1,0.)*.8); }\n');
cambia('float nv=max(dot(n,V),0.);','float nv=clamp(dot(n,V),0.,1.);');   // por seguridad: pow() no admite negativos si el redondeo pasa de 1
cambia('if(mascara){ vec3 r=reflect(-V,n);','if(mascara){ float f=uMascara*(.45+.95*pow(max(dot(n,normalize(V+vec3(0.,1.1,0.))),0.),2.)); D=sqrt(D*D+f*f); float fuerte=1./(1.+max(max(D.r,max(D.g,D.b))-.75,0.)*1.1); D*=fuerte; S*=fuerte; vec3 r=reflect(-V,n);');   // de noche la luz viene de arriba: asi se leen ceño, pico y pomulos. «fuerte» solo frena la luz muy alta: la linterna de cerca no la quema
cambia('uMapa:{value:null},','uMapa:{value:null}, uCara:{value:null}, uCaraR:{value:null}, uAmbiente:{value:1}, uMascara:{value:0},');
cambia('forma:true, retro:false };\nconst $=',`forma:true, retro:false, noche:false, brillo:2 };
const BRILLOS=[['apagada',0],['tenue',.09],['media',.22],['fuerte',.50]], NOCHE=.035, apagon={ t:9, luz:1, brasa:0 };
function anochecer(dt){ const a=apagon; a.t+=dt; const p=calmado?Math.max(0,1-a.t/.8):a.t<.07?.15:a.t<.16?.8:a.t<.24?.1:a.t<.31?.45:0; a.luz=OPC.noche?p:calmado?Math.min(1,a.t/.8):Math.min(1,a.t/.25); const meta=OPC.noche&&a.t>.35?1:0; a.brasa+=(meta-a.brasa)*(1-Math.exp(-dt/(meta?.8:.12))); if(!OPC.noche&&a.brasa<.002) a.brasa=0; U.uAmbiente.value=NOCHE+(1-NOCHE)*a.luz; U.uMascara.value=BRILLOS[OPC.brillo][1]*a.brasa; }
const $=`);
cambia('U.uPrende.value.set(OPC.ventilador?1:0,OPC.lampara?1:0);','const luz=apagon.luz; U.uPrende.value.set(OPC.ventilador?luz:0,OPC.lampara?luz:0);');
cambia('uFocoP.value[f.i].set(...f.pos,encendido?1:0)','uFocoP.value[f.i].set(...f.pos,+encendido)');
cambia('fl=OPC.lampara?1:0;','fl=OPC.lampara?luz:0;');
cambia('apuntar(focos[0],OPC.ventilador);','apuntar(focos[0],OPC.ventilador?luz:0);');
cambia('for(const f of focos){ if(!OPC[f.id]) continue;','for(const f of focos){ if(!OPC[f.id]||U.uFocoP.value[f.i].w<=0) continue;');
cambia('colocar(prueba?1:acumulado/PASO,dt); preparar(tMundo);','colocar(prueba?1:acumulado/PASO,dt); anochecer(dt); preparar(tMundo);');
cambia('linterna:false, mapas:false }, PRUEBAS=','linterna:false, mapas:false, noche:false }, PRUEBAS=');
cambia("const FILAS=[['Digit5'","const FILAS=[['KeyL','noche','Luces apagadas'],['Digit5'");
cambia('const cambiar=k=>{ if(!prueba) OPC[k]=!OPC[k];',"const cambiar=k=>{ if(!prueba){ OPC[k]=!OPC[k]; if(k==='noche') apagon.t=0; }");
cambia('<label><b>V</b> Detalle del vóxel','<label><b>M</b> Máscara de noche <button id="briB" type="button" style="margin:0"></button></label><label><b>V</b> Detalle del vóxel');
cambia("$('voxB').textContent=DETALLES[OPC.detalle]; }","$('voxB').textContent=DETALLES[OPC.detalle]; $('briB').textContent=BRILLOS[OPC.brillo][0]; }\nfunction otroBrillo(){ if(!prueba) OPC.brillo=(OPC.brillo+1)%BRILLOS.length; sincronizar(); }");
cambia("$('modB').addEventListener(","$('briB').addEventListener('click',()=>{ $('briB').blur(); otroBrillo(); }); $('modB').addEventListener(");
cambia("else if(e.code==='KeyV') otroVox();","else if(e.code==='KeyV') otroVox(); else if(e.code==='KeyM') otroBrillo();");
cambia('window.CUARTO5={ buhos,','window.CUARTO5={ U, apagon, BRILLOS, cara(i=0){ const rtCara=rtCaras[i], w=rtCara.width,h=rtCara.height,b=new Uint8Array(w*h*4); render.readRenderTargetPixels(rtCara,0,0,w,h,b); return { w, h, b }; }, buhos,');
cambia('<title>Cuarto 5: el búho en tres formas</title>','<title>Owl v4 [PROPUESTA] en tres formas</title>');cambia('<h1>Cuarto 5: el búho en tres formas</h1>','<h1>Owl v4 [PROPUESTA]</h1>');
fs.writeFileSync(salida,t);
console.log('mascara',AJ.COLUMNAS,'columnas y',AJ.PLANA,'la plana ·',M.v.length,'voxeles de',(M.t*840).toFixed(1),'mm · recortados junto a la capucha',quitados,'| pared interior',nuevos.map(g=>g[0].v.filter(v=>v.dentro).length).join('/'),'| fino',nuevos[0].map(g=>g.v.length).join('+'),'(antes',bin[0].map(g=>g.v.length).join('+')+')','| medio',nuevos[1].map(g=>g.v.length).join('+'),'|',(t.length/1e6).toFixed(1),'MB');
