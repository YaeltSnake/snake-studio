// Sesion 1 (pasadas 1-3): alas, pecho y cola. Lee cuerpo.svg y escribe cuerpo_detalle.svg.
const fs=require('fs'),path=require('path');
let seed=11;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const W='#e6e6e3',BG='#07080b',n=v=>v.toFixed(1);
// trazo de tinta: curva con grosor que nace, engorda y muere
function ink(p0,c,p1,w,o=1,col=W,j=1.2){const L=[],R=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t;
  const x=u*u*p0[0]+2*u*t*c[0]+t*t*p1[0],y=u*u*p0[1]+2*u*t*c[1]+t*t*p1[1];
  const dx=2*u*(c[0]-p0[0])+2*t*(p1[0]-c[0]),dy=2*u*(c[1]-p0[1])+2*t*(p1[1]-c[1]),l=Math.hypot(dx,dy)||1;
  const h=w/2*(.18+.82*Math.sin(Math.PI*Math.min(.95,t*.9+.05)))+(i&&i<10?rnd(-j,j)*.4:0);
  L.push([x-dy/l*h,y+dx/l*h]);R.push([x+dy/l*h,y-dx/l*h]);}
  return `<path d="M${L.concat(R.reverse()).map(q=>n(q[0])+' '+n(q[1])).join('L')}Z" fill="${col}" fill-opacity="${o}"/>`;}
// pluma: silueta, nervio central y barbas
function feather(x,y,len,wid,lean,barbs){const tip=[x+lean,y+len],mid=[x+lean*.2,y+len*.5];
  const at=t=>[(1-t)*(1-t)*x+2*(1-t)*t*mid[0]+t*t*tip[0],(1-t)*(1-t)*y+2*(1-t)*t*mid[1]+t*t*tip[1]];
  let s=`<path d="M${x} ${y}C${x-wid} ${y+len*.15} ${x-wid+lean*.4} ${y+len*.8} ${tip[0]} ${tip[1]}C${x+wid+lean*.4} ${y+len*.8} ${x+wid} ${y+len*.15} ${x} ${y}Z" fill="${BG}"/>`;
  for(let i=0;i<barbs;i++){const t=.06+.86*i/barbs,p=at(t),half=wid*.82*Math.sin(Math.PI*(t*.8+.14));
    for(const d of [-1,1]){const e=[p[0]+d*half*rnd(.85,1.05),p[1]+len*.16*rnd(.8,1.15)];
      s+=ink(p,[p[0]+d*half*.55,p[1]+len*.03],e,rnd(2.6,4),n(rnd(.55,.9)*(d<0?1:.7)));}}
  s+=ink([x,y+2],mid,at(.93),7,.95);
  // borde: izquierdo firme, derecho fino (la luz viene de la izquierda)
  s+=ink([x-wid*.2,y+len*.04],[x-wid*1.02+lean*.2,y+len*.55],tip,7.5,.95);
  s+=ink([x+wid*.2,y+len*.04],[x+wid*1.02+lean*.2,y+len*.55],tip,3.2,.6);
  return s;}
const shape='M42 540C42 370 140 180 236 104L408 214C438 330 445 450 442 560L446 930L482 1110L358 1198C200 1010 45 800 42 540Z';
const hatch=(cx,cy,rx,ry,ang,count,len,o)=>{let s='';for(let i=0;i<count;i++){const t=rnd(0,6.283),r=Math.sqrt(rnd()),x=cx+Math.cos(t)*rx*r,y=cy+Math.sin(t)*ry*r,dx=Math.cos(ang)*len/2,dy=Math.sin(ang)*len/2;
  s+=ink([x-dx,y-dy],[x+rnd(-4,4),y+rnd(-4,4)],[x+dx,y+dy],rnd(3,5),n(o*(1-r*.5)),BG,.5);}return s;};
