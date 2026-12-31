'use strict';
// NIV-017 paso 8 [PROPUESTA]. DIBUJA a los guardias: piel, cara, visor, luz del pasillo, sombra, arma suelta, chispas y manchas.
// Usa lo que ya hay en la pagina (gl, prog, FU, libreA, lim, sua, vao0, LINT, expB); no sabe nada de reglas ni de movimiento.
(()=>{
const D=window.GUARDIA8,C8=window.CUERPO8; if(!D||!C8){ console.error('faltan guardia8_datos.js o guardia8_cuerpo.js'); return; }
const {V,Q,I,bin}=C8, NB=C8.NB+1, TALLA=C8.TALLA;
const PR=prog(`layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec3 aC; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW;
uniform mat4 uV,uM,uB[${NB}]; uniform vec4 uTx; out vec3 vP,vN,vC,vQ; out vec2 vU;
void main(){ mat4 S=uB[aB.x]*aW.x+uB[aB.y]*aW.y+uB[aB.z]*aW.z+uB[aB.w]*aW.w; S=S/max(aW.x+aW.y+aW.z+aW.w,.001)*1.; vec4 w=uM*vec4((S*vec4(aP*.0001,1.)).xyz,1.); w.y=max(w.y,.003); vQ=aP*.0001; vP=w.xyz; vN=mat3(uM)*mat3(S)*aN; vC=aC*aC; vU=aU*uTx.xy+uTx.zw; gl_Position=uV*w; }`,
`in vec3 vP,vN,vC,vQ; in vec2 vU; uniform sampler2D uT; uniform float uParejo,uHay,uLuz,uAlfa,uBrillo,uAuto,uAlb,uFill,uBr,uKa,uKb,uFO; uniform vec3 uTinte; uniform vec3 uO,uColor,uSpec,uAmb,uFP,uFD,uLp[12],uLc[12]; out vec4 o;
vec3 aces(vec3 c){ c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(.4545*uBr)); }
float h3(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55); }
float rui(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z); }
void main(){ vec4 t=uHay>.5?texture(uT,vU):vec4(1.); vec3 base=t.rgb*uColor*vC; vec3 V=normalize(uO-vP), N=normalize(vN); if(dot(N,V)<0.) N=-N;
 float al=uAlfa<1.?uAlfa*mix(t.a,1.,uParejo):1.; base=mix(base,uTinte,uParejo*.55); if(uLuz>.5){ o=vec4(aces(base*1.1),al); return; }
 float mugre=rui(vQ*11.)*.65+rui(vQ*47.)*.35; base*=uAlb*mix(.68,1.12,mugre);
 vec3 E=uAmb, S=vec3(0.);
 for(int i=0;i<12;i++){ vec3 d=uLp[i]-vP; float q=dot(d,d); vec3 L=d*inversesqrt(max(q,1e-4)); float c=max((dot(N,L)+.18)/1.18,0.); vec3 e=uLc[i]/(q+.25); E+=e*c; if(uBrillo>0.) S+=e*pow(max(dot(N,normalize(L+V)),0.),uBrillo)*c; }
 if(uFO>.01){ vec3 d=uFP-vP; float l=length(d); vec3 L=d/l; float a=dot(-L,uFD); float co=smoothstep(.930,.952,a)+.05*smoothstep(.86,.95,a); vec3 e=vec3(1.,.93,.80)*uFO*co/(l*l*.42+.7); E+=e*max(dot(N,L),0.); S+=e*pow(max(dot(N,normalize(L+V)),0.),max(uBrillo,1.))*.3; }
 E+=vec3(.55,.62,.75)*uFill*(.35+.65*max(dot(N,V),0.));
 vec3 c=base*(E*1.15+uAuto)*mix(.55,1.,smoothstep(0.,1.15,vP.y))+S*uSpec*.8;
 float ha=1.-exp(-distance(uO,vP)*.014); c=mix(c,vec3(.0022,.0026,.0044)*uKb+vec3(.0018,.0011,.0005)*uKa,ha*.8);
 o=vec4(aces(c*1.35),al); }`);
const SOMBRA=prog(`uniform mat4 uV; uniform vec3 uP; uniform vec2 uR; out vec2 vQ; void main(){ int k=gl_VertexID%6; vec2 q=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); vQ=q; gl_Position=uV*vec4(uP.x+q.x*uR.x,uP.y,uP.z+q.y*uR.y,1.); }`,'in vec2 vQ; uniform float uAl; out vec4 o; void main(){ float r=length(vQ); if(r>1.) discard; o=vec4(0.,0.,0.,uAl*(1.-r)*(1.-r*.3)); }');
const RS=1.7, TS=256;
const SILUETA=prog(`layout(location=0) in vec3 aP; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW; uniform mat4 uM,uB[${NB}]; uniform vec3 uL,uC;
void main(){ mat4 S=uB[aB.x]*aW.x+uB[aB.y]*aW.y+uB[aB.z]*aW.z+uB[aB.w]*aW.w; S=S/max(aW.x+aW.y+aW.z+aW.w,.001); vec3 w=(uM*vec4((S*vec4(aP*.0001,1.)).xyz,1.)).xyz; float t=uL.y/max(uL.y-w.y,.5); vec3 f=uL+(w-uL)*t; gl_Position=vec4((f.xz-uC.xz)/${RS.toFixed(2)},0.,1.); }`,'out vec4 o; void main(){ o=vec4(1.); }');
const PISO=prog(`uniform mat4 uV; uniform vec3 uC; out vec2 vU; void main(){ int k=gl_VertexID%6; vec2 q=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); vU=q*.5+.5; gl_Position=uV*vec4(uC.x+q.x*${RS.toFixed(2)},.004,uC.z+q.y*${RS.toFixed(2)},1.); }`,
'in vec2 vU; uniform sampler2D uS; out vec4 o; void main(){ float s=0.; for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) s+=texture(uS,vU+vec2(i,j)*.0065).r; s/=25.; o=vec4(0.,0.,0.,s*.62*(1.-smoothstep(.35,.5,length(vU-.5)))); }');
const TXS=gl.createTexture(), FBS=gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,TXS); gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,TS,TS); for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,k,v); gl.activeTexture(gl.TEXTURE0);
{ const antes=gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER,FBS); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,TXS,0); gl.bindFramebuffer(gl.FRAMEBUFFER,antes); }

