const REPO=require('path').resolve(__dirname,'../../../../..').replace(/\\/g,'/'), AQUI=require('path').resolve(__dirname,'..').replace(/\\/g,'/');
// arma pasillo_paso9.html y juego9.js desde el paso 8. Cada cambio debe caer exactamente una vez
const fs=require('fs'), D=REPO+'/07_diseno_de_niveles/entregas/NIV-017/demo_pasillo/';
let s=fs.readFileSync(D+'pasillo_paso8.html','utf8'); const CR=s.includes('\r\n'); s=s.replace(/\r\n/g,'\n');
const c=(a,b,n=1)=>{ const k=s.split(a).length-1; if(k!==n) throw new Error(k+' veces: '+a.slice(0,90)); s=s.split(a).join(b); };
c('· paso 8 [PROPUESTA]</title>','· paso 9 [PROPUESTA]</title>'); c('<script src="juego8.js"></script>','<script src="juego9.js"></script>');
// ── medidas ──
c("const HUECO=[                                                       // x0,z0,x1,z1, piso, techo, nombre, tono",
"// paso 9: la mitad derecha de la isla se abre y queda el cruce. CR = sus muros; lo que estaba colgado ahi se mudo al muro x=20.9\nconst CR=[20.9,3.2,29.1,7];\nconst HUECO=[                                                       // x0,z0,x1,z1, piso, techo, nombre, tono");
c("[-7,-2,-.2,6,0,2.8,'Cuarto de guardias',5]);","[-7,-2,-.2,6,0,2.8,'Cuarto de guardias',5],\n  [...CR,0,3.2,'Cruce',0],[31.5,6.2,32.7,8.4,0,NIC,'Nicho del cruce',1]);");
c("[2.6,7.2,12.7,15.5,20.6,28.05,33.5]","[2.6,7.2,12.7,15.5,20.6,29.1,33.5]"); c("[7.2,12,16,20.5,24.3,28.4]","[7.2,12,16,20.5,24.3,29.1]");
c("for(const a of [4,29.1]) MARCO.push([a,5.1-ANCHO/2,a+2.4,5.1+ANCHO/2,'z']);","MARCO.push([4,5.1-ANCHO/2,6.4,5.1+ANCHO/2,'z'],[CR[0],CR[1],CR[2],CR[1]+ANCHO,'z'],[CR[0],CR[3]-ANCHO,CR[2],CR[3],'z']);   // las dos vigas largas cargan lo que cargaba el muro");
c("[4,7.6,4.5,9.1,2.0,'rec'],[31,3.7,31.5,4.8,2.0,'rec']]:[];","[4,7.6,4.5,9.1,2.0,'rec'],[31,3.7,31.5,4.8,2.0,'rec'],\n [25.4,2.2,27,3.3,1.1,'car'],[25,5.5,26.6,6.6,1.1,'bat'],[29.7,5.2,30.9,6.2,1.1,'caj'],[23,3.9,23.7,6.1,2.2,'isl'],[27.6,3.9,28.3,5.6,2.2,'isl']]:[];   // el cruce");
c("const te=e==='x'&&z0===0?3.2:2.8,","const te=e==='x'&&z0===0||x0===CR[0]?3.2:2.8,");
// el piso del nicho nuevo es como el de los otros
c("des=id>0&&id<4;","des=id>0&&id<4||HUECO[id][6]==='Nicho del cruce';");
// ── bastidor: ahora tambien suelto, con dos caras ──
c("const bastidor=(o,s,sd)=>{ const m=s>0?o[1]:o[3],B=enMuro('z',m,s),Z=w=>m+s*w;","// eje 'x': suelto y a lo largo de z, media profundidad por cara. n = cuerpos, a_ = ancho de cada uno\nconst bastidor=(o,s,sd,eje='z')=>{ const L=eje==='x', m=L?(o[0]+o[2])/2:s>0?o[1]:o[3], f_=L?(o[2]-o[0])/2/.582:1, B0=enMuro(eje,m,s), B=(a,b,w,d,e,v,g)=>B0(a,b,w*f_,d,e,v*f_,g), Z=w=>m+s*w*f_, n=Math.round((L?o[3]-o[1]:3)/.58), a_=(L?o[3]-o[1]:3)/n, cable=(P,...r)=>cable_(L?P.map(p=>[p[2],p[1],p[0]]):P,...r); if(L) o=[o[1],0,o[3]];");
c("for(let r_=0;r_<=5;r_++){ const x=mez(o[0],o[2],r_/5)","for(let r_=0;r_<=n;r_++){ const x=mez(o[0],o[2],r_/n)"); c("if(r_===0||r_===5)","if(r_===0||r_===n)");
c("for(let k=0;k<5;k++){ const a=o[0]+.6*k+.04,b=a+.52;","for(let k=0;k<n;k++){ const a=o[0]+a_*k+.04,b=a+a_-.08;");
c("for(let k=0;k<4;k++){ const x=o[0]+.6*(k+.5)+.1; cable([[x,2.2,Z(.3)]","if(L){ if(s>0) for(let k=0;k<n;k++){ const x=o[0]+a_*(k+.5); cable([[x,2.2,m-.05+.03*k],[x,2.33,m-.05+.03*k],[x+.03,YD+.05,m-.08+.04*k]],.022,CB([0,5,0,2][k]),6); } } else for(let k=0;k<4;k++){ const x=o[0]+.6*(k+.5)+.1; cable([[x,2.2,Z(.3)]");
c("const cable=(P,r,m,n=6,k=4)=>tubo(suave(P,k),r,m,n);","const cable_=(P,r,m,n=6,k=4)=>tubo(suave(P,k),r,m,n), cable=cable_;");
// ── cajas de equipo sobre tarima ──
c("for(const o of OBJ){ const n=o[1]===0||o[1]===7;",`// cajas de equipo sobre tarima: 1.2 x 1.0 x 1.1 m
const cajas=o=>{ const [x0,z0,x1,z1]=o; for(let i=0;i<5;i++) bloq(x0,.10,z0+.01+i*.2,x1,.125,z0+.17+i*.2,i%2?'madera':'maderaO'); for(const x of [x0,(x0+x1)/2-.05,x1-.1]) bloq(x,0,z0+.02,x+.1,.10,z1-.02,'maderaO');
 const caja=(a,y,c_,b,t,d,m,m2)=>{ bloq(a+.012,y+.012,c_+.012,b-.012,t-.012,d-.012,m); for(const q of [[a,b],[b,a]]) for(const w of [[c_,d],[d,c_]]){ const p=q[0]<q[1]?.03:-.03,e=w[0]<w[1]?.03:-.03; bloq(q[0],y,w[0],q[0]+p,t,w[0]+e,m2); } for(const h of [y,t-.03]) for(const w of [c_,d-.03]) bloq(a,h,w,b,h+.03,w+.03,m2); for(const h of [y,t-.03]) for(const q of [a,b-.03]) bloq(q,h,c_,q+.03,h+.03,d,m2); };
 caja(x0+.02,.125,z0+.03,x1-.02,.70,z1-.03,'gabC','aceroO'); caja(x0+.02,.70,z0+.03,x0+.74,1.10,z1-.03,'gab','aceroO'); bloq(x0+.80,.70,z0+.10,x1-.05,1.02,z0+.62,'carton'); bloq(x0+.955,1.02,z0+.10,x0+1.0,1.023,z0+.62,'papel'); rollo(x0+.98,.70,z0+.80,.13,'c0','y');
 for(const [s,z] of [[-1,z0+.042],[1,z1-.042]]){ const B=enMuro('z',z,s); for(const u of [x0+.22,x1-.34]) { B(u,.40,0,u+.12,.47,.014,'negro'); B(u+.015,.43,.014,u+.105,.45,.024,'acero'); } B(x0+.46,.36,0,x0+.72,.50,.003,'papelV'); B(x0+.48,.47,.003,x0+.68,.48,.004,'hueco'); B(x0+.48,.43,.003,x0+.62,.44,.004,'hueco'); B(x0+.30,.86,0,x0+.46,.95,.003,'papel'); B(x0+.32,.92,.003,x0+.43,.927,.004,'hueco'); for(const u of [x0+.12,x0+.58]) B(u,.80,0,u+.06,.86,.012,'acero'); }
 for(const [s,x] of [[-1,x0+.032],[1,x1-.032]]){ const B=enMuro('x',x,s); B(z0+.36,.44,0,z0+.64,.52,.012,'negro'); B(z0+.40,.49,.012,z0+.60,.505,.022,'acero'); } };
const rollo=(x,y,z,r,c,e)=>{ for(let k=0;k<4;k++){ const P=[]; for(let i=0;i<=18;i++){ const a=i/18*2*Math.PI,q=r*(1+.10*azar(k,i%18,x)-.05*k); P.push(e==='y'?[x+q*Math.cos(a),y+.012+k*.014,z+q*Math.sin(a)]:[x+q*Math.cos(a),y+q*Math.sin(a)*1.12,z+(k-1.5)*.016]); } tubo(P,.009,c,5); } };
for(const o of OBJ){ const n=o[1]===0||o[1]===7||o[1]===5.5; if(o[5]==='caj') cajas(o); if(o[5]==='isl') for(const s of [-1,1]) bastidor(o,s,o[0]+s,'x');`);
c("const rollo=(x,y,z,r,c,e)=>{ for(let k=0;k<4;k++){ const P=[]; for(let i=0;i<=18;i++){ const a=i/18*2*Math.PI,q=r*(1+.10*azar(k,i%18,x)-.05*k); P.push(e==='y'?[x+q*Math.cos(a),y+.012+k*.014,z+q*Math.sin(a)]:[x+q*Math.cos(a),y+q*Math.sin(a)*1.12,z+(k-1.5)*.016]); } tubo(P,.009,c,5); } };\nrollo(7.7","rollo(7.7");
c("if(o[5]==='bat') bateria(o,n?1:-1,o[0]<12?1:0);","if(o[5]==='bat') bateria(o,n?1:-1,o[0]===25?2:o[0]<12?1:0);");
// ── charolas: una sobre cada bastidor del cruce ──
c("for(const x of [5.2,30.3]) charola('z',x,2.95,8.1,YD,2.8,3,5);\nfor(const x of [5.2,30.3])","for(const x of [5.2,30.3]) charola('z',x,2.95,8.1,YD,2.8,3,5); for(const x of [23.35,27.95]) charola('z',x,2.95,8.1,YD,3.2,x>25?2:4,5);\nfor(const x of [5.2,23.35,27.95,30.3])");
// ── lo que colgaba de los muros que se abrieron ──
c("[3.2,-1,24.2,25.6,.75,2.0,1],",""); c("tablero_('z',m,s,u0,u1,y0,y1,2.6,t);","tablero_('z',m,s,u0,u1,y0,y1,2.6,t);\ntablero_('x',CR[0],1,4.35,5.75,.75,2.0,3.18,1);");
c("[3.2,-1,27.0,2.35,'gotera',.6],",""); c("[3.2,-1,21.6,1.72,'hoja2',.21],",""); c("[7,1,26.4,1.95,'tapon',.45],","");
c("calca('z',3.2-.142,-1,24.55,1.15,'rayo',.17);",""); c("calca('x',4.477,1,7.95,.62,'etiq',.22);","calca('x',4.477,1,7.95,.62,'etiq',.22); calca('x',CR[0]+.142,1,4.72,1.15,'rayo',.17); calca('x',CR[0],1,6.25,1.72,'hoja2',.21); calca('x',CR[0],1,3.95,2.5,'gotera',.6); calca('x',CR[0],1,6.3,2.3,'tapon',.36);");
c("[18.2,2.0,'talla',1.4]]","[18.2,2.0,'talla',1.4],[25.4,4.5,'talla',1.3],[22.2,5.2,'mancha',1.0],[27.2,6.4,'mancha',.9],[29.4,3.9,'talla',1.2]]");
// ── nichos: el nuevo se abre hacia un lado ──
c("for(const [x0,x1,m,s,f] of [[8,12,-1.2,1,0],[23,27,-1.2,1,0],[16,20,4.6,-1,3.2]]){ const B=enMuro('z',m,s),C=enMuro('z',f,s); for(const [u,y] of [[.5,.30],[.5,.95],[2.9,.62]]){","for(const [x0,x1,m,s,f,eje='z'] of [[8,12,-1.2,1,0],[23,27,-1.2,1,0],[16,20,4.6,-1,3.2],[6.2,8.4,32.7,-1,31.5,'x']]){ const B=enMuro(eje,m,s),C=enMuro(eje,f,s),L=eje==='x',np=L?2:4,ap=(x1-x0-.12)/np-.03; for(const [u,y] of L?[[.5,.30],[.5,.95]]:[[.5,.30],[.5,.95],[2.9,.62]]){");
c("B(x0+2.94,.0,.01,x0+2.97,.62,.035,'galv'); for(const [u,k] of [[1.5,0],[1.62,1],[2.3,2],[2.38,4]]) cable([[x0+u,1.4,m+s*.05],[x0+u+.02,1.0,m+s*.05],[x0+u+.12,.6,m+s*.06],[x0+u+.32,.38+.08*k,m+s*.07]],","if(!L) B(x0+2.94,.0,.01,x0+2.97,.62,.035,'galv'); for(const [u,k] of L?[[1.3,0],[1.42,1],[1.5,2]]:[[1.5,0],[1.62,1],[2.3,2],[2.38,4]]) cable([[x0+u,1.4,m+s*.05],[x0+u+.02,1.0,m+s*.05],[x0+u+.12,.6,m+s*.06],[x0+u+.32,.38+.08*k,m+s*.07]].map(p=>L?[p[2],p[1],p[0]]:p),");
c("for(let i=0;i<4;i++){ const a=x0+.06+i*.98; C(a,1.62,0,a+.94,2.66,.02,'tapa'); C(a+.05,1.67,.02,a+.89,2.61,.026,'tapa'); for(const [p,q] of [[.03,1.64],[.89,1.64],[.03,2.62],[.89,2.62],[.46,1.64],[.46,2.62]])","for(let i=0;i<np;i++){ const w=L?ap:.94,a=x0+.06+i*(L?ap+.04:.98); C(a,1.62,0,a+w,2.66,.02,'tapa'); C(a+.05,1.67,.02,a+w-.05,2.61,.026,'tapa'); for(const [p,q] of [[.03,1.64],[w-.05,1.64],[.03,2.62],[w-.05,2.62],[w/2-.01,1.64],[w/2-.01,2.62]])");
c("if(i===1) for(let j=0;j<9;j++) C(a+.2,1.95+j*.05,.026,a+.74,","if(i===1) for(let j=0;j<9;j++) C(a+.2,1.95+j*.05,.026,a+w-.2,");
// ── luz fria del cruce ──
c("[30.3,2.38,7.4,.20]])","[30.3,2.38,7.4,.20],[25.4,2.72,5.0,.40]])");
c("via.forEach(([x,z],i)=>FU.push(","for(const x of [21.8,24.4,25.6,26.8,28.8]) for(const z of [4.2,5.2]) via.push([x,z]); via.forEach(([x,z],i)=>FU.push(");
c("for(const [x,z] of [[4.60,8.35],[30.90,4.25]])","for(const [x,z0,z1] of [[22.86,3.9,6.1],[23.84,3.9,6.1],[27.46,3.9,5.6],[28.44,3.9,5.6]]) for(let i=0;i<8;i++) FU.push([[x,.4+1.5*azar(i,x,2),mez(z0,z1,azar(i,x))],[.16,.62,.58].map(v=>v*.07/8),1,[0,0,0],.06]); for(const [x,z] of [[4.60,8.35],[30.90,4.25]])");
// ── camaras: tres ──
c("CAM=[{p:[35.6,2.70,.30],te:3.2,g:-75*GR,m:13*GR,b:15*GR,t:0},{p:[31.2,2.40,8.45],te:2.8,g:-93*GR,m:9*GR,b:14*GR,t:2.6}]","CAM=[{p:[35.6,2.70,.30],te:3.2,g:-80*GR,m:14*GR,b:14*GR,t:0},{p:[31.2,2.40,9.10],te:2.8,g:-116*GR,m:14*GR,b:14*GR,t:2.6},{p:[4.75,2.40,8.95],te:2.8,g:110*GR,m:14*GR,b:20*GR,t:5.2}]");
c("LK=6+k; B(-.161","LK=k<2?6+k:13; B(-.161"); c("GRUPO.push({ini,n:V.length/20-ini,k}); });","GRUPO.push({ini,n:V.length/20-ini,k:k<2?k:6}); });");
c("GRUPO.push({ini,n:V.length/20-ini,k:4+q}); }","GRUPO.push({ini,n:V.length/20-ini,k:4+q}); }");
c("const M=g.k<2?MC[g.k]:IDEN.slice();","const M=g.k<2?MC[g.k]:g.k===6?MC[2]:IDEN.slice();"); c("if(g.k>3) M[14]=","if(g.k===4||g.k===5) M[14]=");
c("uniform mat4 uCM[2]; uniform vec4 uCP[2],uCD[2]; uniform highp sampler2DShadow uC0,uC1;","uniform mat4 uCM[3]; uniform vec4 uCP[3],uCD[3]; uniform highp sampler2DShadow uC0,uC1,uC2;"); c("for(int i=0;i<2;i++){ if(uCP[i].w<.001)","for(int i=0;i<3;i++){ if(uCP[i].w<.001)"); c("v+=i==0?texture(uC0,u):texture(uC1,u);","v+=i==0?texture(uC0,u):i==1?texture(uC1,u):texture(uC2,u);");
c("const TCS=[0,1].map(","const TCS=CAM.map("); c("[TCS[1].t],[VC?TC:PTX]]","[TCS[1].t],[VC?TC:PTX],[TCS[2].t]]"); c("'uC0','uC1','uPt'][i]","'uC0','uC1','uPt','uC2'][i]"); c("[...MCS[0],...MCS[1]]","MCS.flatMap(m=>[...m])");
c("uLi[12]","uLi[13]",2); c("uniform vec3 uCa[2];","uniform vec3 uCa[3];"); c("pc=uCa[int(-aC.w-5.5)];","pc=uCa[aC.w<-12.5?2:int(-aC.w-5.5)];"); c("Math.min(1,EN.a)*.85,.30];","Math.min(1,EN.a)*.85,.30,luzCam(CAM[2],tt+1.7)];");
c("TOPE=[[-15,75],[-80,40]]","TOPE=[[-10,80],[-70,50],[-30,75]]");
c("CAM[1].off=!CAM[1].off; AVC=[CAM[1].off?'Una sola cámara':'Dos cámaras',1.8];","const n=CAM.filter(c=>!c.off).length%3+1; CAM.forEach((c,k)=>c.off=k>=n); AVC=[['Una sola cámara','Dos cámaras','Tres cámaras'][n-1],1.8];");
c("una o dos cámaras","una, dos o tres cámaras");
// ── vistas ──
c("[8.6,-.7,.85,1]]:","[8.6,-.7,.85,1],[21.4,1.5,.86]]:"); c("/^Digit([1-6])$/","/^Digit([1-7])$/"); c("'pararte cerca del punto de cada vista de pasillo_vistas.png'","'pararte cerca del punto de cada vista de pasillo_vistas.png · 7: el cruce'");

