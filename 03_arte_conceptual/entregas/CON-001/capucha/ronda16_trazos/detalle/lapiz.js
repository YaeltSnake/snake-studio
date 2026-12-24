// Dibuja a lapiz una captura. Uso: node lapiz.js captura.raw ancho alto salida.png
const fs=require('fs'),zlib=require('zlib');const [,,IN,w_,h_,OUT]=process.argv,W=+w_,H=+h_,NC=9,b=fs.readFileSync(IN),A=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
const cl=(v,a=0,c=1)=>v<a?a:v>c?c:v,ss=(a,c,v)=>{v=cl((v-a)/(c-a));return v*v*(3-2*v);};const at=(x,y,c)=>A[(cl(y|0,0,H-1)*W+cl(x|0,0,W-1))*NC+c];
let sem=5;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647;};const N=512,ns=Float32Array.from({length:N*N},rnd),nz=(x,y)=>ns[((y|0)&511)*N+((x|0)&511)];
const sm=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return (nz(i,j)*(1-u)+nz(i+1,j)*u)*(1-v)+(nz(i,j+1)*(1-u)+nz(i+1,j+1)*u)*v;};
// tono suavizado sin cruzar piezas
const T=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const id=at(x,y,1),d=at(x,y,2);if(!id){T[y*W+x]=1;continue;}let s=0,k=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const X=x+i,Y=y+j;if(at(X,Y,1)!==id||Math.abs(at(X,Y,2)-d)>.25)continue;const g=Math.exp(-(i*i+j*j)/7);s+=at(X,Y,0)*g;k+=g;}T[y*W+x]=Math.pow(cl(s/k*1.75-.02),1/1.7);}
// lineas: contorno por profundidad o pieza, quiebres por normal
const L=new Float32Array(W*H),SC=W/900;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const c=[1,2,3,4,5].map(k=>at(x,y,k));let e=0,q=0;for(const [i,j] of [[1,0],[0,1],[1,1],[-1,1]]){const o=[1,2,3,4,5].map(k=>at(x+i,y+j,k)),dz=Math.abs(o[1]-c[1]);
    if((o[0]!==c[0]&&dz>.05)||dz>.22)e=Math.max(e,.55+.45*ss(.2,1.5,dz));
    const r=2,p=[3,4,5].map(k=>at(x+i*r,y+j*r,k)),m=[3,4,5].map(k=>at(x-i*r,y-j*r,k));if(o[0]&&c[0]&&at(x-i*r,y-j*r,1)&&dz<.12)q=Math.max(q,ss(.22,.75,1-(p[0]*m[0]+p[1]*m[1]+p[2]*m[2]))*.6);}
  L[y*W+x]=Math.max(e,q);}
const D=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let m=0;const pr=.55+.9*sm(x/60,y/60);for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const l=L[cl(y+j,0,H-1)*W+cl(x+i,0,W-1)];if(l>0)m=Math.max(m,l*ss(0,1,1.25-Math.hypot(i,j)/((.7+2.1*l)*pr*SC)));}D[y*W+x]=m;}
const px=Buffer.alloc(H*(W*3+1)),INK=[43,38,34],PAP=[222,210,190];
// ruido estirado a lo largo del trazo: rayas que siguen la forma
function raya(x,y,ang,len,f,o){const c=Math.cos(ang),s=Math.sin(ang);let v=0;const n=len*2+1;for(let k=-len;k<=len;k++)v+=sm((x+c*k)*f+o,(y+s*k)*f+o*1.7);v/=n;return cl((v-.5)*Math.sqrt(n*f)*1.25+.5);}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=y*(W*3+1)+1+x*3,id=at(x,y,1),gr=sm(x*.9,y*.9);let ink=0;
  if(id){const t=T[y*W+x],d=1-t,nx=at(x,y,3),ny=at(x,y,4),base=-1.0+nx*.3+ny*.12;
    const r1=raya(x,y,base,Math.round(24*SC),.62/SC,0),r2=raya(x,y,base+.3,Math.round(22*SC),.66/SC,99),r3=raya(x,y,base-.8,Math.round(18*SC),.66/SC,211);
    const cap=(r,a)=>ss(1-a-.34,1-a+.34,r)*(a>.02?1:0);
    ink=.62*cap(r1,ss(.16,.62,d)*.8);ink=1-(1-ink)*(1-.6*cap(r2,ss(.42,.85,d)*.9));ink=1-(1-ink)*(1-.65*cap(r3,ss(.66,.97,d)));ink=1-(1-ink)*(1-.6*ss(.55,1,d)*d)*(1-.2*ss(.05,.5,d));
    if(id===4&&!process.env.MASCARA){const hx=at(x,y,6),hy=at(x,y,7),g=(v,w)=>Math.exp(-((v/w)**2));ink=Math.max(ink,.4*g(hx,.018),.4*g(hy-.25+.0*hx,.018));}}
  const wx=x+(sm(x/35,y/35)-.5)*3*SC,wy=y+(sm(x/35+50,y/35)-.5)*3*SC,l1=D[cl(wy|0,0,H-1)*W+cl(wx|0,0,W-1)];
  const vx=x+(sm(x/70+9,y/70)-.5)*13*SC,vy=y+(sm(x/70,y/70+31)-.5)*13*SC,l2=D[cl(vy|0,0,H-1)*W+cl(vx|0,0,W-1)]*.28;
  ink=1-(1-ink)*(1-.93*l1)*(1-l2);ink=cl(ink*(.8+.4*gr));const p=.965+.05*sm(x/2.3,y/2.3);for(let e=0;e<3;e++)px[o+e]=cl(PAP[e]*p*(1-ink)+INK[e]*ink,0,255);}
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^(0xEDB88320&-(c&1));}return (~c)>>>0;},ck=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c]);};
const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2;fs.writeFileSync(OUT,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ck('IHDR',ih),ck('IDAT',zlib.deflateSync(px)),ck('IEND',Buffer.alloc(0))]));