// ── mallas y texturas ──
const sube=(a,loc,n,tipo,norm,entero)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); if(entero) gl.vertexAttribIPointer(loc,n,tipo,0,0); else gl.vertexAttribPointer(loc,n,tipo,norm,0,0); };
const monta=(m,P,N,U,C,B,W,I)=>{ const v=gl.createVertexArray(); gl.bindVertexArray(v); sube(P,0,3,gl.SHORT,false); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,N,gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.BYTE,true,4,0); sube(U,2,2,gl.FLOAT,false); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,C,gl.STATIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3,3,gl.UNSIGNED_BYTE,true,4,0); sube(B,4,4,gl.UNSIGNED_BYTE,false,true); sube(W,5,4,gl.UNSIGNED_BYTE,true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW); gl.bindVertexArray(null); return {v,n:I.length,m}; };
const TEX=D.texturas.map(t=>({t,gl:null,img:null}));
const sube2d=(x,img)=>{ x.gl=gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,x.gl); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,x.t.volteo); gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); const w=x.t.repite?gl.REPEAT:gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w); gl.activeTexture(gl.TEXTURE0); };
for(const x of TEX){ const img=new Image(); img.onload=()=>sube2d(x,img); img.src=x.t.url; }
const GRUPOS=D.grupos.map(g=>monta(g.mat,bin(g.pos,Int16Array),bin(g.nor,Int8Array),bin(g.uv,Float32Array),bin(g.col,Uint8Array),bin(g.bi,Uint8Array),bin(g.bw,Uint8Array),bin(g.idx,Uint32Array)));
let LUCES=null; const junta=()=>{ const R=[]; for(const f of FU){ const u=R[R.length-1]; if(u&&u.cp===f[2]&&Math.hypot(f[0][0]-u.p[0],f[0][1]-u.p[1],f[0][2]-u.p[2])<.8){ for(let i=0;i<3;i++) u.c[i]+=f[1][i]; } else R.push({p:f[0].slice(),c:f[1].slice(),cp:f[2],n:f[3],su:f[4],ve:1}); } return R; };
const LP=new Float32Array(36), LC=new Float32Array(36), AMB=[0,0,0];
function alumbra(g,q,KA,KB,fal){ if(!LUCES) LUCES=junta(); if(!g.luzVe){ g.luzVe=new Float32Array(LUCES.length).fill(1); g.luzCu=0; } const mira=g.luzCu++%10===0, lista=[]; let il=-1; AMB[0]=AMB[1]=AMB[2]=0;   // luzVe: cada guardia recuerda que lamparas le dan
  for(const l of LUCES){ il++; const dx=q[0]-l.p[0],dy=q[1]-l.p[1],dz=q[2]-l.p[2],q2=dx*dx+dy*dy+dz*dz; if(q2>144) continue; const d=Math.sqrt(q2)||1; let e=1; const n=l.n; if(n&&(n[0]||n[1]||n[2])){ e=Math.max((n[0]*dx+n[1]*dy+n[2]*dz)/d,0); if(n[1]<-1.5){ const s=lim((dy/d+.15)/.7); e=.10+.90*s*s*(3-2*s); } } if(e<=0) continue; const k=(l.cp===1?KB:l.cp===2?KA*fal:KA)*e*(1-sua((d-10)/2)); if(mira) g.luzVe[il]=libreA(l.p,q)?1:.12; const w=(l.c[0]+l.c[1]+l.c[2])*k*g.luzVe[il]/(q2+l.su); if(w>0) lista.push([w,l,k*g.luzVe[il],q2]); }
  lista.sort((a,b)=>b[0]-a[0]); for(let i=0;i<12;i++){ const it=lista[i]; if(it){ const [,l,k]=it; LP.set(l.p,i*3); LC.set([l.c[0]*k,l.c[1]*k,l.c[2]*k],i*3); } else { LP.set([0,-99,0],i*3); LC.set([0,0,0],i*3); } }
  for(let i=12;i<lista.length;i++){ const [,l,k,q2]=lista[i]; for(let e=0;e<3;e++) AMB[e]+=l.c[e]*k/(q2+.25)*.3; } }


