// CON-001 ronda 16: sin visera, almendra y cuello unido. HOLG=.17 GUIA=.014 node tela.js 450 t1; luego captura.js y lapiz.js. Antes: ronda 14, prueba en gris [PROPUESTA]. 1) BORDE=A node tela.js 450 tela_A  (alternativa: BORDE=B, 600, tela_B)   2) node render.js girada.png 760 950 12 0 -.9 tela_A  (frente: -18; perfil: 62; OSCURO=1: tela negra)
// Caida de la tela (XPBD): capucha, cuello amontonado y tunica. Salida: tela.bin
const fs=require('fs'),path=require('path'),E=require('./escena.js');const {smooth,clamp}=E,PI=Math.PI;
const STEPS=+process.argv[2]||600;
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s);};
const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v-.5;};
let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647;};
const pos=[],inv=[],cons=[],parts=[];
function sheet(name,nu,nv,wrap,fn,rest,pin,o={}){const base=pos.length/3,id=(i,j)=>base+j*nu+(wrap?(i+nu)%nu:i);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){pos.push(...fn(i,j));inv.push(pin(i,j)?0:1);}
  const add=(a,b,l,k)=>cons.push([a,b,l,k]);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const [ru,rv]=rest(i,j),iu=wrap||i+1<nu,iu2=wrap||i+2<nu;
    if(iu)add(id(i,j),id(i+1,j),ru,0);if(j+1<nv)add(id(i,j),id(i,j+1),rv,0);
    if(iu&&j+1<nv){const d=Math.hypot(ru,rv);add(id(i,j),id(i+1,j+1),d,o.sh||4e-4);add(id(i+1,j),id(i,j+1),d,o.sh||4e-4);}
    const B=o.bend||6e-4;if(iu2)add(id(i,j),id(i+2,j),2*ru,B);if(j+2<nv)add(id(i,j),id(i,j+2),2*rv,B);
    if(wrap||i+5<nu)add(id(i,j),id(i+5,j),5*ru,B*7);if(j+5<nv)add(id(i,j),id(i,j+5),5*rv,B*7);}
  parts.push({name,base,nu,nv,wrap});return id;}
// --- capucha: patron ovalado. Cada fila clave: a, borde, control 1, control 2, costura trasera (espacio cabeza)
{const nu=201,nv=80,KEY=[ // borde sin visera y abertura en almendra
 [0,  [0,3.62,-.3],     [0,4.8,-1.1],    [0,5.1,-4.4],    [0,3.3,-5.6]],
 [.14,[.95,3.5,-.4],    [1.3,4.6,-1.3],  [1.2,4.75,-4.4], [0,2.5,-5.7]],
 [.27,[1.93,2.95,-.72], [2.55,3.4,-1.7], [2.0,3.4,-4.8],  [0,1.6,-5.5]],
 [.42,[2.2,1.5,-.6],    [3.05,1.7,-1.5], [2.5,1.5,-5.0],  [0,.5,-5.2]],
 [.62,[2.02,-.4,-.35],  [3.6,-.4,-1.0],  [3.1,-.5,-4.7],  [0,-1.0,-4.7]],
 [.82,[1.25,-2.2,0],    [3.7,-2.2,-.5],  [3.0,-2.3,-4.1], [0,-2.6,-4.0]],
 [1,  [.12,-3.35,.2],   [2.75,-3.75,.1], [2.6,-3.75,-3.5],[0,-3.75,-3.6]]];
 const cu=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
 const key=(a,m,e)=>{let k=0;while(k<KEY.length-2&&a>KEY[k+1][0])k++;const f=(a-KEY[k][0])/(KEY[k+1][0]-KEY[k][0]),g=n=>n<0?KEY[-n][m][e]*(e===0?-1:1):KEY[Math.min(n,KEY.length-1)][m][e];return cu(g(k-1),g(k),g(k+1),g(k+2),f);};
 const fn=(i,j)=>{const s=i/(nu-1)*2-1,a=Math.abs(s),sg=Math.sign(s),v=j/(nv-1),u=1-v,c=[0,1,2].map(e=>u*u*u*key(a,1,e)+3*u*u*v*key(a,2,e)+3*u*v*v*key(a,3,e)+v*v*v*key(a,4,e));
   c[0]*=sg;const n=.07*smooth(v*4);return E.head2w(c.map((x,e)=>x+n*noise(i/11+e*7,j/10)+(e===2&&j<3?.05*noise(s*4+9,3):0)));};
 const b0=pos.length/3,c0=cons.length;
 const id=sheet('capucha',nu,nv,false,fn,()=>[1,1],(i,j)=>j===0&&Math.abs(i/(nu-1)*2-1)<.3,{bend:1.2e-3});
 // reposo = forma del patron, con holgura que crece hacia abajo para que aparezcan pliegues
 for(let c=c0;c<cons.length;c++){const [a,b]=cons[c],A=a*3,B=b*3,i=(a-b0)%nu,j=(a-b0)/nu|0,h=Math.abs(i/(nu-1)*2-1);
   cons[c][2]=Math.hypot(pos[A]-pos[B],pos[A+1]-pos[B+1],pos[A+2]-pos[B+2])*(1+(+process.env.HOLG||.13)*(.4+.6*smooth((h-.2)/.6))*smooth(j/12));}
 for(let i=0;i<(nu-1)/2;i++)cons.push([id(i,nv-1),id(nu-1-i,nv-1),.01,0]);}