// ── lampara propia del cruce y costados claros de los bastidores sueltos ──
c("LAMP=[[3.15,1.6],[14.9,1.6],[25,1.6],[34.4,1.6]], FUER=[3.0,0,4.6,3.0]","LAMP=[[3.15,1.6],[14.9,1.6],[25,1.6],[34.4,1.6],[25.6,4.9]], FUER=[3.0,0,4.6,3.0,3.4]");
c("HALO.push([[x,y-.02,z],[1,.70,.40],y>3?1.1:.55,-k-1])","HALO.push([[x,y-.02,z],[1,.70,.40],y>3?1.1:.55,y>3?-k-1:-5])");
c("uLam[5]","uLam[6]"); c("uLt[5]","uLt[6]"); c("for(int i=0;i<5;i++){ float h=(uLam[i].y","for(int i=0;i<6;i++){ float h=(uLam[i].y",2);
c("if(o[5]==='isl') for(const s of [-1,1]) bastidor(o,s,o[0]+s,'x');","if(o[5]==='isl'){ for(const s of [-1,1]) bastidor(o,s,o[0]+s,'x'); for(const [z,s] of [[o[1],-1],[o[3],1]]){ const B=enMuro('z',z,s),a=o[0],b=o[2]; B(a+.01,.09,0,b-.01,2.11,.010,'gabC'); B(a+.05,.14,.010,b-.05,1.06,.016,'gab'); B(a+.05,1.12,.010,b-.05,2.06,.016,'gab'); B(a+.01,1.075,.010,b-.01,1.105,.013,'gabO'); tornillos(B,a+.05,.14,b-.05,1.06,.016); tornillos(B,a+.05,1.12,b-.05,2.06,.016); for(let i=0;i<8;i++) B(a+.14,.24+i*.035,.016,b-.14,.256+i*.035,.019,'hueco'); B(a+.12,1.86,.016,a+.34,1.98,.019,'papelV'); B(a+.14,1.94,.019,a+.31,1.952,.021,'hueco'); B(a+.14,1.90,.019,a+.27,1.91,.021,'hueco'); } }");

