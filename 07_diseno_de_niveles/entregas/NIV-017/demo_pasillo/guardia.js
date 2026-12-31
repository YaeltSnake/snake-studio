'use strict';
// NIV-017 [PROPUESTA] Paso 7: el primer guardia. Usa la malla y la marcha exportadas en guardia_datos.js y las
// funciones del pasillo (gl, prog, FU, libreA, J, AC, M4...). Solo presentacion y ronda: aun no reacciona.
(()=>{
const D=window.GUARDIA; if(!D){ console.error('falta guardia_datos.js'); return; }
const bin=(s,T)=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return new T(u.buffer); };
const NB=D.huesos.length, CUADROS=bin(D.cuadros,Float32Array), iH=n=>D.huesos.indexOf(n);

const PR=prog(`layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec3 aC; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW;
uniform mat4 uV,uM,uB[${NB}]; uniform vec4 uTx; out vec3 vP,vN,vC,vQ; out vec2 vU;
void main(){ mat4 S=uB[aB.x]*aW.x+uB[aB.y]*aW.y+uB[aB.z]*aW.z+uB[aB.w]*aW.w; S=S/max(aW.x+aW.y+aW.z+aW.w,.001)*1.; vec4 w=uM*vec4((S*vec4(aP*.0001,1.)).xyz,1.); vQ=aP*.0001; vP=w.xyz; vN=mat3(uM)*mat3(S)*aN; vC=aC*aC; vU=aU*uTx.xy+uTx.zw; gl_Position=uV*w; }`,
`in vec3 vP,vN,vC,vQ; in vec2 vU; uniform sampler2D uT; uniform float uParejo,uHay,uLuz,uAlfa,uBrillo,uAuto,uAlb,uFill,uBr,uKa,uKb,uFO; uniform vec3 uO,uColor,uSpec,uAmb,uFP,uFD,uLp[12],uLc[12]; out vec4 o;
vec3 aces(vec3 c){ c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(.4545*uBr)); }
float h3(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55); }
float rui(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z); }
void main(){ vec4 t=uHay>.5?texture(uT,vU):vec4(1.); vec3 base=t.rgb*uColor*vC; vec3 V=normalize(uO-vP), N=normalize(vN); if(dot(N,V)<0.) N=-N;
 float al=uAlfa<1.?uAlfa*mix(t.a,1.,uParejo):1.; base=mix(base,vec3(.72,.80,.90),uParejo*.55); if(uLuz>.5){ o=vec4(aces(base*1.1),al); return; }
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
const SOL=[0,3.05,1.6];

// ── mallas y texturas ──
const sube=(a,loc,n,tipo,norm,entero)=>{ gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); if(entero) gl.vertexAttribIPointer(loc,n,tipo,0,0); else gl.vertexAttribPointer(loc,n,tipo,norm,0,0); };
const monta=(m,P,N,U,C,B,W,I)=>{ const v=gl.createVertexArray(); gl.bindVertexArray(v); sube(P,0,3,gl.SHORT,false); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,N,gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.BYTE,true,4,0); sube(U,2,2,gl.FLOAT,false); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,C,gl.STATIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3,3,gl.UNSIGNED_BYTE,true,4,0); sube(B,4,4,gl.UNSIGNED_BYTE,false,true); sube(W,5,4,gl.UNSIGNED_BYTE,true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW); gl.bindVertexArray(null); return {v,n:I.length,m}; };
const TEX=D.texturas.map(t=>({t,gl:null,img:null}));
const sube2d=(x,img)=>{ x.gl=gl.createTexture(); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,x.gl); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,x.t.volteo); gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); const w=x.t.repite?gl.REPEAT:gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w); gl.activeTexture(gl.TEXTURE0); };
for(const x of TEX){ const img=new Image(); img.onload=()=>sube2d(x,img); img.src=x.t.url; }
const GRUPOS=D.grupos.map(g=>monta(g.mat,bin(g.pos,Int16Array),bin(g.nor,Int8Array),bin(g.uv,Float32Array),bin(g.col,Uint8Array),bin(g.bi,Uint8Array),bin(g.bw,Uint8Array),bin(g.idx,Uint32Array)));

// ── la tarjeta: en el muslo izquierdo, bajo el faldon del abrigo ──
{ const b=iH('musloL'); let ex=0, n=0, sz=0; for(const g of D.grupos){ const P=bin(g.pos,Int16Array), B=bin(g.bi,Uint8Array), W=bin(g.bw,Uint8Array); for(let i=0;i<g.n;i++){ const y=P[i*3+1]/1e4; if(y<.60||y>.71) continue; let w=0; for(let k=0;k<4;k++) if(B[i*4+k]===b) w+=W[i*4+k]; if(w<200) continue; ex=Math.max(ex,P[i*3]/1e4); sz+=P[i*3+2]/1e4; n++; } }
  const c=document.createElement('canvas'); c.width=64; c.height=96; const g=c.getContext('2d'); g.fillStyle='#e9e7df'; g.fillRect(0,0,64,96); g.fillStyle='#2b4a7c'; g.fillRect(0,0,64,22); g.fillStyle='#b89a45'; g.fillRect(10,34,18,15); g.fillStyle='#3a3a40'; for(let i=0;i<4;i++) g.fillRect(10,60+i*8,44-i*6,3); g.fillStyle='#15161a'; g.fillRect(24,3,16,6);
  const x={t:{volteo:true,repite:false}}; TEX.push(x); sube2d(x,c);
  const nx=.86,nz=-.51, cx=ex+.012, cz=sz/(n||1)-.02, tx=-nz, tz=nx, an=.036, al=.052, cy=.655, P=[], N=[], U=[], C=[], B=[], W=[];
  for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){ const u=(i-.5)*2*an; P.push(Math.round((cx-tx*u)*1e4),Math.round((cy+(j-.5)*2*al)*1e4),Math.round((cz-tz*u)*1e4)); N.push(Math.round(nx*127),0,Math.round(nz*127),0); U.push(i,j); C.push(255,255,255,255); B.push(b,0,0,0); W.push(255,0,0,0); }
  GRUPOS.push(monta({nombre:'tarjeta',tex:TEX.length-1,color:[1,1,1],luz:false,brillo:40,spec:[.25,.25,.25],alfa:1,auto:.07},new Int16Array(P),new Int8Array(N),new Float32Array(U),new Uint8Array(C),new Uint8Array(B),new Uint8Array(W),new Uint32Array([0,1,2,0,2,3]))); }

// ── luz: se toma de las mismas fuentes con las que se calculo el pasillo ──
let LUCES=null; const junta=()=>{ const R=[]; for(const f of FU){ const u=R[R.length-1]; if(u&&u.cp===f[2]&&Math.hypot(f[0][0]-u.p[0],f[0][1]-u.p[1],f[0][2]-u.p[2])<.8){ for(let i=0;i<3;i++) u.c[i]+=f[1][i]; } else R.push({p:f[0].slice(),c:f[1].slice(),cp:f[2],n:f[3],su:f[4],ve:1}); } return R; };
const LP=new Float32Array(36), LC=new Float32Array(36), AMB=[0,0,0]; let CUADRO=0;
function alumbra(q,KA,KB,fal){ if(!LUCES) LUCES=junta(); const mira=CUADRO++%10===0, lista=[]; AMB[0]=AMB[1]=AMB[2]=0;
  for(const l of LUCES){ const dx=q[0]-l.p[0],dy=q[1]-l.p[1],dz=q[2]-l.p[2],q2=dx*dx+dy*dy+dz*dz; if(q2>144) continue; const d=Math.sqrt(q2)||1; let e=1; const n=l.n; if(n&&(n[0]||n[1]||n[2])){ e=Math.max((n[0]*dx+n[1]*dy+n[2]*dz)/d,0); if(n[1]<-1.5){ const s=lim((dy/d+.15)/.7); e=.10+.90*s*s*(3-2*s); } } if(e<=0) continue; const k=(l.cp===1?KB:l.cp===2?KA*fal:KA)*e*(1-sua((d-10)/2)); if(mira) l.ve=libreA(l.p,q)?1:.12; const w=(l.c[0]+l.c[1]+l.c[2])*k*l.ve/(q2+l.su); if(w>0) lista.push([w,l,k*l.ve,q2]); }
  lista.sort((a,b)=>b[0]-a[0]); for(let i=0;i<12;i++){ const it=lista[i]; if(it){ const [,l,k]=it; LP.set(l.p,i*3); LC.set([l.c[0]*k,l.c[1]*k,l.c[2]*k],i*3); } else { LP.set([0,-99,0],i*3); LC.set([0,0,0],i*3); } }
  for(let i=12;i<lista.length;i++){ const [,l,k,q2]=lista[i]; for(let e=0;e<3;e++) AMB[e]+=l.c[e]*k/(q2+.25)*.3; } }

// ── ronda ──
const TALLA=1.90/1.845, RUTA=[13.8,23.2], Z=1.35, VEL_G=D.paso*TALLA, ZOOM=2.8, FOV0=1.20;
const G={x:22.6,yaw:-Math.PI/2,modo:'espera',t:0,u:0,resp:0,presentado:false,z:0,meta:0,vista:null,aviso:0};
const dang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const verMira=v=>{ const m=document.getElementById('mira'); if(m) m.style.visibility=v?'':'hidden'; };
function reinicia(){ verMira(true); Object.assign(G,{x:22.6,yaw:-Math.PI/2,modo:'espera',t:0,u:0,presentado:false,z:0,vista:null,aviso:0}); FOVJ=FOV0; cartel.style.opacity=0; }
const cartel=document.createElement('div'); cartel.className='t'; cartel.style.cssText='left:50%;bottom:12%;transform:translateX(-50%);opacity:0;text-align:center;transition:opacity .35s;letter-spacing:.04em'; cartel.innerHTML='<b style="font-weight:600">Guardia nocturno · turno en curso</b><br><span style="color:#c9c6be">19 h 12 min sin descanso</span>'; document.body.appendChild(cartel);
function sonido(tipo,vol){ if(!AC||AC.state!=='running') return; const dx=G.x-J.x,dz=Z-J.z,d=Math.hypot(dx,dz); let v=vol*lim(1-d/14)**1.6; if(v<.004) return; if(!libreA([G.x,1.5,Z],[J.x,J.ojo,J.z])) v*=.45; const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),p=AC.createStereoPanner(); s.buffer=RUI_; p.pan.value=lim((-dx*Math.cos(J.yaw)+dz*Math.sin(J.yaw))/(d||1),-.9,.9);
  if(tipo==='bota'){ f.type='lowpass'; f.frequency.value=420; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0005,t+.11); s.connect(f).connect(g).connect(p).connect(AC.destination); s.start(t,Math.random()*.4,.12); }
  else { f.type='bandpass'; f.frequency.value=tipo==='inhala'?620:400; f.Q.value=1.4; g.gain.setValueAtTime(.0005,t); g.gain.linearRampToValueAtTime(v,t+.7); g.gain.linearRampToValueAtTime(.0005,t+1.5); s.loop=true; s.connect(f).connect(g).connect(p).connect(AC.destination); s.start(t); s.stop(t+1.55); } }
const cabeza=()=>[G.x+Math.sin(G.yaw)*.06,1.70*TALLA,Z+Math.cos(G.yaw)*.06];
function anda(dt,ritmo){ const a=G.u; G.u=(G.u+dt/D.ciclo*ritmo)%1; if((a<.5&&G.u>=.5)||G.u<a) sonido('bota',ritmo<1?.16:.34); }
function paso(dt){ G.t+=dt; const r=(G.resp+=dt); if(Math.floor((r-dt)/1.9)!==Math.floor(r/1.9)) sonido(Math.floor(r/1.9)%2?'exhala':'inhala',.10);
  if(G.modo==='espera'){ if(G.t>1.6){ G.modo='marcha'; G.t=0; } }
  else if(G.modo==='marcha'){ const s=Math.sin(G.yaw)<0?-1:1; G.x+=s*VEL_G*dt; anda(dt,1); if(s<0&&G.x<=RUTA[0]||s>0&&G.x>=RUTA[1]){ G.x=lim(G.x,RUTA[0],RUTA[1]); G.modo='gira'; G.t=0; G.meta=s<0?Math.PI/2:-Math.PI/2;
        const haciaJ=Math.atan2(J.x-G.x,J.z-Z); G.para=!G.presentado&&Math.hypot(J.x-G.x,J.z-Z)<11&&libreA([J.x,J.ojo,J.z],cabeza())&&Math.cos(haciaJ)>0?haciaJ:null; } }
  else if(G.modo==='gira'){ const destino=G.para!==null?G.para:G.meta, rap=1.9*dt; let d=dang(G.yaw,destino); if(G.para===null&&Math.abs(Math.abs(d)-Math.PI)<.05) d=Math.cos(G.yaw+.2)>Math.cos(G.yaw)?Math.abs(d):-Math.abs(d);   // siempre gira por el lado del nicho
      anda(dt,.55); if(Math.abs(d)<=rap){ G.yaw=destino; if(G.para!==null){ G.modo='presenta'; G.t=0; G.presentado=true; G.vista=[J.yaw,J.pit]; verMira(false); } else G.modo='marcha'; } else G.yaw+=Math.sign(d)*rap; }
  else if(G.modo==='presenta'){ const h=cabeza(), dx=h[0]-J.x,dy=h[1]-.04-J.ojo,dz=h[2]-J.z, ya=Math.atan2(dx,dz), pi=Math.atan2(dy,Math.hypot(dx,dz)), k=sua(G.t/.7)*(1-sua((G.t-ZOOM+.6)/.6));
      J.yaw=G.vista[0]+dang(G.vista[0],ya)*k; J.pit=mez(G.vista[1],pi,k); FOVJ=mez(FOV0,.22,k); G.z=k; cartel.style.opacity=G.t>.8?1:0;
      if(G.t>=ZOOM){ FOVJ=FOV0; J.yaw=G.vista[0]; J.pit=G.vista[1]; G.z=0; G.para=null; G.modo='gira'; G.t=0; G.aviso=2.2; verMira(true); } }
  if(G.aviso>0&&(G.aviso-=dt)<=0) cartel.style.opacity=0;
  // no se le atraviesa
  const dx=J.x-G.x,dz=J.z-Z,d=Math.hypot(dx,dz); if(d<.55&&d>1e-4){ const o={x:G.x+dx/d*.55,z:Z+dz/d*.55}; sacaC(o,R_,J.y,J.agach?AGA:PIE); J.x=o.x; J.z=o.z; } }

// ── dibujo ──
const HB=new Float32Array(NB*16);
// las piezas claras del modelo se apagan para que no brillen mas que el pasillo
const ALB={exo:.68,arnes:.68,arma:.58,herraje:.6,banda:.7,lente:.85,tarjeta:.8};
for(const g of GRUPOS) if(g.m.nombre==='acento') g.m.luz=false;
// visor traslucido: deja ver los ojos cerrados
for(const g of GRUPOS) if(g.m.nombre==='lente'){ g.m.alfa=.36; g.m.auto=.50; g.m.parejo=1; }
function pose(){ let a,b,k; if(G.modo==='marcha'||G.modo==='gira'){ const f=G.u*D.marcha; a=Math.floor(f)%D.marcha; b=(a+1)%D.marcha; k=f%1; } else { const f=(G.resp/4.2%1)*D.quieto; a=D.marcha+Math.floor(f)%D.quieto; b=D.marcha+(Math.floor(f)+1)%D.quieto; k=f%1; }
  for(let h=0;h<NB;h++){ const i=(a*NB+h)*12,j=(b*NB+h)*12; for(let r=0;r<3;r++) for(let c=0;c<4;c++) HB[h*16+c*4+r]=CUADROS[i+r*4+c]*(1-k)+CUADROS[j+r*4+c]*k; HB[h*16+3]=HB[h*16+7]=HB[h*16+11]=0; HB[h*16+15]=1; } }
const PIES=[['pieR',-145],['pieL',145]].map(([n,x])=>({h:iH(n),p:[x*1.85/1500,132*1.85/1500,-64*1.85/1500]}));
function sombra(s,M){
  // hacia donde cae: promedio de las lamparas que mas alumbran, sin saltos
  let w=0,x=0,z=0; for(let i=0;i<4;i++){ const q=(LC[i*3]+LC[i*3+1]+LC[i*3+2])/((LP[i*3]-G.x)**2+(LP[i*3+2]-Z)**2+2); w+=q; x+=LP[i*3]*q; z+=LP[i*3+2]*q; }
  if(w>1e-6){ SOL[0]+=(G.x+lim(x/w-G.x,-1.4,1.4)-SOL[0])*.06; SOL[2]+=(Z+lim(z/w-Z,-1.2,1.2)-SOL[2])*.06; }
  const antes=gl.getParameter(gl.FRAMEBUFFER_BINDING), vp=gl.getParameter(gl.VIEWPORT), prof=gl.isEnabled(gl.DEPTH_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FBS); gl.viewport(0,0,TS,TS); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(SILUETA.p); gl.uniformMatrix4fv(SILUETA.u('uM'),false,M); gl.uniformMatrix4fv(SILUETA.u('uB[0]'),false,HB); gl.uniform3fv(SILUETA.u('uL'),SOL); gl.uniform3f(SILUETA.u('uC'),G.x,0,Z);
  for(const g of GRUPOS) if(g.m.alfa>=1){ gl.bindVertexArray(g.v); gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER,antes); gl.viewport(vp[0],vp[1],vp[2],vp[3]); if(prof) gl.enable(gl.DEPTH_TEST);
  gl.bindVertexArray(vao0); gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2,-2);
  gl.useProgram(PISO.p); gl.uniformMatrix4fv(PISO.u('uV'),false,s.Vm); gl.uniform3f(PISO.u('uC'),G.x,0,Z); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,TXS); gl.uniform1i(PISO.u('uS'),14); gl.drawArrays(gl.TRIANGLES,0,6);
  gl.useProgram(SOMBRA.p); gl.uniformMatrix4fv(SOMBRA.u('uV'),false,s.Vm);
  for(const f of PIES){ const m=f.h*16,p=f.p, q=[0,1,2].map(r=>HB[m+r]*p[0]+HB[m+4+r]*p[1]+HB[m+8+r]*p[2]+HB[m+12+r]); const alto=q[1]-p[1], a=.75*(1-lim(alto/.16)); if(a<.02) continue; const fx=q[0],fz=q[2]+.05; gl.uniform3f(SOMBRA.u('uP'),M[0]*fx+M[8]*fz+M[12],.008,M[2]*fx+M[10]*fz+M[14]); gl.uniform2f(SOMBRA.u('uR'),.17,.17); gl.uniform1f(SOMBRA.u('uAl'),a); gl.drawArrays(gl.TRIANGLES,0,6); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindTexture(gl.TEXTURE_2D,null); gl.activeTexture(gl.TEXTURE0); }
function dibujaG(s){ const c=Math.cos(G.yaw),n=Math.sin(G.yaw), k=TALLA, M=new Float32Array([c*k,0,-n*k,0, 0,k,0,0, n*k,0,c*k,0, G.x,0,Z,1]); pose(); alumbra([G.x,1.25,Z],s.KA,s.KB,s.LI[2]); sombra(s,M);
  gl.disable(gl.BLEND); gl.depthMask(true); gl.useProgram(PR.p); const u=x=>PR.u(x); gl.uniformMatrix4fv(u('uV'),false,s.Vm); gl.uniformMatrix4fv(u('uM'),false,M); gl.uniformMatrix4fv(u('uB[0]'),false,HB); gl.uniform3fv(u('uO'),s.o); gl.uniform3fv(u('uLp[0]'),LP); gl.uniform3fv(u('uLc[0]'),LC); gl.uniform3fv(u('uAmb'),AMB); gl.uniform1f(u('uKa'),s.KA); gl.uniform1f(u('uKb'),s.KB); gl.uniform1f(u('uBr'),s.VC?1:expB()); gl.uniform1f(u('uFO'),LINT?12:0); gl.uniform3fv(u('uFP'),s.FP); gl.uniform3fv(u('uFD'),s.FD); gl.uniform1f(u('uFill'),s.VC?0:.16*G.z); gl.uniform1i(u('uT'),14);
  const uno=g=>{ const m=g.m,x=m.tex>=0?TEX[m.tex]:null; if(x&&!x.gl) return; gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D,x?x.gl:null); gl.uniform1f(u('uHay'),x?1:0); gl.uniform4f(u('uTx'),...(x&&x.t.esc?[...x.t.esc,...x.t.des]:[1,1,0,0])); gl.uniform3fv(u('uColor'),m.color); gl.uniform3fv(u('uSpec'),m.spec); gl.uniform1f(u('uBrillo'),m.brillo||0); gl.uniform1f(u('uLuz'),m.luz?1:0); gl.uniform1f(u('uAlfa'),m.alfa); gl.uniform1f(u('uParejo'),m.parejo||0); gl.uniform1f(u('uAuto'),m.auto||0); gl.uniform1f(u('uAlb'),ALB[m.nombre]??1); gl.bindVertexArray(g.v); gl.drawElements(gl.TRIANGLES,g.n,gl.UNSIGNED_INT,0); };
  for(const g of GRUPOS) if(g.m.alfa>=1) uno(g);
  gl.enable(gl.BLEND); gl.depthMask(false); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); for(const g of GRUPOS) if(g.m.alfa<1) uno(g); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); }

window.GUARD={dibuja:dibujaG,paso,reinicia,estado:G,TEX,grupos:GRUPOS,get bloquea(){ return G.modo==='presenta'; }};
})();