function wing(){let a=`<path d="${shape}" fill="${BG}"/><path d="${shape}" fill="${W}" fill-opacity=".07"/>`;
// se pintan de abajo hacia arriba para que cada hilera monte sobre la siguiente
for(const [y,x0,cnt,len,step] of [[935,262,4,190,50],[835,175,5,185,57],[705,118,6,190,58]])
  for(let c=0;c<cnt;c++){const x=x0+c*step;a+=feather(x,y+[0,30,45,40,30,15][c],len,step*.56,14+(3-c)*3,13);}
for(let c=0;c<9;c++){const x=104+c*42;a+=feather(x,455+(c%2)*14,250+Math.min(c,3)*26,27,12,15);}
for(let r=6;r>=0;r--)for(let c=-1;c<9;c++){const x=118+c*46+(r%2)*23,y=138+r*50;a+=feather(x+rnd(-3,3),y+rnd(-3,3),86,25,(x-300)*.02,8);}
// sombreado a tinta: tramado cruzado y puntillismo
a+=hatch(330,190,170,110,.75,120,62,.8)+hatch(330,185,150,85,-.75,45,48,.55);   // bajo la cabeza
a+=hatch(428,600,55,460,1.0,170,54,.8);                                           // contra el pecho
a+=hatch(370,1060,120,110,.6,75,52,.75)+hatch(370,1060,100,90,-.8,30,40,.5);       // junto a las garras
for(let i=0;i<700;i++){const t=rnd(),y=200+t*880,edge=42+Math.pow(Math.abs(y-560)/640,2)*300,x=edge+Math.pow(rnd(),2)*120+12;
  a+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(rnd(1.6,3.4))}" fill="${BG}" fill-opacity="${n(rnd(.6,1))}"/>`;}
let o=`<clipPath id="ala2"><path d="${shape}"/></clipPath><g clip-path="url(#ala2)">${a}</g>`;
// contorno de pluma viva
o+=ink([236,104],[45,300],[42,540],16)+ink([42,520],[45,800],[220,1020],17)+ink([205,1000],[290,1110],[360,1198],13);
for(let i=0;i<70;i++){const t=i/70,u=1-t,x=u*u*u*236+3*u*u*t*120+3*u*t*t*42+t*t*t*42,y=u*u*u*104+3*u*u*t*195+3*u*t*t*380+t*t*t*560;
  o+=ink([x+4,y],[x-6,y+14],[x-rnd(4,16),y+rnd(20,40)],4.5,.7);}
return o;}
const left=wing(),right=wing();
const wings=left+`<g transform="matrix(-1 0 0 1 1282 0)">${right.replace(/ala2/g,'ala3')}</g>`;
// pecho: plumas cortas en la misma reticula de rombos
const chest='M408 214Q642 250 874 214C845 330 838 450 840 560L836 930L800 1110L482 1110L446 930L442 560C445 450 438 330 408 214Z';
let c=`<path d="${chest}" fill="${BG}"/>`;
for(let r=15;r>=-1;r--)for(let k=-1;k<8;k++){const x=434+k*75+(r%2?37.5:0)+rnd(-3,3),y=215+r*62+rnd(-3,3);c+=feather(x,y,112,29,(x-642)*.03,7);}
c+=hatch(642,250,240,70,.75,110,55,.8)+hatch(455,640,40,460,1.0,90,50,.75)+hatch(828,640,40,460,-1.0,90,50,.75)+hatch(642,1085,200,55,.7,70,48,.7);
const pecho=`<clipPath id="pecho2"><path d="${chest}"/></clipPath><g clip-path="url(#pecho2)">${c}</g>`
 +['M408 214C438 330 445 450 442 560C440 850 446 930 482 1110','M874 214C844 330 837 450 840 560C842 850 836 930 800 1110'].map(d=>`<path d="${d}" fill="none" stroke="${BG}" stroke-width="34"/>`).join('')
 +ink([408,214],[450,400],[442,560],15)+ink([442,560],[440,850],[482,1110],15)+ink([874,214],[832,400],[840,560],15)+ink([840,560],[842,850],[800,1110],15);
// cola: plumas largas y bandas a tinta
const tail='M412 1205L872 1205L902 1368L852 1352L800 1400L748 1362L696 1404L642 1366L590 1404L538 1362L486 1400L434 1352L382 1368Z';
let t=`<path d="${tail}" fill="${BG}"/>`;
for(let k=0;k<9;k++){const x=438+k*51;t+=feather(x,1150+(k%2)*8,250,34,(x-642)*.14,14);}
t+=hatch(642,1215,260,30,.8,90,40,.85);
for(const [x0,x1,y,w] of [[402,882,1262,15],[392,892,1330,13]])t+=ink([x0,y],[642,y+36],[x1,y],w);
const cola=`<clipPath id="cola2"><path d="${tail}"/></clipPath><g clip-path="url(#cola2)">${t}</g>`
 +ink([412,1205],[398,1290],[382,1368],9)+ink([872,1205],[886,1290],[902,1368],9)+ink([412,1205],[642,1212],[872,1205],9);