// ── rendimiento: vertices compartidos y solo los trozos que caen en pantalla, del mas cercano al mas lejano ──
c("F[f+10]=V[s+18]; F[f+11]=V[s+19]; }\n  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);",
`F[f+10]=V[s+18]; F[f+11]=V[s+19]; }
  // paso 9: los vertices repetidos se guardan una vez y lo fijo se reparte en trozos de 3 m
  const W=new Int32Array(A),TB=1<<21,TT=new Int32Array(TB).fill(-1),IX=new Uint32Array(NV); let nu=0; for(let k=0;k<NV;k++){ const f=k*12; let h=0; for(let i=0;i<12;i++) h=Math.imul(h^W[f+i],0x9E3779B1)^h>>>15; let p=(h>>>0)&TB-1; for(;;){ const t=TT[p]; if(t<0){ TT[p]=nu; if(nu!==k) W.copyWithin(nu*12,f,f+12); IX[k]=nu++; break; } let i=0,q=t*12; while(i<12&&W[q+i]===W[f+i]) i++; if(i===12){ IX[k]=t; break; } p=p+1&TB-1; } }
  const N0=GRUPO[0].ini,mapa=new Map(); for(let k=0;k<N0;k+=3){ const v=[0,1,2].map(i=>IX[k+i]*12),cx=(F[v[0]]+F[v[1]]+F[v[2]])/3,cz=(F[v[0]+2]+F[v[1]+2]+F[v[2]+2])/3,c=Math.floor(cx/3)*4+(cz<3.2?0:cz<7?1:2); let t=mapa.get(c); if(!t) mapa.set(c,t={T:[],a:[99,99,99],b:[-99,-99,-99]}); t.T.push(IX[k],IX[k+1],IX[k+2]); for(const q of v) for(let e=0;e<3;e++){ t.a[e]=Math.min(t.a[e],F[q+e]); t.b[e]=Math.max(t.b[e],F[q+e]); } }
  let at=0; for(const t of mapa.values()){ IX.set(t.T,at); TROZOS.push({ini:at,n:t.T.length,a:t.a,b:t.b}); at+=t.T.length; }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IX,gl.STATIC_DRAW); NUNI=nu;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(A,0,nu*48),gl.STATIC_DRAW);`);
