// Capucha natural [PROPUESTA]: tela sencilla que abraza la mascara canon; debajo, solo sombra.
// Genera busto_natural.png (1000x1250). Uso: node natural.js
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const S=2,W=1000*S,H=1250*S;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l);};
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

// ruido suave para que la tela no sea perfecta
const hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s);};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v-.5;}

function spline(p,t,closed){const n=p.length,m=closed?n:n-1,s=closed?((t%1)+1)%1*m:clamp(t)*m,i=Math.min(Math.floor(s),m-1),f=s-i;
  const at=k=>closed?p[(k+n)%n]:p[clamp(k,0,n-1)],[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f));}

// pliegues: crestas (A>0) y valles (A<0) a lo largo de una curva, mas anchos en medio
const fold=(pts,A,w)=>({A,w,seg:Array.from({length:41},(_,i)=>spline(pts,i/40))});
function near(seg,x,y){let best=1e9,t=0,side=0;
  for(let i=0;i<seg.length-1;i++){const [ax,ay]=seg[i],[bx,by]=seg[i+1],dx=bx-ax,dy=by-ay,h=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)),
    d=Math.hypot(x-ax-dx*h,y-ay-dy*h);if(d<best){best=d;t=(i+h)/(seg.length-1);side=Math.sign(dx*(y-ay)-dy*(x-ax));}}
  return [best,t,side];}
function disp(folds,x,y){let z=0;for(const f of folds){const [d,t]=near(f.seg,x,y);if(d<f.w*3)z+=f.A*Math.exp(-Math.pow(d/f.w,1.35))*Math.pow(Math.sin(Math.PI*(.06+.88*t)),.8);}return z;}


// borde de la abertura: pegado a la mascara, ligeramente irregular como la tela
const rim=[[502,268,186],[590,276,174],[650,304,146],[682,364,116],[672,456,102],[660,552,104],[654,656,104],[630,766,100],[578,860,104],[502,926,108],[424,862,104],[370,764,100],[345,652,104],[340,548,104],[327,454,102],[318,364,116],[350,302,146],[412,276,174]];
const out=[[506,150,-10],[634,172,-20],[732,262,-30],[782,398,-34],[786,540,-28],[782,680,-6],[800,792,20],[842,890,30],[742,962,50],[506,990,80],[262,968,50],[160,892,30],[200,790,20],[218,678,-6],[212,540,-28],[216,394,-34],[270,266,-30],[376,176,-20]];
const rimAt=u=>spline(rim,u,true),outAt=u=>spline(out,u,true);

// pocas arrugas, anchas y suaves
const hoodFolds=[
  fold([[520,156],[524,200],[508,262]],9,14),
  fold([[742,300],[764,480],[736,640],[690,800]],17,24),
  fold([[760,620],[706,790],[596,912]],-14,17),
  fold([[282,288],[240,450],[262,640],[318,820]],19,26),
  fold([[236,600],[304,800],[418,928]],-14,18),
  fold([[806,780],[720,900],[588,950]],12,20),
  fold([[190,800],[292,914],[420,956]],13,20)];
const bodyFolds=[
  fold([[826,900],[850,1060],[872,1290]],26,34), fold([[738,950],[720,1100],[702,1290]],-24,30),
  fold([[626,980],[614,1130],[632,1290]],18,28), fold([[182,912],[168,1070],[134,1290]],28,36),
  fold([[292,950],[316,1110],[300,1290]],-28,30), fold([[420,990],[428,1140],[452,1290]],16,26)];
const top=[[0,800],[210,804],[300,838],[380,884],[430,934],[462,996],[482,1080],[492,1180],[496,1300]];
const topY=d=>{for(let i=0;i<top.length-1;i++)if(d<=top[i+1][0])return top[i][1]+(top[i+1][1]-top[i][1])*(d-top[i][0])/(top[i+1][0]-top[i][0]);return 1300;};
const bodyZ=(x,y,v)=>{const d=Math.abs(x-500);return 44-190*Math.pow(d/492,4)-130*Math.pow(1-smooth(v/.16),2)+smooth((492-d)/46)*disp(bodyFolds,x,y)*smooth(v/.14)+5*noise(x/120,y/200);};

const meshes=[];
function grid(nu,nv,fn,mat){const p=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(fn(i/nu,j/nv));meshes.push({nu,nv,p,mat});}
grid(420,120,(u,v)=>{const a=rimAt(u),b=outAt(u),s=Math.sin(v*Math.PI/2),c=1-Math.cos(v*Math.PI/2);
  const x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s,k=smooth(v/.2);
  const z=a[2]+(b[2]-a[2])*c+40*Math.sin(v*Math.PI)+k*(disp(hoodFolds,x,y)+5*noise(x/90,y/150))-60*smooth((v-.9)/.1);
  const on=smooth((v-.35)/.65)*smooth((y-800)/140),bz=bodyZ(x,y,clamp((y-topY(Math.abs(x-500)))/400))+12+disp(hoodFolds,x,y)*.6;
  return [x,y,z+(bz-z)*on];},0);