const src=fs.readFileSync(path.join(__dirname,'cuerpo.svg'),'utf8'),mark='<clipPath id="pecho">',garras='<path d="M403 975';
if(!src.includes(mark)||!src.includes(garras))throw Error('sin marca');
// orden: alas; pecho y cola cubren los anteriores; las garras quedan encima
fs.writeFileSync(path.join(__dirname,'cuerpo_detalle.svg'),src.replace(mark,wings+mark).replace(garras,pecho+cola+garras));

// ---- Sesion 2a: cara, orejas y patas (coordenadas de cabeza.js para la cara) ----
let out=fs.readFileSync(path.join(__dirname,'cuerpo_detalle.svg'),'utf8');
const put=(mark,str)=>{const i=out.indexOf(mark);if(i<0)throw Error('sin marca '+mark);out=out.slice(0,i)+str+out.slice(i);};
const both=s=>s+`<g transform="matrix(-1 0 0 1 1282 0)">${s}</g>`;
let face='';
// disco facial: tres capas de plumillas radiales alrededor de cada ojo
for(const cx of [458,824])for(const [r0,r1,count,w,col,o] of [[215,285,120,9,BG,.8],[170,235,130,5,W,.85],[228,300,110,6,W,.7]])
  for(let i=0;i<count;i++){const a=i/count*6.283+rnd(-.04,.04),r=rnd(r0,r0+25),e=rnd(r1-20,r1+15),b=a+.07;
    face+=ink([cx+Math.cos(a)*r,662+Math.sin(a)*r],[cx+Math.cos(b)*(r+e)/2,662+Math.sin(b)*(r+e)/2],[cx+Math.cos(a)*e,662+Math.sin(a)*e],rnd(w*.6,w),n(o*rnd(.7,1)),col);}
// orejas: penachos en capas
let ear='';for(let i=0;i<190;i++){const t=rnd(),x=158+t*215+rnd(-12,40),y=165+t*190+rnd(-5,140),dx=rnd(18,48),dy=rnd(35,85);
  ear+=ink([x,y],[x+dx*.2,y+dy*.6],[x+dx,y+dy],rnd(5,10),n(rnd(.55,1)),i%4?W:BG);}
face+=both(ear);
// frente, sombra bajo las cejas y mentón
face+=both(hatch(360,515,120,38,.7,55,40,.9)+hatch(560,600,45,40,1.1,30,34,.8));
face+=hatch(642,975,215,55,1.35,130,46,.8)+hatch(642,330,150,30,1.57,45,34,.6);
put('</g><path d="M145 140',face);
// iris estriado
let iris='';for(const cx of [458,824])for(let i=0;i<76;i++){const a=i/76*6.283,r=rnd(62,68),e=rnd(73,79);
  iris+=ink([cx+Math.cos(a)*r,662+Math.sin(a)*r],[cx+Math.cos(a+.03)*70,662+Math.sin(a+.03)*70],[cx+Math.cos(a)*e,662+Math.sin(a)*e],3.6,n(rnd(.6,1)));}