c("const NV=V.length/20, vao=gl.createVertexArray();","const TROZOS=[]; let NUNI=0; const pinta9=(a,n)=>gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,a*4);\nconst fijo9=(M,o)=>{ const P=[]; for(const [e,s] of [[0,1],[0,-1],[1,1],[1,-1]]) P.push([0,1,2,3].map(i=>M[3+i*4]+s*M[e+i*4])); const L=[]; for(const t of TROZOS){ if(P.some(p=>p[0]*(p[0]>0?t.b[0]:t.a[0])+p[1]*(p[1]>0?t.b[1]:t.a[1])+p[2]*(p[2]>0?t.b[2]:t.a[2])+p[3]<0)) continue; let d=0; for(let e=0;e<3;e++) d+=Math.max(t.a[e]-o[e],0,o[e]-t.b[e])**2; L.push([d,t]); } L.sort((a,b)=>a[0]-b[0]); for(const [,t] of L) pinta9(t.ini,t.n); return L.length; };\nconst NV=V.length/20, vao=gl.createVertexArray();");
c("gl.drawArrays(gl.TRIANGLES,0,GRUPO[0].ini);","fijo9(Vm,o);"); c("gl.drawArrays(gl.TRIANGLES,g.ini,g.n);","pinta9(g.ini,g.n);"); c("gl.drawArrays(gl.TRIANGLES,NOP+6,NV-NOP-6);","pinta9(NOP+6,NV-NOP-6);"); c("gl.drawArrays(gl.TRIANGLES,NOP,6);","pinta9(NOP,6);");