// --- cuello: continua la tela de la capucha; su primera fila va unida al borde inferior de la capucha
const UNION=[];
{const nu=230,nv=62,pr=[[2.05,-4.35],[2.4,-4.3],[2.55,-4.6],[2.5,-4.8],[2.85,-4.75],[3.05,-5.05],[3.0,-5.25],[3.35,-5.25],[3.6,-5.65]];
 const L=[0];for(let i=1;i<pr.length;i++)L.push(L[i-1]+Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]));const T=L.at(-1);
 const at=t=>{t*=T;let i=0;while(i<L.length-2&&t>L[i+1])i++;const f=(t-L[i])/(L[i+1]-L[i]);return [0,1].map(e=>pr[i][e]+(pr[i+1][e]-pr[i][e])*f);};
 // borde inferior de la capucha como lazo cerrado, por longitud, desde el frente
 const lazo=[];for(let j=0;j<80;j++)lazo.push(j*201+200);for(let j=79;j>=0;j--)lazo.push(j*201);
 const P=k=>pos.slice(k*3,k*3+3),ac=[0];for(let i=1;i<lazo.length;i++){const a=P(lazo[i]),b=P(lazo[i-1]);ac.push(ac[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));}
 // punto del lazo por angulo alrededor del cuello
 const ang=lazo.map(k=>{const q=E.ti(E.BR,P(k));let a=Math.atan2(q[0],q[2]+1.6);return a<0?a+2*PI:a;});
 for(let i=1;i<80;i++)ang[i]=Math.max(ang[i],ang[i-1]+1e-4>6?0:ang[i-1]+1e-4);
 const busca=a=>{let m=0,bd=9;ang.forEach((x,k)=>{const d=Math.abs(Math.atan2(Math.sin(x-a),Math.cos(x-a)));if(d<bd){bd=d;m=k;}});return m;};
 const b0=pos.length/3,g=[];for(let i=0;i<nu;i++)g.push(busca(i/nu*2*PI));
 for(let i=0;i<nu;i++)UNION.push([b0+i,lazo[g[i]]]);
 const base0=g.map(k=>P(lazo[k]));
 sheet('cuello',nu,nv,true,(i,j)=>{const a=i/nu*2*PI,t=j/(nv-1),[r,y]=at(t),f=Math.max(0,Math.cos(a-.25)),n=noise(i/nu*13,t*2)*.35+noise(i/nu*29,t*3+9)*.14,w=smooth(t/.16);
   const q=E.ap(E.BR,[(r+n*t)*Math.sin(a)*1.05,y-(.15+1.25*t)*f*f+n*.4,-1.35+(r*.95+n*t)*Math.cos(a)]);return q.map((v,e)=>base0[i][e]*(1-w)+v*w);},
   (i,j)=>[2*PI*(2.2+1.15*j/(nv-1))/nu,T/(nv-1)*(1.3+.35*Math.max(0,Math.cos(i/nu*2*PI-.25)))],()=>false,{bend:8e-4,sh:1e-3});}
