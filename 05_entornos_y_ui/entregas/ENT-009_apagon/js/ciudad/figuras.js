// Peatones: un modelo con esqueleto que camina, convertido a sprites (12 cuadros por ciclo).
// Es el método de los juegos de la época: se modela, se anima y se fotografía desde el ángulo del juego.
import * as THREE from '../../libs/three.module.js';
export const HOJA = { cuadros: 12, w: 64, h: 100, px: 40, vistas: ['lado', 'frente', 'espalda'], personas: 8, ciclo: 1.18 };
const P = [  // abrigo, pantalón, gorro o pelo, paraguas; largo del abrigo; qué lleva
  { a: '#4d5058', p: '#1d2027', g: '#2a211c', u: '#16181d', largo: 0.85, paraguas: 1, alto: 1.0 },
  { a: '#6d5440', p: '#22262e', g: '#5d4632', u: '#7a2a2c', largo: 1.0, paraguas: 1, pelo: 1, alto: 0.94 },
  { a: '#33463f', p: '#2b303a', g: '#33463f', u: '#000000', largo: 0.35, capucha: 1, telefono: 1, alto: 0.99 },
  { a: '#22252d', p: '#17191f', g: '#1a1613', u: '#22303f', largo: 0.9, paraguas: 1, alto: 1.04 },
  { a: '#8a7a3c', p: '#20242b', g: '#8a7a3c', u: '#000000', largo: 0.4, capucha: 1, mochila: 1, alto: 0.98 },
  { a: '#7a3338', p: '#262a34', g: '#8a8d92', u: '#000000', largo: 0.45, telefono: 1, pelo: 1, alto: 0.95 },
  { a: '#8d8f92', p: '#2f3540', g: '#3a2a1e', u: '#5f6b74', largo: 0.95, paraguas: 1, telefono: 1, alto: 0.96 },
  { a: '#34405a', p: '#33302c', g: '#22242a', u: '#000000', largo: 0.5, alto: 1.02 },
];
// Esqueleto en un punto del ciclo. x = adelante, y = a la izquierda, z = arriba. La cadera baja lo justo para pisar
function pose(f) {
  const q = f * Math.PI * 2, pierna = (s) => { const p = q + (s > 0 ? 0 : Math.PI), h = 0.03 + 0.33 * Math.cos(p), k = 0.08 + 0.8 * Math.pow(Math.max(0, -Math.sin(p + 0.35)), 1.5) + 0.12 * Math.max(0, Math.sin(p)) * Math.max(0, Math.cos(p)) * 2, pie = 0.32 * Math.pow(Math.max(0, Math.cos(p)), 3) - 0.7 * Math.pow(Math.max(0, -Math.cos(p - 0.15)), 4), y = s * 0.085, R = [Math.sin(h) * 0.44, y, -Math.cos(h) * 0.44], T = [R[0] + Math.sin(h - k) * 0.43, y * 0.9, R[2] - Math.cos(h - k) * 0.43], D = [T[0] + Math.cos(pie) * 0.17, y * 1.1, T[2] - 0.045 + Math.sin(pie) * 0.17]; return { R, T, D, min: Math.min(T[2] - 0.075, D[2] - 0.035) }; };
  const a = pierna(1), b = pierna(-1), H = -Math.min(a.min, b.min), sube = (v) => [v[0], v[1], v[2] + H], giro = 0.1 * Math.cos(q);
  const hombro = (s) => [0.03 - s * giro * 0.6, s * 0.185, H + 0.5], brazo = (s) => { const w = -0.3 * Math.cos(q + (s > 0 ? 0 : Math.PI)), S = hombro(s), C = [S[0] + Math.sin(w) * 0.29, s * 0.23, S[2] - Math.cos(w) * 0.29], M = [C[0] + Math.sin(w + 0.42) * 0.26, s * 0.21, C[2] - Math.cos(w + 0.42) * 0.26]; return [S, C, M]; };
  return { H, pier: [sube(a.R), sube(a.T), sube(a.D), sube(b.R), sube(b.T), sube(b.D)], cad: [[0, 0.085, H], [0, -0.085, H]], izq: brazo(1), der: brazo(-1) };
}
const FRAG = `precision highp float; varying vec2 vUv; uniform vec3 pj[6], cad[2], bi[3], bd[3]; uniform float H, elev, yaw, largo, paraguas, telefono, mochila, capucha, pelo, alto, fase; uniform vec3 cA, cP, cG, cU; vec3 mat; float brillo;
float ca(vec3 p, vec3 a, vec3 b, float r, float s){ vec3 q=b-a; float h=clamp(dot(p-a,q)/dot(q,q),0.,1.); return length(p-a-q*h)-mix(r,s,h); }
float sm(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float caja(vec3 p, vec3 b, float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
void pon(inout float d,float e,vec3 c,float w){ if(e<d){ d=e; mat=c; brillo=w; } }
float mapa(vec3 p){ p/=alto; float d=1e3; brillo=.15;
  float pi=min(ca(p,cad[0],pj[0],.085,.06),ca(p,pj[0],pj[1],.06,.042)), pd=min(ca(p,cad[1],pj[3],.085,.06),ca(p,pj[3],pj[4],.06,.042)); pon(d,min(pi,pd),cP,.12);
  float z=min(ca(p,pj[1]-vec3(.03,0,.035),pj[2],.043,.035),ca(p,pj[4]-vec3(.03,0,.035),pj[5],.043,.035)); pon(d,z,vec3(.035,.033,.035),.7);
  vec3 t=p-vec3(0,0,H); float to=ca(vec3(t.x*1.32,t.y*.98,t.z),vec3(.0,0,.02),vec3(.04,0,.4),.135,.165); to=sm(to,ca(t,vec3(.03,.15,.49),vec3(.03,-.15,.49),.07,.07),.09);
  vec3 ra=mix(cad[0],pj[0],largo*1.15), rb=mix(cad[1],pj[3],largo*1.15); float fa=min(ca(p,cad[0]+vec3(0,.01,.05),ra,.12,.1+.035*largo),ca(p,cad[1]+vec3(0,-.01,.05),rb,.12,.1+.035*largo)); fa=sm(fa,ca(p,vec3(0,0,H+.05),(ra+rb)*.5,.13,.11),.1); fa=max(fa,min(ra.z,rb.z)-.02-p.z); to=sm(to,fa,.07);
  float br=min(min(ca(p,bi[0],bi[1],.062,.05),ca(p,bi[1],bi[2],.05,.04)),min(ca(p,bd[0],bd[1],.062,.05),ca(p,bd[1],bd[2],.05,.04))); to=sm(to,br,.035); vec3 tela=cA*(.93+.07*sin(t.x*38.+t.y*52.)*smoothstep(.1,-.2,t.z)); if(abs(t.y)<.012&&t.x>0.&&t.z>-.25) tela*=.45; if(abs(t.z-.04)<.02) tela*=.6; pon(d,to,tela,.2);
  pon(d,min(length(p-bi[2]-vec3(.02,0,-.03))-.042,length(p-bd[2]-vec3(.02,0,-.03))-.042),vec3(.44,.3,.23),.1);
  vec3 c=t-vec3(.065,0,.72); pon(d,ca(t,vec3(.035,0,.5),vec3(.055,0,.64),.055,.05),vec3(.4,.27,.2),.1); pon(d,length(t*vec3(1.,1.,1.4)-vec3(.035,0,.545*1.4))-.092,cG*.8+.03,.1);
  float ros=length(c*vec3(1.,1.22,.84))-.102; ros=sm(ros,length(c-vec3(.1,0,-.012))-.017,.03); pon(d,ros,vec3(.5,.345,.27),.15);
  float gor=max(length((c-vec3(-.014,0,.02))*vec3(1.,1.15,.88))-.114,-(c.z-(c.x-.01)*1.1)); if(capucha>.5) gor=max(length((c-vec3(-.02,0,.0))*vec3(.95,1.02,.86))-.134,c.x-.075); pon(d,gor,cG*.8,.15); if(pelo>.5) pon(d,ca(c,vec3(-.055,0,.03),vec3(-.075,0,-.17),.092,.06),cG*.75,.25);
  if(mochila>.5){ vec3 m=t-vec3(-.29,0,.3); float b=caja(m,vec3(.17,.22,.24),.03); vec3 k=abs(m.z-.13)<.016?vec3(.75,.8,.82):vec3(.06,.2,.24); pon(d,b,k,.35); }
  if(paraguas>.5){ vec3 u=p-vec3(bd[2].x-.06,bd[2].y*.6,H+.93); pon(d,ca(p,bd[2]-vec3(0,0,.05),vec3(bd[2].x-.06,bd[2].y*.6,H+1.27),.009,.007),vec3(.12),.5); float a=atan(u.y,u.x), g=abs(fract(a*8./6.2832)-.5)*2.; float R=.6; vec3 w=u-vec3(0,0,-.28); float s=abs(length(w)-R-.012*g)-.007; s=max(s,-.02+.03*(1.-g)-u.z+.06); vec3 k=cU*(.82+.3*g)*(g>.93?.6:1.); pon(d,s*.8,k,.8); }
  if(telefono>.5){ vec3 m=p-bi[2]-vec3(.05,-.02,.03); if(caja(m,vec3(.012,.04,.075),.008)<d) { d=caja(m,vec3(.012,.04,.075),.008); mat=vec3(.75,.9,1.)*2.2; brillo=-1.; } }
  return d*alto; }
void main(){ vec3 suma=vec3(0.); float al=0.;
  for(int i=0;i<9;i++){ vec2 o=(vec2(mod(float(i),3.),floor(float(i)/3.))+.5)/3.; vec2 q=(floor(vUv*vec2(64.,100.))+o)/40.; float x=q.x-.8, z=q.y-.06; vec3 rd=vec3(0.,cos(elev),-sin(elev)), ro=vec3(x,0.,z)-rd*2.2; float cy=cos(yaw), sy=sin(yaw); mat3 G=mat3(cy,-sy,0.,sy,cy,0.,0.,0.,1.); vec3 o2=G*ro, r2=G*rd; float t=0.; bool dio=false; for(int k=0;k<90;k++){ float d=mapa(o2+r2*t); if(d<.0015){ dio=true; break; } t+=d*.72; if(t>4.5) break; }
    if(!dio) continue; vec3 p=o2+r2*t; mapa(p); vec3 m=mat; float w=brillo; vec2 e=vec2(.004,0.); vec3 n=normalize(vec3(mapa(p+e.xyy)-mapa(p-e.xyy),mapa(p+e.yxy)-mapa(p-e.yxy),mapa(p+e.yyx)-mapa(p-e.yyx))); vec3 col;
    if(w<0.) col=m; else { m=pow(m,vec3(2.2))*1.15; vec3 l1=G*normalize(vec3(-.55,-.5,.75)), l2=G*normalize(vec3(.75,.62,.28)); float so=1.; float s=.05; for(int k=0;k<14;k++){ float d=mapa(p+n*.01+l1*s); so=min(so,8.*max(d,0.)/s); s+=clamp(d,.03,.12); } float ao=clamp(mapa(p+n*.09)/.09,.25,1.); float ri=pow(1.-max(0.,dot(n,-r2)),2.6);
      col=m*(vec3(.30,.33,.42)*(.45+.55*n.z)*ao+vec3(1.15,1.28,1.42)*max(0.,dot(n,l1))*so+vec3(1.15,.62,.32)*max(0.,dot(n,l2))*.8); col+=vec3(.5,.58,.68)*ri*(.10+.22*w)*(.5+.5*n.z); vec3 hv=normalize(l1-r2); col+=vec3(.9,.97,1.)*pow(max(0.,dot(n,hv)),48.)*w*so*.3; if(telefono>.5){ vec3 g=p-bi[2]*alto; col+=vec3(.35,.5,.62)*.028/(dot(g,g)+.02)*max(0.,dot(n,normalize(-g))+.2)*m*6.; } }
    suma+=col; al+=1.; }
  if(al<4.5) discard; vec3 c=pow(clamp(suma/al*1.25,0.,1.),vec3(.4545)); vec2 g=floor(vUv*vec2(64.,100.)); float b=mod(g.x+2.*mod(g.y,2.),4.)/4.-.375; c=floor(c*22.+.5+b*.6)/22.; gl_FragColor=vec4(c,1.); }`;