// sombras sin gradiente: la tarjeta ya puede saltarse la camara o la linterna que no toca ese punto
c("v+=i==0?texture(uC0,u):i==1?texture(uC1,u):texture(uC2,u);","v+=i==0?textureLod(uC0,u,0.):i==1?textureLod(uC1,u,0.):textureLod(uC2,u,0.);");
c("v+=texture(uFS,vec3(c.xy+(vec2(float(k&1),float(k>>1))-.5)*1.6/1024.,c.z-.0006));","v+=textureLod(uFS,vec3(c.xy+(vec2(float(k&1),float(k>>1))-.5)*1.6/1024.,c.z-.0006),0.);");

// caras de espaldas: se orienta cada triangulo segun su normal y lo de atras ya no se pinta
c("  const N0=GRUPO[0].ini,mapa=new Map();","  for(let k=0;k<NOP;k+=3){ const [a,b,d]=[0,1,2].map(i=>k+i).map(i=>[V[i*20],V[i*20+1],V[i*20+2]]),n=X3(S3(b,a,-1),S3(d,a,-1)); if(n[0]*V[k*20+7]+n[1]*V[k*20+8]+n[2]*V[k*20+9]<0){ const t=IX[k]; IX[k]=IX[k+1]; IX[k+1]=t; } }\n  const N0=GRUPO[0].ini,mapa=new Map();");
c("fijo9(Vm,o);","gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); fijo9(Vm,o); gl.disable(gl.CULL_FACE);");