// --- tunica
{const nu=330,nv=96,pr=[[1.7,1.6,-4.35],[2.4,1.85,-4.6],[3.6,2.1,-5.05],[4.75,2.4,-5.55],[5.25,2.55,-6.6],[5.5,2.7,-8.2],[5.8,2.85,-10.8]];
 const L=[0];for(let i=1;i<pr.length;i++)L.push(L[i-1]+Math.hypot(pr[i][0]-pr[i-1][0],pr[i][2]-pr[i-1][2]));const T=L.at(-1);
 const at=t=>{t*=T;let i=0;while(i<L.length-2&&t>L[i+1])i++;const f=(t-L[i])/(L[i+1]-L[i]);return [0,1,2].map(e=>pr[i][e]+(pr[i+1][e]-pr[i][e])*f);};
 sheet('tunica',nu,nv,true,(i,j)=>{const a=i/nu*2*PI,t=j/(nv-1),[rx,rz,y]=at(t),n=(noise(i/nu*21,t*1.2)*.8+noise(i/nu*9,3+t)*.6)*smooth(t*2.5);
   return E.ap(E.BR,[(rx+n*.5)*Math.sin(a),y-.35*Math.max(0,Math.cos(a))*(1-t),-1.3+(rz+n)*Math.cos(a)]);},
   (i,j)=>{const [rx,rz]=at(j/(nv-1));return [PI*(3*(rx+rz)-Math.sqrt((3*rx+rz)*(rx+3*rz)))/nu*(1+.2*smooth(j/40)),T/(nv-1)];},(i,j)=>j===0,{bend:3e-4});}
const N=inv.length,p=Float64Array.from(pos),q=p.slice(),vel=new Float64Array(N*3);
// barajar y volcar restricciones
for(let i=cons.length-1;i>0;i--){const j=rnd()*(i+1)|0;[cons[i],cons[j]]=[cons[j],cons[i]];}
cons.sort((a,b)=>(a[0]/64|0)-(b[0]/64|0));
const C=cons.length,ca=new Int32Array(C),cb=new Int32Array(C),cl=new Float64Array(C),ck=new Float64Array(C);cons.forEach((c,i)=>{ca[i]=c[0];cb[i]=c[1];cl[i]=c[2];ck[i]=c[3];});
console.log('particulas',N,'restricciones',C);
const TH=.075,H=.12,dt=1/420;let pa=new Int32Array(1<<21),pb=new Int32Array(1<<21),np=0;
function neighbours(){np=0;const S=1<<17,hd=new Int32Array(S).fill(-1),nx=new Int32Array(N),K=(a,b,c)=>((a*73856093)^(b*19349663)^(c*83492791))&(S-1);
  const part=i=>i<parts[1].base?0:i<parts[2].base?1:2;
  for(let i=0;i<N;i++){const a=Math.floor(p[i*3]/H),b=Math.floor(p[i*3+1]/H),c=Math.floor(p[i*3+2]/H);const pi=part(i),P=parts[pi],ii=(i-P.base)%P.nu,jj=(i-P.base)/P.nu|0;
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)for(let k=hd[K(a+x,b+y,c+z)];k>=0;k=nx[k]){
      const d=(p[i*3]-p[k*3])**2+(p[i*3+1]-p[k*3+1])**2+(p[i*3+2]-p[k*3+2])**2;if(d>H*H||np>=pa.length)continue;
      if(k>=P.base){let du=Math.abs((k-P.base)%P.nu-ii);if(P.wrap)du=Math.min(du,P.nu-du);if(du<=2&&Math.abs(((k-P.base)/P.nu|0)-jj)<=2)continue;if(pi===0&&jj>P.nv-5)continue;}
      if(pi===1&&jj<5&&k<parts[1].base)continue;
      pa[np]=i;pb[np++]=k;}
    const s=K(a,b,c);nx[i]=hd[s];hd[s]=i;}}