// ── la tarjeta: en el muslo izquierdo, bajo el faldon del abrigo ──
{ const b=I.musloL; let ex=0,n=0,sz=0; for(const g of D.grupos){ const P=bin(g.pos,Int16Array),B=bin(g.bi,Uint8Array),W=bin(g.bw,Uint8Array); for(let i=0;i<g.n;i++){ const y=P[i*3+1]/1e4; if(y<.60||y>.71) continue; let w=0; for(let k=0;k<4;k++) if(B[i*4+k]===b) w+=W[i*4+k]; if(w<200) continue; ex=Math.max(ex,P[i*3]/1e4); sz+=P[i*3+2]/1e4; n++; } }
  const c=document.createElement('canvas'); c.width=64; c.height=96; const g=c.getContext('2d'); g.fillStyle='#e9e7df'; g.fillRect(0,0,64,96); g.fillStyle='#2b4a7c'; g.fillRect(0,0,64,22); g.fillStyle='#b89a45'; g.fillRect(10,34,18,15); g.fillStyle='#3a3a40'; for(let i=0;i<4;i++) g.fillRect(10,60+i*8,44-i*6,3); g.fillStyle='#15161a'; g.fillRect(24,3,16,6);
  const x={t:{volteo:true,repite:false}}; TEX.push(x); sube2d(x,c); const nx=.86,nz=-.51,cx=ex+.012,cz=sz/(n||1)-.02,tx=-nz,tz=nx,an=.036,al=.052,cy=.655,P=[],N=[],U=[],C=[],B=[],W=[];
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){ const u=(i-.5)*2*an; P.push(Math.round((cx-tx*u)*1e4),Math.round((cy+(j-.5)*2*al)*1e4),Math.round((cz-tz*u)*1e4)); N.push(Math.round(nx*127),0,Math.round(nz*127),0); U.push(i,j); C.push(255,255,255,255); B.push(b,0,0,0); W.push(255,0,0,0); }
  C8.TARJETA=[cx,cy,cz]; GRUPOS.push(monta({nombre:'tarjeta',tex:TEX.length-1,color:[1,1,1],luz:false,brillo:40,spec:[.25,.25,.25],alfa:1},new Int16Array(P),new Int8Array(N),new Float32Array(U),new Uint8Array(C),new Uint8Array(B),new Uint8Array(W),new Uint32Array([0,1,2,0,2,3]))); }