put('<path d="M360 556',iris);
// penachos que rompen el contorno de las orejas
let tuft='';for(let i=0;i<34;i++){const t=i/34,x=150+t*45+rnd(-2,4),y=170+t*300;tuft+=ink([x+8,y+25],[x-2,y+8],[x-rnd(6,18),y-rnd(8,26)],5,n(rnd(.6,.95)));}
put('<path d="M238 258C340',both(tuft));
// patas
function foot(x){let g='';
  // dedos: volumen con articulaciones, escamas y luz desde la izquierda
  for(const [a,m,b,wd] of [[-48,-92,-86,44],[48,92,86,44],[0,-4,0,50]]){
    const p0=[x+a,968],c=[x+m,1005],p1=[x+b,1100],N=30,L=[],R=[];
    const at=t=>{const u=1-t,px=u*u*p0[0]+2*u*t*c[0]+t*t*p1[0],py=u*u*p0[1]+2*u*t*c[1]+t*t*p1[1];
      let dx=2*u*(c[0]-p0[0])+2*t*(p1[0]-c[0]),dy=2*u*(c[1]-p0[1])+2*t*(p1[1]-c[1]);const l=Math.hypot(dx,dy);dx/=l;dy/=l;
      const h=wd/2*(1.05-.3*t+.2*Math.exp(-((t-.42)**2)/.006)+.24*Math.exp(-((t-.82)**2)/.006));
      return {px,py,dx,dy,h,q:(k,f=0)=>[px-dy*h*k+dx*f,py+dx*h*k+dy*f]};};
    for(let i=0;i<=N;i++){const s_=at(i/N);L.push(s_.q(1));R.push(s_.q(-1));}
    const d='M'+L.concat(R.reverse()).map(q=>n(q[0])+' '+n(q[1])).join('L')+'Z';
    g+=`<path d="${d}" fill="${BG}" stroke="${BG}" stroke-width="16"/><path d="${d}" fill="${W}" fill-opacity=".2"/>`;
    // k>0 es el lado izquierdo de un dedo que baja
    for(let j=0;j<9;j++){const s_=at((j+.5)/9.3);g+=ink(s_.q(.92,-2),s_.q(.3,13),s_.q(-.35,1),5.5,.95);}   // escudos superiores
    for(let j=0;j<260;j++){const k=rnd(-.95,.95),s_=at(rnd(.02,.98)),q=s_.q(k);
      g+=`<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(rnd(1.2,2.8))}" fill="${W}" fill-opacity="${n(Math.max(.1,.25+.65*(k+1)/2+rnd(-.15,.15)))}"/>`;}
    for(let j=0;j<14;j++){const s_=at(j/14+rnd(0,.03));g+=ink(s_.q(-.95,-3),s_.q(-.75,4),s_.q(-.25,7),5,.85,BG);}       // sombra derecha
    g+=ink(at(0).q(1),at(.5).q(1.12),at(1).q(1),6,.95)+ink(at(0).q(-1),at(.5).q(-1.08),at(1).q(-1),2.8,.55);
    // garra curva
    const [tx,ty]=p1,k=b===0?-.35:Math.sign(b),claw=`M${tx-16} ${ty-6}Q${tx+k*4} ${ty-18} ${tx+17} ${ty-5}C${tx+26+k*14} ${ty+28} ${tx+12+k*22} ${ty+68} ${tx+k*4-10} ${ty+84}C${tx+6+k*12} ${ty+52} ${tx-4+k*4} ${ty+26} ${tx-16} ${ty-6}Z`;
    g+=`<path d="${claw}" fill="${BG}" stroke="${BG}" stroke-width="12"/><path d="${claw}" fill="${W}" fill-opacity=".3" stroke="${W}" stroke-width="4"/>`
     +ink([tx-8,ty-2],[tx+4+k*8,ty+30],[tx+k*5-7,ty+76],9,.95);}
  // plumon: se pinta al final para cubrir el nacimiento de los dedos
  g+=`<path d="M${x-88} 985Q${x-95} 885 ${x} 878Q${x+95} 885 ${x+88} 985Q${x+40} 965 ${x} 990Q${x-40} 965 ${x-88} 985Z" fill="${BG}"/>`;
  for(let i=0;i<190;i++){const px=x+rnd(-85,85),py=rnd(885,985),lean=(px-x)*.2;
    g+=ink([px,py-10],[px+lean*.3,py+8],[px+lean+rnd(-5,5),py+rnd(22,40)],rnd(2.5,5),n(rnd(.35,.8)*(px<x?1:.65)));}
  return g;}
const i0=out.indexOf('<path d="M403 975'),i1=out.indexOf('<g transform="translate(0 -800)"><defs>');
if(i0<0||i1<i0)throw Error('sin patas');
out=out.slice(0,i0)+[515,767].map(x=>`<ellipse cx="${x+(x<642?-12:12)}" cy="1085" rx="150" ry="175" fill="${BG}" fill-opacity=".55"/><g transform="translate(${x+(x<642?-22:22)} 1095) scale(1.3) translate(${-x} -1095)">${foot(x)}</g>`).join("")+out.slice(i1);
fs.writeFileSync(path.join(__dirname,'cuerpo_detalle.svg'),out);