// los vertices se juntan en un arreglo compacto: seis veces menos memoria al cargar
c("const V=[], LS=[],","const V={d:new Float32Array(1<<21),length:0,push(...a){ if(this.length+a.length>this.d.length){ const n=new Float32Array(this.d.length*2); n.set(this.d); this.d=n; } this.d.set(a,this.length); this.length+=a.length; }}, LS=[],");
s=s.replace(/([^A-Za-z_.\d])V\[(s\+|i\*20|k\*20)/g,'$1V.d[$2');
c("V.length=LS.length=SO.length=LMF.length=0;","V.length=LS.length=SO.length=LMF.length=0; V.d=null;");
fs.writeFileSync(D+'pasillo_paso9.html',CR?s.replace(/\n/g,'\r\n'):s);
// ── reglas ──
s=fs.readFileSync(D+'juego8.js','utf8'); const CJ=s.includes('\r\n'); s=s.replace(/\r\n/g,'\n');
c('// NIV-017 paso 8 [PROPUESTA]. LAS REGLAS del pasillo: los tres guardias del plano v3','// NIV-017 paso 9 [PROPUESTA]. LAS REGLAS del pasillo con el cruce abierto: los tres guardias del plano v5');
c("{x:18,z:2.55,yaw:0}];","{x:18,z:2.55,yaw:0},{x:30.95,z:7.3,yaw:Math.PI/2}];");
c("G2 cuida la puerta del nivel uno · G3 recorre el desvio y se asoma a los dos cruces","G2 va de la puerta del nivel uno al cruce · G3 recorre el desvio");
c("g2=new Guardia({x:32.4,z:1.9,yaw:-Math.PI/2,ruta:[27.4,33],tarjeta:false})","g2=new Guardia({x:32.4,z:1.7,yaw:-Math.PI/2,ruta:[[33.2,1.7],[28,1.7],[27.35,3.55],[26.4,4.5],[24.5,4.7]],tarjeta:false})");
c("[23.9,8.65],[30.3,8.1],[30.3,3.3]]","[23.9,8.65],[29.2,8.35],[30.4,7.5]]");
fs.writeFileSync(D+'juego9.js',CJ?s.replace(/\n/g,'\r\n'):s);
console.log('ok');