// canto de la tela, fino
grid(420,10,(u,v)=>{const a=rimAt(u),b=rimAt(u+.002),t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),n1=norm(cr(t,[0,0,1])),n2=cr(n1,t),g=v*Math.PI*2;
  return [0,1,2].map(k=>a[k]+3.2*(Math.cos(g)*n1[k]+Math.sin(g)*n2[k]));},1);
grid(420,30,(u,v)=>{const a=rimAt(u);return [a[0]+(500-a[0])*.22*v,a[1]+(540-a[1])*.22*v,a[2]-220*v];},2);
grid(520,260,(u,v)=>{const x=8+u*984,d=Math.abs(x-500),y0=topY(d)+3*noise(x/90,3),y=y0+v*(1310-y0);return [x,y,bodyZ(x,y,v)];},3);
// normales por vertice
for(const m of meshes){const {nu,nv,p}=m,at=(i,j)=>p[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];m.n=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=at(i+1,j),b=at(i-1,j),c=at(i,j+1),d=at(i,j-1);
    let n=norm(cr([a[0]-b[0],a[1]-b[1],a[2]-b[2]],[c[0]-d[0],c[1]-d[1],c[2]-d[2]]));if(n[2]<0)n=n.map(v=>-v);m.n.push(n);}}

function raster(w,h,project,put){for(const m of meshes){const {nu,nv,p}=m,q=p.map(project);
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;for(const t of [[a,b,d],[a,d,c]]){
    const [A,B,C]=t.map(k=>q[k]),den=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(den)<1e-9)continue;
    const x0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0]))),x1=Math.min(w-1,Math.ceil(Math.max(A[0],B[0],C[0]))),
          y0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1]))),y1=Math.min(h-1,Math.ceil(Math.max(A[1],B[1],C[1])));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const l1=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/den,l2=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/den,l3=1-l1-l2;
      if(l1<-.001||l2<-.001||l3<-.001)continue;put(y*w+x,l1*A[2]+l2*B[2]+l3*C[2],m,t,l1,l2,l3);}}}}}

const zb=new Float32Array(W*H).fill(-1e9),nb=new Float32Array(W*H*3),mb=new Int8Array(W*H).fill(-1);
raster(W,H,v=>[v[0]*S,v[1]*S,v[2]],(k,z,m,t,a,b,c)=>{if(z<=zb[k])return;zb[k]=z;mb[k]=m.mat;for(let e=0;e<3;e++)nb[k*3+e]=a*m.n[t[0]][e]+b*m.n[t[1]][e]+c*m.n[t[2]][e];});

// luz alta y algo frontal, para que el borde de la capucha sombree la frente
const L=norm([-.36,-.68,.62]),U=norm(cr([0,1,0],L)),V=cr(L,U),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const SW=1500,T=1.25,toL=v=>[dot(v,U)/T+SW*.3,dot(v,V)/T+SW*.3,dot(v,L)],sm=new Float32Array(SW*SW).fill(-1e9);
raster(SW,SW,toL,(k,z)=>{if(z>sm[k])sm[k]=z;});
function lit(p,r=2.6){const [x,y,z]=toL(p);let s=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const a=Math.round(x+i*r),b=Math.round(y+j*r);s+=(a<0||b<0||a>=SW||b>=SW||z>sm[b*SW+a]-8)?1:0;}return s/49;}

// lee la mascara canon (PNG RGB o RGBA de 8 bits)
function png(file){const b=fs.readFileSync(file);let o=8,w,h,n,idat=[];
  while(o<b.length){const len=b.readUInt32BE(o),t=b.toString('ascii',o+4,o+8),d=b.subarray(o+8,o+8+len);
    if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);n=d[9]===6?4:3;}if(t==='IDAT')idat.push(d);o+=12+len;}
  const raw=zlib.inflateSync(Buffer.concat(idat)),px=Buffer.alloc(w*h*n),st=w*n;
  for(let y=0;y<h;y++){const f=raw[y*(st+1)];for(let i=0;i<st;i++){const a=i>=n?px[y*st+i-n]:0,u=y?px[(y-1)*st+i]:0,c=y&&i>=n?px[(y-1)*st+i-n]:0;
    let p=0;if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=(a+u)>>1;else if(f===4){const q=a+u-c,pa=Math.abs(q-a),pb=Math.abs(q-u),pc=Math.abs(q-c);p=pa<=pb&&pa<=pc?a:pb<=pc?u:c;}
    px[y*st+i]=(raw[y*(st+1)+1+i]+p)&255;}}
  return {w,h,n,px};}
const tx=png(path.join(__dirname,'../mascara/mascara_transparente.png'));
const MS=.9,CY=540;   // escala y altura de la mascara en el lienzo
const maskZ=(mx,my)=>148-100*Math.pow((mx-400)/195,2)-34*Math.pow(clamp((my-500)/200),2)-30*Math.pow(clamp((300-my)/170),2);
function texel(u,v){const x=Math.floor(u),y=Math.floor(v),fx=u-x,fy=v-y,r=[0,0,0,0];
  for(const [i,j,k] of [[0,0,(1-fx)*(1-fy)],[1,0,fx*(1-fy)],[0,1,(1-fx)*fy],[1,1,fx*fy]]){const a=x+i,b=y+j;if(a<0||b<0||a>=tx.w||b>=tx.h)continue;
    const o=(b*tx.w+a)*tx.n,al=(tx.n===4?tx.px[o+3]:255)/255*k;r[0]+=tx.px[o]*al;r[1]+=tx.px[o+1]*al;r[2]+=tx.px[o+2]*al;r[3]+=al;}
  if(r[3])for(let e=0;e<3;e++)r[e]/=r[3];return r;}
