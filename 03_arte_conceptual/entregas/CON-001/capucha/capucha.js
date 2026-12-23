// Capucha y tunica de Owl [PROPUESTA]: tela modelada en 3D, una luz y sombras reales.
// Genera capucha.png (1000x1250) y busto.svg (capucha + estatica + mascara). Uso: node capucha.js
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

const rim=[[500,186,150],[656,218,130],[728,320,106],[748,466,90],[728,620,88],[672,748,100],[586,856,116],[500,944,122],[414,856,116],[328,748,100],[272,620,88],[252,466,90],[272,320,106],[344,218,130]];
const out=[[503,46,-6],[682,94,-22],[806,236,-34],[850,436,-36],[842,636,-22],[862,832,20],[748,990,50],[506,1096,60],[262,996,50],[140,840,20],[156,632,-22],[152,424,-36],[194,236,-34],[322,96,-22]];
const hoodFolds=[
  fold([[508,74],[656,146],[768,306],[794,484],[768,660],[790,860]],40,21),
  fold([[550,122],[672,218],[746,366],[760,530],[734,690],[700,840]],-36,17),
  fold([[468,82],[340,156],[236,310],[206,492],[234,656],[206,850]],42,24),
  fold([[444,128],[320,234],[250,388],[242,552],[276,710],[318,860]],-34,19),
  fold([[830,640],[770,800],[668,940],[548,1030]],36,19),
  fold([[800,590],[716,780],[614,902],[516,972]],-28,15),
  fold([[800,880],[706,988],[590,1060]],26,15),
  fold([[172,668],[236,818],[346,948],[470,1030]],38,20),
  fold([[206,608],[282,780],[392,908],[486,968]],-26,15),
  fold([[214,890],[318,994],[440,1062]],24,16),
  fold([[500,54],[512,112],[495,178]],13,13)];
const bodyFolds=[
  fold([[872,940],[850,1085],[890,1290]],46,25), fold([[806,930],[752,1085],[738,1290]],-50,21),
  fold([[724,930],[688,1060],[650,1290]],44,20), fold([[640,1010],[598,1120],[604,1290]],-34,16),
  fold([[128,952],[168,1110],[118,1290]],42,27), fold([[220,926],[276,1095],[260,1290]],-52,23),
  fold([[304,940],[330,1075],[378,1290]],46,22), fold([[398,1020],[426,1130],[402,1290]],-32,15),
  fold([[780,1000],[742,1130],[770,1290]],20,12), fold([[190,1010],[216,1150],[190,1290]],18,12),
  fold([[868,944],[716,996],[590,1100]],20,14), fold([[140,960],[268,1016],[368,1130]],-20,14)];
const flap=fold([[356,900],[470,1040],[566,1160],[618,1300]],1,1).seg;
const bodyZ=(x,y,v)=>{const d=Math.abs(x-500),[fd,,side]=near(flap,x,y),in_=smooth((492-d)/46);
  return 46-190*Math.pow(d/492,4)-130*Math.pow(1-smooth(v/.14),2)+in_*disp(bodyFolds,x,y)*smooth(v/.1)+32/(1+Math.exp(-side*fd/2.5))*smooth(v/.12)+10*noise(x/80,y/150);};