const EPS=.02,GAP=.05;
for(let s=0;s<STEPS;s++){const g=-9*Math.min(1,s/200),damp=s<STEPS*.75?.997:.985;
  for(let i=0;i<N;i++){if(!inv[i])continue;const o=i*3;for(let e=0;e<3;e++){let v=vel[o+e]*damp+(e===1?g*dt:0);v=clamp(v,-6,6);q[o+e]=p[o+e];p[o+e]+=v*dt;}}
  const GU=+process.env.GUIA||.02;for(let i=0;i<parts[1].base;i++){if(!inv[i])continue;const aa=Math.abs((i%201)/100-1),k=i<201*3||aa>.97?GU*2.5:GU*.06;for(let e=0;e<3;e++)p[i*3+e]+=(pos[i*3+e]-p[i*3+e])*k;}
  if(s%8===0)neighbours();
  for(let it=0;it<2;it++)for(let c=0;c<C;c++){const a=ca[c],b=cb[c],w=inv[a]+inv[b];if(!w)continue;const A=a*3,B=b*3,x=p[A]-p[B],y=p[A+1]-p[B+1],z=p[A+2]-p[B+2],l=Math.sqrt(x*x+y*y+z*z)||1e-9;
    const f=(l-cl[c])/(l*(w+ck[c]/(dt*dt)*.02)),u=f*inv[a],v=f*inv[b];p[A]-=x*u;p[A+1]-=y*u;p[A+2]-=z*u;p[B]+=x*v;p[B+1]+=y*v;p[B+2]+=z*v;}
  for(const [a,b] of UNION)for(let e=0;e<3;e++)p[a*3+e]=p[b*3+e];
  for(let c=0;c<np;c++){const a=pa[c],b=pb[c],w=inv[a]+inv[b];if(!w)continue;const A=a*3,B=b*3,x=p[A]-p[B],y=p[A+1]-p[B+1],z=p[A+2]-p[B+2],l=Math.sqrt(x*x+y*y+z*z)||1e-9;if(l>=TH)continue;
    const f=(l-TH)/(l*w)*.7,u=f*inv[a],v=f*inv[b];p[A]-=x*u;p[A+1]-=y*u;p[A+2]-=z*u;p[B]+=x*v;p[B+1]+=y*v;p[B+2]+=z*v;}
  for(let i=0;i<N;i++){if(!inv[i])continue;const o=i*3,w=[p[o],p[o+1],p[o+2]],d=E.D(w)-GAP;if(d<0){
      const gx=E.D([w[0]+EPS,w[1],w[2]])-d-GAP,gy=E.D([w[0],w[1]+EPS,w[2]])-d-GAP,gz=E.D([w[0],w[1],w[2]+EPS])-d-GAP,l=Math.hypot(gx,gy,gz)||1,m=Math.max(d,-.12);
      p[o]-=gx/l*m;p[o+1]-=gy/l*m;p[o+2]-=gz/l*m;for(let e=0;e<3;e++)q[o+e]+=(p[o+e]-q[o+e]).valueOf()*(d<0&&i<parts[1].base?.8:.35);}
    for(let e=0;e<3;e++)vel[o+e]=(p[o+e]-q[o+e])/dt;}
  if(s%400===0){let m=0;for(let i=0;i<N*3;i++)m+=vel[i]*vel[i];console.log(s,'v',Math.sqrt(m/N).toFixed(3),'pares',np);}}
fs.writeFileSync(path.join(__dirname,(process.argv[3]||'tela')+'.bin'),Buffer.from(Float32Array.from(p).buffer));fs.writeFileSync(path.join(__dirname,(process.argv[3]||'tela')+'.json'),JSON.stringify(parts));