export function gente() {
  const N = HOJA, render = new THREE.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true }), col = (c) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255)), vv = (l) => l.map((q) => new THREE.Vector3(...q)); render.setSize(N.w, N.h, false); render.setClearColor(0, 0);
  const U = {}; for (const k of ['pj', 'cad', 'bi', 'bd']) U[k] = { value: vv(Array(k === 'pj' ? 6 : k === 'cad' ? 2 : 3).fill([0, 0, 0])) }; for (const k of ['H', 'elev', 'yaw', 'largo', 'paraguas', 'telefono', 'mochila', 'capucha', 'pelo', 'alto', 'fase']) U[k] = { value: 0 }; for (const k of ['cA', 'cP', 'cG', 'cU']) U[k] = { value: new THREE.Vector3() };
  const esc = new THREE.Scene(), cam = new THREE.Camera(); esc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG })));
  const c = document.createElement('canvas'); c.width = N.w * N.cuadros; c.height = N.h * N.personas * 3; const g = c.getContext('2d');
  P.forEach((q, i) => { for (const [k, t] of [['cA', q.a], ['cP', q.p], ['cG', q.g], ['cU', q.u]]) U[k].value = col(t); for (const k of ['largo', 'paraguas', 'telefono', 'mochila', 'capucha', 'pelo', 'alto']) U[k].value = q[k] ?? 0;
    for (let d = 0; d < 3; d++) for (let f = 0; f < N.cuadros; f++) { const s = pose(f / N.cuadros), z = s.H; if (q.paraguas) s.der = [s.der[0], [0.1, -0.24, z + 0.27], [0.2, -0.13, z + 0.45]]; if (q.telefono) s.izq = [s.izq[0], [0.07, 0.22, z + 0.24], [0.29, 0.07, z + 0.42]]; U.pj.value = vv(s.pier); U.cad.value = vv(s.cad); U.bi.value = vv(s.izq); U.bd.value = vv(s.der); U.H.value = z; U.elev.value = d === 0 ? 0.58 : 0.2; U.yaw.value = [0, -Math.PI / 2, Math.PI / 2][d]; render.render(esc, cam); g.drawImage(render.domElement, f * N.w, (i * 3 + d) * N.h); } });
  render.dispose(); return c;
}