// ── corte de la muneca: solo se ve si perdio esa mano ──
for(const L of ['R','L']){ const b=I['antebrazo'+L], w=C8.RE[I['mano'+L]], e=V.n(V.r(w,C8.RE[b])), u=V.n(V.x(e,[0,0,1])), v=V.x(e,u), P=[],N=[],U=[],C=[],B=[],W=[],X=[];
  const pon=(r,a,c)=>{ const n=V.n(V.s(V.s(V.k(u,Math.cos(a)*r),v,Math.sin(a)*r),e,.03)), p=V.s(V.s(V.s(w,u,Math.cos(a)*r),v,Math.sin(a)*r),e,-.012+.012*(1-r/.034)); P.push(...p.map(q=>Math.round(q*1e4))); N.push(...n.map(q=>Math.round(q*127)),0); U.push(0,0); C.push(...c,255); B.push(b,0,0,0); W.push(255,0,0,0); };
  pon(0,0,[205,185,165]); for(const [r,c] of [[.012,[190,165,145]],[.016,[120,14,12]],[.034,[70,8,8]]]) for(let i=0;i<10;i++) pon(r,i*Math.PI/5,c);
  for(let i=0;i<10;i++){ const j=(i+1)%10; X.push(0,1+i,1+j); for(const k of [0,10]) X.push(1+k+i,11+k+i,1+k+j,1+k+j,11+k+i,11+k+j); }
  GRUPOS.push(monta({nombre:'corte'+L,corte:I['mano'+L],tex:-1,color:[1,1,1],luz:false,brillo:60,spec:[.35,.1,.1],alfa:1},new Int16Array(P),new Int8Array(N),new Float32Array(U),new Uint8Array(C),new Uint8Array(B),new Uint8Array(W),new Uint32Array(X))); }

// ── aspecto: las piezas claras se apagan para no brillar mas que el pasillo ──
const ALB={exo:.68,arnes:.68,arma:.58,herraje:.6,banda:.7,lente:.85,tarjeta:.8}, LUZG=new Set(['led','acento']);
for(const g of GRUPOS){ const n=g.m.nombre; if(n==='acento') g.m.luz=false; if(n==='lente'){ g.m.alfa=.36; g.m.parejo=1; } }
const PIES=['pieR','pieL'].map(n=>({h:I[n],p:C8.RE[I[n]].slice()}));

// ── chispas, gotas, humo y manchas ──
const PTS=prog(`layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; uniform mat4 uV; uniform float uH; out vec4 vC; void main(){ gl_Position=uV*vec4(aP.xyz,1.); gl_PointSize=clamp(aP.w*uH/max(gl_Position.w,.1),1.,60.); vC=aC; }`,'in vec4 vC; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; o=vec4(vC.rgb*vC.a,vC.a)*(1.-r*r); }');
const MANCHA=prog(`uniform mat4 uV; uniform vec3 uP; uniform vec2 uR; out vec2 vQ; void main(){ int k=gl_VertexID%6; vec2 q=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); vQ=q; float c=cos(uR.y),s=sin(uR.y); gl_Position=uV*vec4(uP.x+(q.x*c-q.y*s)*uR.x,uP.y,uP.z+(q.x*s+q.y*c)*uR.x,1.); }`,'in vec2 vQ; uniform float uL; out vec4 o; void main(){ float a=atan(vQ.y,vQ.x),r=length(vQ)*(1.+.16*sin(a*3.+1.)+.10*sin(a*7.)); if(r>.95) discard; float b=1.-smoothstep(.80,.95,r); o=vec4(vec3(.055,.004,.004)*uL,.88)*b; }');
const MAXP=3000, PAR=[], MAN=[], bP=gl.createBuffer(), vP=gl.createVertexArray(); gl.bindVertexArray(vP); gl.bindBuffer(gl.ARRAY_BUFFER,bP); gl.bufferData(gl.ARRAY_BUFFER,MAXP*32,gl.DYNAMIC_DRAW); for(const [l,o] of [[0,0],[1,16]]){ gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o); } gl.bindVertexArray(null);
const TIPO={chispa:{c:[3.2,1.7,.55],a:1,t:[.14,.26],s:.0030,g:7,r:.35},gota:{c:[.16,.008,.008],a:1,t:[.8,.8],s:.016,g:9.8,r:0},humo:{c:[.10,.10,.11],a:.25,t:[.5,.6],s:.10,g:-.35,r:0}};
function suelta(tipo,p,d,n,f=1){ const T=TIPO[tipo], az=()=>Math.random()*2-1; for(let i=0;i<n&&PAR.length<400;i++) PAR.push({tipo,p:p.slice(),v:[d[0]*f*(.5+Math.random())+az()*f*.7,d[1]*f+Math.random()*f*.9,d[2]*f*(.5+Math.random())+az()*f*.7],t:0,d:T.t[0]+Math.random()*T.t[1]}); }
function mancha(x,z,r){ if(MAN.length>40) MAN.shift(); MAN.push({x,z,r,g:Math.random()*6.28}); }
// disparo: destello en la boca del arma y trazo que dura un instante
const TRAZO=[]; function traza(o,d,l){ TRAZO.push({o,d,l,t:0}); suelta('humo',o,V.k(d,.4),2,.3); }
function particulas(dt){ for(let i=TRAZO.length-1;i>=0;i--) if((TRAZO[i].t+=dt)>.075) TRAZO.splice(i,1); for(let i=PAR.length-1;i>=0;i--){ const q=PAR[i],T=TIPO[q.tipo]; q.t+=dt; q.v[1]-=T.g*dt; for(let e=0;e<3;e++) q.p[e]+=q.v[e]*dt; if(q.p[1]<.01){ if(q.tipo==='gota'){ mancha(q.p[0],q.p[2],.02+Math.random()*.045); q.t=9; } else { q.p[1]=.01; q.v[1]*=-T.r; q.v[0]*=.6; q.v[2]*=.6; } } if(q.t>q.d) PAR.splice(i,1); } }