// la capucha se estrecha un poco para que asomen los hombros
for(const f of hoodFolds)for(const q of f.seg)q[0]=500+(q[0]-500)*.95;
for(const q of out)q[0]=500+(q[0]-500)*(q[1]>500&&q[1]<1000?.91:.95);
const rimAt=u=>spline(rim,u,true),outAt=u=>spline(out,u,true);
const meshes=[];
function grid(nu,nv,fn,mat){const p=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(fn(i/nu,j/nv));meshes.push({nu,nv,p,mat});}
const top=[[0,800],[190,766],[292,792],[380,832],[446,866],[476,926],[488,1070],[494,1300]];
const topY=d=>{for(let i=0;i<top.length-1;i++)if(d<=top[i+1][0])return top[i][1]+(top[i+1][1]-top[i][1])*(d-top[i][0])/(top[i+1][0]-top[i][0]);return 1300;};
// capucha: del borde de la abertura hacia atras
grid(420,120,(u,v)=>{const a=rimAt(u),b=outAt(u),s=Math.sin(v*Math.PI/2),c=1-Math.cos(v*Math.PI/2);
  const x=a[0]+(b[0]-a[0])*s,y=a[1]+(b[1]-a[1])*s,k=smooth(v/.16);
  const z=a[2]+(b[2]-a[2])*c+52*Math.sin(v*Math.PI)+k*(disp(hoodFolds,x,y)+9*noise(x/70,y/110))-70*smooth((v-.9)/.1);
  const on=smooth((v-.3)/.7)*smooth((y-790)/150),bz=bodyZ(x,y,clamp((y-topY(Math.abs(x-500)))/400))+14+disp(hoodFolds,x,y)*.6;
  return [x,y,z+(bz-z)*on];},0);
// dobladillo grueso
grid(420,14,(u,v)=>{const a=rimAt(u),b=rimAt(u+.002),t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),n1=norm(cr(t,[0,0,1])),n2=cr(n1,t),g=v*Math.PI*2,r=6;
  return [0,1,2].map(k=>a[k]+r*(Math.cos(g)*n1[k]+Math.sin(g)*n2[k]));},1);
// forro: hacia dentro, se pierde en negro
grid(420,30,(u,v)=>{const a=rimAt(u);return [a[0]+(500-a[0])*.3*v,a[1]+(520-a[1])*.3*v,a[2]-200*v];},2);
// hombros y pecho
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

// mapa de sombras
const L=norm([-.52,-.6,.6]),U=norm(cr([0,1,0],L)),V=cr(L,U),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const SW=1500,T=1.25,toL=v=>[dot(v,U)/T+SW*.3,dot(v,V)/T+SW*.3,dot(v,L)],sm=new Float32Array(SW*SW).fill(-1e9);
raster(SW,SW,toL,(k,z)=>{if(z>sm[k])sm[k]=z;});
function lit(p){const [x,y,z]=toL(p);let s=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=Math.round(x+i*2.2),b=Math.round(y+j*2.2);s+=(a<0||b<0||a>=SW||b>=SW||z>sm[b*SW+a]-7)?1:0;}return s/25;}

// oclusion: cuanto queda hundido cada punto respecto a su entorno
const sum=new Float64Array((W+1)*(H+1)),cnt=new Float64Array((W+1)*(H+1));
for(let y=0;y<H;y++){let a=0,b=0;for(let x=0;x<W;x++){const k=y*W+x;if(mb[k]>=0){a+=zb[k];b++;}const o=(y+1)*(W+1)+x+1;sum[o]=sum[o-W-1]+a;cnt[o]=cnt[o-W-1]+b;}}
function around(x,y,r){const x0=Math.max(0,x-r),x1=Math.min(W,x+r+1),y0=Math.max(0,y-r),y1=Math.min(H,y+r+1),f=(t)=>t[y1*(W+1)+x1]-t[y0*(W+1)+x1]-t[y1*(W+1)+x0]+t[y0*(W+1)+x0];return f(sum)/(f(cnt)||1);}

