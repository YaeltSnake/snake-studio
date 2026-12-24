// Separa el cuello de la tunica para que las telas no se atraviesen. Uso: node capas.js  (t1_sim.bin -> t1.bin)
const fs=require('fs'),b=fs.readFileSync(__dirname+'/t1_sim.bin'),P=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),[,C,T]=JSON.parse(fs.readFileSync(__dirname+'/t1.json'));
const g=(q,i,j)=>{i=(i+q.nu)%q.nu;j=Math.max(0,Math.min(q.nv-1,j));const k=(q.base+j*q.nu+i)*3;return [P[k],P[k+1],P[k+2]];},sub=(a,b)=>a.map((x,e)=>x-b[e]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const H=.4,G=new Map(),key=p=>p.map(x=>Math.floor(x/H)).join();
for(let j=0;j<T.nv;j++)for(let i=0;i<T.nu;i++){const p=g(T,i,j);let n=cr(sub(g(T,i+2,j),g(T,i-2,j)),sub(g(T,i,j+2),g(T,i,j-2)));const l=Math.hypot(...n)||1;n=n.map(x=>x/l);if(dot(n,[p[0],1.2,p[2]+1.3])<0)n=n.map(x=>-x);const k=key(p);if(!G.has(k))G.set(k,[]);G.get(k).push([p,n]);}
const cerca=p=>{const c=p.map(x=>Math.floor(x/H));let m=H*H,q=null;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const t of G.get([c[0]+x,c[1]+y,c[2]+z].join())||[]){const d=sub(p,t[0]),r=dot(d,d);if(r<m){m=r;q=t;}}return q&&[dot(sub(p,q[0]),q[1]),q[1]];};
// 1) que parte va encima (+1) o debajo (-1); las islas pequeñas toman el lado de su entorno
const n=C.nu*C.nv,L=new Int8Array(n);for(let k=0;k<n;k++){const r=cerca(g(C,k%C.nu,k/C.nu|0));L[k]=!r||r[0]>0?1:-1;}
{let F=Float32Array.from(L);for(let r=0;r<30;r++){const O=F.slice();for(let k=0;k<n;k++){const i=k%C.nu,j=k/C.nu|0,f=(a,b)=>O[Math.max(0,Math.min(C.nv-1,b))*C.nu+(a+C.nu)%C.nu];F[k]=j<4?1:(f(i,j)*2+f(i-1,j)+f(i+1,j)+f(i,j-1)+f(i,j+1))/6;}}for(let k=0;k<n;k++)L[k]=F[k]>0?1:-1;}
const visto=new Uint8Array(n);let islas=0;for(let k=0;k<n;k++){if(visto[k])continue;const c=[k];visto[k]=1;for(let h=0;h<c.length;h++){const i=c[h]%C.nu,j=c[h]/C.nu|0;for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){if(j+y<0||j+y>=C.nv)continue;const m=(j+y)*C.nu+(i+x+C.nu)%C.nu;if(!visto[m]&&L[m]===L[k]){visto[m]=1;c.push(m);}}}
  const arriba=c.some(m=>m<C.nu);if(L[k]>0?!arriba:c.length<900){islas++;console.log('isla',c.length,'lado',L[k]);for(const m of c)L[m]=-L[m];}}
// 2) cada zona se aparta hacia su lado; la correccion se difumina
const GAP=.1;for(let it=0;it<25;it++){const D=new Float32Array(n*3);
  for(let k=C.nu*3;k<n;k++){const r=cerca(g(C,k%C.nu,k/C.nu|0));if(!r)continue;const falta=GAP-r[0]*L[k];if(falta>0)for(let e=0;e<3;e++)D[k*3+e]=r[1][e]*L[k]*Math.min(falta,.1)*.6;}
  for(let r=0;r<3;r++){const O=D.slice();for(let j=3;j<C.nv-1;j++)for(let i=0;i<C.nu;i++)for(let e=0;e<3;e++){const f=(a,b)=>O[(b*C.nu+(a+C.nu)%C.nu)*3+e];D[(j*C.nu+i)*3+e]=f(i,j)*.5+(f(i-1,j)+f(i+1,j)+f(i,j-1)+f(i,j+1))*.125;}}
  for(let k=C.nu*9;k<n*3;k++)P[C.base*3+k]+=D[k];}
let mal=0;for(let k=C.nu*3;k<n;k++){const r=cerca(g(C,k%C.nu,k/C.nu|0));if(r&&r[0]*L[k]<0)mal++;}
console.log('islas',islas,'cruces restantes',mal);fs.writeFileSync(__dirname+'/t1.bin',Buffer.from(P.buffer));