// ── del guardia al mundo y de regreso ──
const modelo=g=>{ const c=Math.cos(g.yaw),n=Math.sin(g.yaw),k=TALLA; return new Float32Array([c*k,0,-n*k,0, 0,k,0,0, n*k,0,c*k,0, g.x,g.y||0,g.z,1]); };
const {alMundo,dirMundo,alGuardia,dirGuardia}=C8;

function sombra(s,g,M,HB){ const S=g.sol||(g.sol=[g.x,3.05,g.z+.25]), pel=alMundo(g,g.cuerpo.P[I.pelvis]), cx=pel[0],cz=pel[2];
  let w=0,x=0,z=0; for(let i=0;i<4;i++){ const q=(LC[i*3]+LC[i*3+1]+LC[i*3+2])/((LP[i*3]-cx)**2+(LP[i*3+2]-cz)**2+2); w+=q; x+=LP[i*3]*q; z+=LP[i*3+2]*q; }
  if(w>1e-6){ S[0]+=(cx+lim(x/w-cx,-1.4,1.4)-S[0])*.06; S[2]+=(cz+lim(z/w-cz,-1.2,1.2)-S[2])*.06; }
  const antes=gl.getParameter(gl.FRAMEBUFFER_BINDING), vp=gl.getParameter(gl.VIEWPORT), prof=gl.isEnabled(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FBS); gl.viewport(0,0,TS,TS); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(SILUETA.p); gl.uniformMatrix4fv(SILUETA.u('uM'),false,M); gl.uniformMatrix4fv(SILUETA.u('uB[0]'),false,HB); gl.uniform3fv(SILUETA.u('uL'),S); gl.uniform3f(SILUETA.u('uC'),cx,0,cz);
  for(const q of GRUPOS) if(q.m.alfa>=1&&!q.m.corte){ gl.bindVertexArray(q.v); gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER,antes); gl.viewport(vp[0],vp[1],vp[2],vp[3]); if(prof) gl.enable(gl.DEPTH_TEST);
  gl.bindVertexArray(vao0); gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2,-2);
  gl.useProgram(PISO.p); gl.uniformMatrix4fv(PISO.u('uV'),false,s.Vm); gl.uniform3f(PISO.u('uC'),cx,0,cz); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,TXS); gl.uniform1i(PISO.u('uS'),14); gl.drawArrays(gl.TRIANGLES,0,6);
  // contacto: oscurece justo debajo de cada pie y, si esta tirado, debajo del cuerpo
  gl.useProgram(SOMBRA.p); gl.uniformMatrix4fv(SOMBRA.u('uV'),false,s.Vm); const mota=(p,r,a)=>{ gl.uniform3f(SOMBRA.u('uP'),p[0],.008,p[2]); gl.uniform2f(SOMBRA.u('uR'),r,r); gl.uniform1f(SOMBRA.u('uAl'),a); gl.drawArrays(gl.TRIANGLES,0,6); };
  for(const f of PIES){ const q=g.cuerpo.punto(f.h,[f.p[0],0,f.p[2]+.06]), a=.75*(1-lim(q[1]/.16)); if(a>.02) mota(alMundo(g,q),.17,a); }
  for(const [n,r] of [['pelvis',.30],['pecho',.32],['cabeza',.20],['pantorrillaL',.16],['pantorrillaR',.16]]){ const q=g.cuerpo.P[I[n]], a=.62*(1-lim((q[1]-.14)/.22)); if(a>.02) mota(alMundo(g,q),r,a); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D,null); gl.activeTexture(gl.TEXTURE0); }