const inside=(x,y)=>{let c=false;const q=hole;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>y)!==(q[j][1]>y)&&x<(q[j][0]-q[i][0])*(y-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c;};
const hole=Array.from({length:80},(_,i)=>rimAt(i/80));
const HV=norm([L[0],L[1],L[2]+1]),img=new Float32Array(W*H*3);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x,mat=mb[k];let v=4;
  if(mat>=0&&!(mat===3&&inside(x/S,y/S))){
    const n=norm([nb[k*3],nb[k*3+1],nb[k*3+2]]),p=[x/S,y/S,zb[k]],sh=lit(p),diff=Math.max(0,(dot(n,L)+.25)/1.25),graze=1-Math.max(0,n[2]);
    v=4+86*Math.pow(diff,2.3)*(.18+.82*sh)+46*Math.pow(graze,2.6)*(.25+.75*Math.max(0,-n[0]*.6-n[1]*.8))*(.4+.6*sh)+28*Math.pow(graze,3)*Math.max(0,n[0])+6*Math.pow(Math.max(0,dot(n,HV)),8)*sh;
    const occ=clamp((around(x,y,22*S)-zb[k])/30)*.6+clamp((around(x,y,7*S)-zb[k])/12)*.3;v*=1-occ;
    if(mat===1)v=v*1.04+2;if(mat===2)v*=.16*(1-clamp((150-zb[k])/170));
    v*=1-.35*smooth((y/S-1080)/170);
    v*=1+.2*noise(x/3.2,y/3.2)+.12*noise(x/16,y/5);v+=3*noise(x/2.1,y/2.1);
  }
  v=Math.max(0,v);img[k*3]=v*.97;img[k*3+1]=v*.985;img[k*3+2]=v*1.07;}

// reducir a la mitad y escribir el PNG
const w=W/S,h=H/S,raw=Buffer.alloc(h*(w*3+1));
for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let e=0;e<3;e++){let s=0;for(let j=0;j<S;j++)for(let i=0;i<S;i++)s+=img[((y*S+j)*W+x*S+i)*3+e];raw[y*(w*3+1)+1+x*3+e]=Math.min(255,Math.round(s/S/S));}
const crc=b=>{let c=~0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^(0xEDB88320&-(c&1));}return (~c)>>>0;};
const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),l=Buffer.alloc(4),c=Buffer.alloc(4);l.writeUInt32BE(d.length);c.writeUInt32BE(crc(b));return Buffer.concat([l,b,c]);};
const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
fs.writeFileSync(path.join(__dirname,'capucha.png'),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]));

// busto: capucha, rostro de estatica y mascara canon
const s=.88,HEAD='M400 200C296 200 226 296 226 432C226 522 252 602 294 664C326 718 362 766 400 780C438 766 474 718 506 664C548 602 574 522 574 432C574 296 504 200 400 200Z';
const MASK='M400 234C340 232 272 196 206 130C222 200 236 262 232 318C222 352 210 388 214 424C228 482 244 524 266 548C298 578 330 592 352 610C372 642 388 670 400 694C412 670 428 642 448 610C470 592 502 578 534 548C556 524 572 482 586 424C590 388 578 352 568 318C564 262 578 200 594 130C528 196 460 232 400 234Z';
fs.writeFileSync(path.join(__dirname,'busto.svg'),`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1250" width="1000" height="1250">
<defs><filter id="tv" filterUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.21 0.62" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="3.4 0 0 0 -1.25 3.4 0 0 0 -1.25 3.4 0 0 0 -1.25 0 0 0 0 1" result="r"/><feComposite in="r" in2="SourceAlpha" operator="in"/></filter>
<radialGradient id="craneo" gradientUnits="userSpaceOnUse" cx="385" cy="560" r="265"><stop offset=".3" stop-color="#040405" stop-opacity="0"/><stop offset=".72" stop-color="#040405" stop-opacity=".66"/><stop offset="1" stop-color="#040405"/></radialGradient>
<linearGradient id="caida" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="400"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<clipPath id="ch"><path d="${HEAD}"/></clipPath></defs>
<image href="capucha.png" width="1000" height="1250"/>
<g transform="translate(${500-400*s} ${500-416*s}) scale(${s})"><g clip-path="url(#ch)"><g filter="url(#tv)"><rect width="800" height="1000"/></g><path d="${HEAD}" fill="url(#craneo)"/></g><rect x="222" y="190" width="356" height="170" fill="#040405"/></g>
<image href="../mascara/mascara_transparente.png" x="${500+(170-400)*s}" y="${500+(100-416)*s}" width="${460*s}" height="${630*s}"/>
<g transform="translate(${500-400*s} ${500-416*s}) scale(${s})"><path d="${MASK}" fill="url(#caida)"/></g>
</svg>\n`);