const mask=new Float32Array(W*H*4),mz=new Float32Array(W*H).fill(-1e9);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const mx=(x/S-500)/MS+400,my=(y/S-CY)/MS+416;if(mx<170||mx>630||my<100||my>730)continue;
  const c=texel((mx-170)*4,(my-100)*4);if(c[3]<.004)continue;const k=y*W+x,z=maskZ(mx,my);
  // sombra proyectada por la capucha y caida de luz hacia los lados y arriba
  const sh=lit([x/S,y/S,z],4.2),lado=1-.6*smooth((Math.abs(mx-400)-95)/100),alto=1-.6*smooth((430-my)/190),g=(.3+.7*sh)*lado*alto;
  mask[k*4]=c[0]*g;mask[k*4+1]=c[1]*g;mask[k*4+2]=c[2]*g;mask[k*4+3]=c[3];mz[k]=z;}
// la mascara tambien da sombra sobre la tela
for(let y=0;y<H;y+=1)for(let x=0;x<W;x+=1){const k=y*W+x;if(mask[k*4+3]<.9||mz[k]<-1e8)continue;const [a,b,c]=toL([x/S,y/S,mz[k]]),i=Math.round(a),j=Math.round(b);if(i>=0&&j>=0&&i<SW&&j<SW&&c>sm[j*SW+i])sm[j*SW+i]=c;}

const sum=new Float64Array((W+1)*(H+1)),cnt=new Float64Array((W+1)*(H+1));
for(let y=0;y<H;y++){let a=0,b=0;for(let x=0;x<W;x++){const k=y*W+x;if(mb[k]>=0){a+=zb[k];b++;}const o=(y+1)*(W+1)+x+1;sum[o]=sum[o-W-1]+a;cnt[o]=cnt[o-W-1]+b;}}
function around(x,y,r){const x0=Math.max(0,x-r),x1=Math.min(W,x+r+1),y0=Math.max(0,y-r),y1=Math.min(H,y+r+1),f=t=>t[y1*(W+1)+x1]-t[y0*(W+1)+x1]-t[y1*(W+1)+x0]+t[y0*(W+1)+x0];return f(sum)/(f(cnt)||1);}
const hole=Array.from({length:90},(_,i)=>rimAt(i/90));
const inside=(x,y)=>{let c=false;for(let i=0,j=hole.length-1;i<hole.length;j=i++){const p=hole[i],q=hole[j];if((p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])c=!c;}return c;};
const img=new Float32Array(W*H*3);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x,mat=mb[k];let v=3;
  if(mat>=0&&mat!==2&&!(mat===3&&inside(x/S,y/S))){
    const n=norm([nb[k*3],nb[k*3+1],nb[k*3+2]]),p=[x/S,y/S,zb[k]],sh=lit(p),diff=Math.max(0,(dot(n,L)+.3)/1.3),graze=1-Math.max(0,n[2]);
    v=4+66*Math.pow(diff,2.1)*(.25+.75*sh)+30*Math.pow(graze,2.6)*(.3+.7*Math.max(0,-n[0]*.6-n[1]*.8))*(.5+.5*sh)+22*Math.pow(graze,3)*Math.max(0,n[0]);
    v*=1-clamp((around(x,y,24*S)-zb[k])/36)*.5-clamp((around(x,y,6*S)-zb[k])/12)*.25;
    if(mat===1)v*=1.08;
    v*=1-.45*smooth((y/S-1060)/190);
    v*=1+.16*noise(x/3.1,y/3.1)+.1*noise(x/14,y/5);v+=2.4*noise(x/2.1,y/2.1);
  }
  v=Math.max(0,v);const c=[v*1.08,v*1.09,v*1.14];
  const a=mz[k]>(mb[k]>=0&&mb[k]!==2&&!(mb[k]===3&&inside(x/S,y/S))?zb[k]:-1e9)?mask[k*4+3]:0;
  for(let e=0;e<3;e++)img[k*3+e]=c[e]*(1-a)+mask[k*4+e]*a;}
// reducir a la mitad y escribir el PNG
const w=W/S,h=H/S,raw=Buffer.alloc(h*(w*3+1));
for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let e=0;e<3;e++){let s=0;for(let j=0;j<S;j++)for(let i=0;i<S;i++)s+=img[((y*S+j)*W+x*S+i)*3+e];raw[y*(w*3+1)+1+x*3+e]=Math.min(255,Math.round(s/S/S));}
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^(0xEDB88320&-(c&1));}return (~c)>>>0;};
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c]);};
const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
fs.writeFileSync(path.join(__dirname,'busto_natural.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));