// g: {cuerpo,x,y,z,yaw, cara:'cerrado|medio|abierto|furia', tinte:[r,g,b], luz:[r,g,b], brilla:0..1, tarjeta:bool, acerca:0..1, laser}
function uno(s,g){ const HB=g.cuerpo.matrices(), M=modelo(g), pel=alMundo(g,g.cuerpo.P[I.pelvis]); alumbra(g,[pel[0],Math.max(.35,pel[1]+.25),pel[2]],s.KA,s.KB,s.LI[2]); sombra(s,g,M,HB);
  gl.disable(gl.BLEND); gl.depthMask(true); gl.useProgram(PR.p); const u=x=>PR.u(x); gl.uniformMatrix4fv(u('uV'),false,s.Vm); gl.uniformMatrix4fv(u('uM'),false,M); gl.uniformMatrix4fv(u('uB[0]'),false,HB); gl.uniform3fv(u('uO'),s.o); gl.uniform3fv(u('uLp[0]'),LP); gl.uniform3fv(u('uLc[0]'),LC); gl.uniform3fv(u('uAmb'),AMB); gl.uniform1f(u('uKa'),s.KA); gl.uniform1f(u('uKb'),s.KB); gl.uniform1f(u('uBr'),s.VC?1:expB()); gl.uniform1f(u('uFO'),LINT?12:0); gl.uniform3fv(u('uFP'),s.FP); gl.uniform3fv(u('uFD'),s.FD); gl.uniform1f(u('uFill'),s.VC?0:.16*(g.acerca||0)); gl.uniform1i(u('uT'),14); gl.uniform3fv(u('uTinte'),g.tinte);
  const pinta=q=>{ const m=q.m; if(m.nombre==='tarjeta'&&!g.tarjeta||m.corte&&!g.cuerpo.oculta.has(m.corte)) return; const x=m.piel?TEX[D.caras[g.cara]]:m.tex>=0?TEX[m.tex]:null; if(x&&!x.gl) return; gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,x?x.gl:null); gl.uniform1f(u('uHay'),x?1:0); gl.uniform4f(u('uTx'),...(x&&x.t.esc?[...x.t.esc,...x.t.des]:[1,1,0,0])); if(LUZG.has(m.nombre)) gl.uniform3f(u('uColor'),g.luz[0]*g.brilla,g.luz[1]*g.brilla,g.luz[2]*g.brilla); else gl.uniform3fv(u('uColor'),m.color);
    gl.uniform3fv(u('uSpec'),m.spec); gl.uniform1f(u('uBrillo'),m.brillo||0); gl.uniform1f(u('uLuz'),m.luz?1:0); gl.uniform1f(u('uAlfa'),m.alfa); gl.uniform1f(u('uParejo'),m.parejo||0); gl.uniform1f(u('uAuto'),m.nombre==='tarjeta'?.07:m.nombre==='lente'?.10+.40*g.brilla:0); gl.uniform1f(u('uAlb'),ALB[m.nombre]??1); gl.bindVertexArray(q.v); gl.drawElements(gl.TRIANGLES,q.n,gl.UNSIGNED_INT,0); };
  for(const q of GRUPOS) if(q.m.alfa>=1) pinta(q);
  gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); for(const q of GRUPOS) if(q.m.alfa<1) pinta(q); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); }
function manchas(s){ if(!MAN.length) return; gl.bindVertexArray(vao0); gl.useProgram(MANCHA.p); gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-3,-3); gl.uniformMatrix4fv(MANCHA.u('uV'),false,s.Vm); gl.uniform1f(MANCHA.u('uL'),Math.min(1.6,s.KA+.2)); for(const m of MAN){ gl.uniform3f(MANCHA.u('uP'),m.x,.006,m.z); gl.uniform2f(MANCHA.u('uR'),m.r,m.g); gl.drawArrays(gl.TRIANGLES,0,6); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); }
function puntos(s,L){ const A=[]; for(const g of L) if(g.laser>.01){ const b=g.cuerpo.boca(),o=alMundo(g,b.p); let d=V.n(dirMundo(g,b.d)); if(g.blanco){ const t=V.n(V.r(g.blanco,o)); if(V.p(t,d)>.975) d=t; }   // el laser marca justo a donde ira la bala
    const l=rayo(o,d,24),k=g.laser; for(let i=0;i<60;i++) A.push(...V.s(o,d,l*(i+Math.random())/60),.006,1.5*k,.08*k,.05*k,1); A.push(...V.s(o,d,l-.02),.03,2.6*k,.2*k,.12*k,1); }
  for(const q of PAR){ const T=TIPO[q.tipo],k=1-q.t/q.d,l=q.tipo==='gota'?Math.min(1.5,.35+s.KA):1; if(q.tipo==='chispa'){ for(let i=0;i<9;i++){ const r=i*.0016,b=k*(1-i/9); A.push(q.p[0]-q.v[0]*r,q.p[1]-q.v[1]*r,q.p[2]-q.v[2]*r,T.s,T.c[0]*b,T.c[1]*b*(1-i*.05),T.c[2]*b*(1-i*.1),1); } continue; }   // la chispa es una raya corta, no una bola
    A.push(...q.p,T.s*(q.tipo==='humo'?1+q.t*3:1),T.c[0]*l,T.c[1]*l,T.c[2]*l,q.tipo==='humo'?T.a*k:1); }
  for(const q of TRAZO){ const k=1-q.t/.075, a=Math.min(q.l,q.t*160), n=Math.ceil((q.l-a)/.07); if(q.t<.045) for(const [e,t,b,al] of [[.01,.30,.35,.10],[.03,.16,.9,.16],[.05,.07,3.2,.5],[.11,.05,2.4,.4],[.17,.032,1.8,.35]]) A.push(...V.s(q.o,q.d,e),t,3.0*b*k/(al*3),1.9*b*k/(al*3),.75*b*k/(al*3),al); for(let i=0;i<n&&i<260;i++) A.push(...V.s(q.o,q.d,a+(q.l-a)*i/n),.011,1.5*k,.95*k,.42*k,1); }
  for(const f of PINTA8.EXTRA) A.push(...f,1);
  if(!A.length) return; const F=new Float32Array(A.slice(0,MAXP*8)); gl.bindVertexArray(vP); gl.bindBuffer(gl.ARRAY_BUFFER,bP); gl.bufferSubData(gl.ARRAY_BUFFER,0,F); gl.useProgram(PTS.p); gl.uniformMatrix4fv(PTS.u('uV'),false,s.Vm); gl.uniform1f(PTS.u('uH'),gl.getParameter(gl.VIEWPORT)[3]); gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS,0,F.length/8); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); }
// los guardias tapados por un muro no se dibujan (con margen, para que no aparezcan de golpe)
const seVe=(s,g)=>{ const p=alMundo(g,g.cuerpo.P[I.pelvis]), a=Math.atan2(p[0]-s.o[0],p[2]-s.o[2]), c=Math.cos(a)*.75, n=Math.sin(a)*.75; if(Math.hypot(p[0]-s.o[0],p[2]-s.o[2])<2.5) return true; for(const k of [0,1,-1]) for(const y of [.35,1.65]) if(libreA(s.o,[p[0]+c*k,y,p[2]-n*k])) return true; return false; };
const dibuja=(s,L)=>{ manchas(s); const V_=L.filter(g=>seVe(s,g)); for(const g of V_) uno(s,g); puntos(s,V_); };
window.PINTA8={EXTRA:[],dibuja,particulas,suelta,mancha,traza,TRAZO,PAR,MAN,TEX,GRUPOS,TALLA,alMundo,dirMundo,alGuardia,dirGuardia,listo:()=>TEX.every(t=>t.gl)};
})();
