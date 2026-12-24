// Todo depende solo del segundo t: por eso se puede pausar, regresar y saltar a cualquier punto.
'use strict';
// ---------- tiempos (segundos) ----------
// Las ventanas llevan su propio reloj (T.error a T.corte); hora() lo coloca dentro de la secuencia.
const T={error:2.4,atasco:7.9,limpia:13.3,ojos:14.0,corte:14.95,sienta:1.8,so:4.13};
const PAUSA=[21.7,24.4],K=PAUSA[1]-4.5,hora=t=>t<PAUSA[0]?t-17.2:t<PAUSA[1]?4.5:t-K;
const A=T.apagon=K+T.corte;Object.assign(T,{reflejo:A+1.1,brillo:A+5.8,brilloFin:A+8.7,enciende:A+10.6,verde:A+15.3,rompe:A+16.5,estatica:A+18.6,fin:A+21.6});
const ESCENAS=[[0,'Cuarto'],[T.so,'Sistema'],[17.2+T.error,'Error'],[K+T.atasco,'Atasco'],[T.apagon,'Apagón'],[T.enciende,'Noctodes'],[T.estatica,'Estática']];
const DUR=T.fin; // aquí entrará Owl cuando su animación esté aprobada
const $=i=>document.getElementById(i),cv=$('c'),G=cv.getContext('2d');
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),paso=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x);};
const azar=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const pant=lienzo(1920,1080),g=pant.getContext('2d'); // lo que muestra la laptop; G es lo que ve el jugador
let sem=20261223;const R=(a=0,b=1)=>{sem|=0;sem=sem+0x6D2B79F5|0;let q=Math.imul(sem^sem>>>15,1|sem);q=q+Math.imul(q^q>>>7,61|q)^q;return a+(b-a)*(((q^q>>>14)>>>0)/4294967296);};

// ---------- ventanas de diseño propio (escritorio a 960x540, se amplía x2 sin suavizar) ----------
const LUZ='#f1ede0',CARA='#cbc7ba',SOM='#8a867b',OSC='#2b2932',FUENTE='Tahoma,Verdana,sans-serif';
function bisel(c,x,y,w,h,hund){c.fillStyle=OSC;c.fillRect(x,y,w,h);c.fillStyle=hund?SOM:LUZ;c.fillRect(x,y,w-1,h-1);c.fillStyle=hund?LUZ:SOM;c.fillRect(x+1,y+1,w-2,h-2);c.fillStyle=CARA;c.fillRect(x+1,y+1,w-3,h-3);}
function barraTit(c,w,tit,act){c.fillStyle=act?'#43315f':'#78747f';c.fillRect(3,3,w-6,15);c.fillStyle=act?'#6d4f8f':'#8c8892';for(let i=0;i<4;i++)c.fillRect(3,4+i*4,w-6,1);
  c.fillStyle=act?'#43315f':'#78747f';c.font='bold 10px '+FUENTE;const tw=Math.min(w-40,c.measureText(tit).width+8);c.fillRect(3,3,tw+3,15);c.fillStyle=act?'#fff':'#d6d3da';c.save();c.beginPath();c.rect(3,3,w-28,15);c.clip();c.fillText(tit,7,14);c.restore();
  bisel(c,w-18,5,12,11);c.fillStyle=OSC;c.fillRect(w-14,8,4,1);c.fillRect(w-14,12,4,1);c.fillRect(w-14,8,1,5);c.fillRect(w-11,8,1,5);}
function icono(c,x,y,s,tipo){ // rombo de aviso propio, con una muesca
  c.fillStyle=OSC;c.beginPath();c.moveTo(x+s/2,y);c.lineTo(x+s,y+s/2);c.lineTo(x+s/2,y+s);c.lineTo(x,y+s/2);c.fill();
  c.fillStyle=tipo?'#d9a02c':'#b8322f';c.beginPath();c.moveTo(x+s/2,y+2);c.lineTo(x+s-2,y+s/2);c.lineTo(x+s/2,y+s-2);c.lineTo(x+2,y+s/2);c.fill();
  c.fillStyle='#fff';c.fillRect(x+s/2-1,y+s*.27|0,2,s*.3|0);c.fillRect(x+s/2-1,y+s*.66|0,2,2);}
function ventana(w,h,tit,msj,o={}){const s=lienzo(w,h),c=s.getContext('2d');bisel(c,0,0,w,h);barraTit(c,w,tit,o.act!==false);
  if(o.vacia){c.fillStyle='#e9e6db';c.fillRect(3,19,w-6,h-22);return s;}
  if(h<24)return s;
  if(h<58){icono(c,8,22,Math.min(16,h-26),o.aviso);c.fillStyle=OSC;c.font='10px '+FUENTE;c.fillText('Error',29,h-11);return s;}
  const k=h>84?28:20;icono(c,11,h>84?29:24,k,o.aviso);c.fillStyle='#17151c';c.font='11px '+FUENTE;c.save();c.beginPath();c.rect(0,18,w-6,h);c.clip();msj.split('\n').forEach((l,i)=>c.fillText(l,k+21,(h>84?40:37)+i*14));c.restore();
  if(h>70){const bx=(w-66)/2|0;bisel(c,bx,h-26,66,18,o.hund);c.fillStyle='#17151c';c.textAlign='center';c.fillText('Aceptar',bx+33+(o.hund?1:0),h-13+(o.hund?1:0));}
  return s;}
const TXT=[['Archivos','No se pudo leer el disco C:.'],['Sistema','Memoria insuficiente.'],['Sistema','Falta un archivo .DLL.'],['Red','Se perdió la conexión.'],['Sistema','El programa no responde.'],['Error','Error desconocido.'],['Archivos','No se puede escribir en C:\\.'],['Sistema','No se puede cerrar esta ventana.'],['Escritorio','El proceso terminó de forma\ninesperada.']];
const TAM=[[246,104],[212,88],[168,72],[126,56],[88,46],[58,34],[40,27],[26,20]]; // la última, solo para arrastres guiados
const MODELOS=TAM.map(([w,h],i)=>Array.from({length:i<4?9:3},(_,k)=>[true,false].map(act=>ventana(w,h,TXT[k][0]+(k%4===1&&w>150?' (no responde)':''),TXT[k][1],{act,vacia:k===4&&i>0&&i<5,aviso:k%3===2}))));

// ---------- silueta: zona donde el atasco deja ventanas ----------
const CX=480,MEDIA=[[0,82],[50,82],[92,70],[124,48],[158,20],[164,60],[168,100],[186,148],[192,195],[184,242],[162,282],[176,302],[208,342],[228,400],[230,460],[218,517]];
const POLI=MEDIA.map(([x,y])=>[CX+x,y]).concat(MEDIA.slice(1).reverse().map(([x,y])=>[CX-x,y]));
const dentro=(x,y)=>{let d=false;for(let i=0,j=POLI.length-1;i<POLI.length;j=i++){const[a,b]=POLI[i],[c,e]=POLI[j];if((b>y)!==(e>y)&&x<(c-a)*(y-b)/(e-b)+a)d=!d;}return d;};
// ojos: huecos que ninguna ventana llega a tapar
const OJO={x:82,y:194,r:49};
const enOjo=(x,y)=>Math.hypot(Math.abs(x-CX)-OJO.x,y-OJO.y)<OJO.r;
const HOL=5; // tolerancia del borde: nada queda recortado
const libre=(x,y,w,h)=>{const nx=Math.ceil(w/7),ny=Math.ceil(h/7);for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const px=x+w*i/nx,py=y+h*j/ny,mx=px+(px<CX?HOL:-HOL);if(py>516||!dentro(mx,py+(i===0||i===nx?0:HOL*.6))||enOjo(px,py))return false;}return true;};

// sello: {t, m, x, y, fin}  t = aparece, fin = se cierra
const SELLOS=[];
const estela=(t0,dur,tam,tex,ptos,fin,act)=>ptos.forEach((p,i)=>SELLOS.push({t:t0+dur*i/Math.max(1,ptos.length-1),m:[tam,tex],act:act||i===ptos.length-1,x:Math.round(p[0]),y:Math.round(p[1]),fin}));
(function armar(){
  const Q=6,cub=new Set(),falta=[];for(let y=20;y<516;y+=Q)for(let x=270;x<700;x+=Q)if(dentro(x,y)&&!enOjo(x,y))falta.push([x,y]);
  const est=[];let vueltas=0;
  const cubrir=(x,y,w,h)=>{for(let a=Math.ceil(x/Q)*Q;a<x+w;a+=Q)for(let b=Math.ceil((y-20)/Q)*Q+20;b<y+h;b+=Q)cub.add(a+','+b);};
  while(vueltas++<900){const p=falta[R(0,falta.length)|0];if(cub.has(p[0]+','+p[1])&&R()<.93)continue;
    let hecho=null;for(let s=vueltas<14?0:(R(0,2.4)|0);s<TAM.length-1&&!hecho;s++){const[w,h]=TAM[s];for(let k=0;k<26;k++){const x=p[0]-R(1,w-1),y=p[1]-R(1,h-1);if(libre(x,y,w,h)){hecho=[s,x,y,w,h];break;}}}
    if(!hecho){cub.add(p[0]+','+p[1]);continue;}
    let[s,x,y,w,h]=hecho,a=R(0,6.283),gi=R(-.09,.09),v=R(4,9);const pts=[[x,y]],n=R(4,34)|0;
    for(let i=0;i<n;i++){a+=gi;const nx=x+Math.cos(a)*v,ny=y+Math.sin(a)*v;if(!libre(nx,ny,w,h)){a+=R(1.2,2.4);if(R()<.35)break;continue;}x=nx;y=ny;pts.push([x,y]);}
    pts.forEach(q=>cubrir(q[0],q[1],w,h));est.push({s,pts});}
  // grandes primero, pero mezcladas, y cada vez más rápido
  est.sort((a,b)=>a.s-b.s);est.forEach((e,i)=>e.o=i/est.length+R(-.33,.33));est.sort((a,b)=>a.o-b.o);
  est.forEach((e,i)=>{const u=Math.pow((i+.5)/est.length,.5),t0=T.atasco+.1+(T.limpia-T.atasco-.75)*u;estela(t0,Math.min(.6,e.pts.length*.022),e.s,R(0,MODELOS[e.s].length)|0,e.pts,99);});
  // ventanas sueltas: tapan la forma hasta el último momento
  const sueltas=[[40,60,30,14],[690,40,-24,16],[60,330,26,-14],[655,350,16,-20],[270,20,16,12],[520,6,-14,14],[150,190,24,9],[640,200,18,10],[30,210,14,20],[690,400,-12,-22],[210,400,-20,-8],[560,70,14,8],[250,110,10,14],[180,20,-12,16],[700,130,12,18],[120,390,22,-6]];
  sueltas.forEach(([x,y,dx,dy],i)=>{const s=i%4===3?2:i%2,n=3+(R(0,9)|0),k=.45;estela(8.0+i*.29,.4,s,R(0,9)|0,Array.from({length:n},(_,j)=>[x+dx*j*k,y+dy*j*k+Math.sin(j*.5)*4]),T.limpia+.04+Math.floor(i/2)*.075);});
  // arrastres hacia abajo: dejan a la vista solo las barras de título, por eso esa zona queda más oscura (ceño y pico)
  const recta=(a,b,n)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)]);
  // ventanas arrastradas en círculo: el borde del hueco queda redondo
  const ronda=(lado,a0,sen)=>Array.from({length:64},(_,i)=>{const a=a0+sen*i*6.5/63,c=Math.cos(a),n=Math.sin(a),q=v=>lim(v*2.6,-1,1);return[CX+lado*OJO.x+c*OJO.r+q(c)*20-20,OJO.y+n*OJO.r+q(n)*13.5-13.5];});
  estela(12.35,.5,6,1,ronda(-1,2.2,1),99);estela(12.45,.5,6,0,ronda(1,.9,-1),99);
  estela(12.75,.25,6,0,recta([CX-160,18],[CX-44,134],17),99,true);estela(12.8,.25,6,1,recta([CX+120,18],[CX+4,134],17),99,true);
  estela(12.92,.12,5,0,recta([CX-29,160],[CX-29,206],6),99,true);estela(13.0,.08,6,2,recta([CX-20,218],[CX-20,244],4),99,true);estela(13.05,.06,7,2,recta([CX-13,258],[CX-13,274],3),99,true);
  // las dos que cubren los ojos se cierran al final
  estela(13.0,.12,0,7,[[300,130],[290,136],[280,142]],T.ojos);estela(13.08,.12,0,5,[[436,146],[446,150],[456,154]],T.ojos+.06);
  // sin relación con la forma: se quedan
  estela(9.4,.25,2,3,[[34,424],[42,430],[50,436]],99);estela(10.6,.2,3,5,[[800,84],[806,90]],99);estela(11.6,.1,3,1,[[812,300]],99);
})();
// parte guiada por el usuario
const E1=[357,196],arr=[];for(let i=0;i<=46;i++){const u=i/46,a=u*5.6;arr.push([401+Math.sin(a)*150*u+40*u,240-Math.sin(a*.8)*105*u+30*u]);}
SELLOS.push({t:T.error,m:[0,0],act:true,x:E1[0],y:E1[1],fin:4.12});
[[4.55,1,0],[4.95,2,1],[5.95,3,2]].forEach(([t,k,i])=>SELLOS.push({t,m:[0,k],act:true,x:E1[0]+i*22,y:E1[1]+i*22,fin:T.limpia+.1+i*.1}));
arr.forEach((p,i)=>{if(i)SELLOS.push({t:6.5+1.35*i/46,m:[0,3],act:i===46,x:Math.round(p[0]),y:Math.round(p[1]),fin:T.limpia+.42});});
SELLOS.sort((a,b)=>a.t-b.t);const CIERRES=[...new Set(SELLOS.map(s=>s.fin))].filter(f=>f<90).sort((a,b)=>a-b);

@@SO@@
// ---------- ventanas sobre el sistema ----------
// barra de tareas ajena: aparece sola, este sistema no tiene ninguna
function tareas(c,t){const sube=paso(T.atasco,T.atasco+.25,t);if(!sube)return;c.save();c.translate(0,Math.round((1-sube)*26));bisel(c,-2,516,966,26);bisel(c,5,519,62,18);c.fillStyle='#17151c';c.font='bold 11px '+FUENTE;c.fillText('Inicio',25,532);c.fillStyle='#43315f';c.fillRect(11,524,4,8);c.fillRect(17,524,4,3);c.fillRect(17,529,4,3);
  const n=SELLOS.reduce((a,s)=>a+(s.act&&s.t<=t&&s.fin>t?1:0),0),v=Math.min(n,46),w=Math.min(112,Math.floor(800/v)-3);c.font='10px '+FUENTE;
  for(let i=0;i<v;i++){const x=74+i*(w+3);bisel(c,x,519,w,18,i===v-1);c.fillStyle='#17151c';if(w>34)c.fillText('Error',x+7,532);}
  bisel(c,890,519,64,18,true);c.fillStyle='#17151c';c.fillText('00:00',909,532);c.restore();}
// el equipo se congela a tirones
const TIRONES=[[8.75,.22],[9.7,.3],[10.75,.24],[11.7,.36],[12.75,.22]];
const trabado=t=>{for(const[a,d]of TIRONES)if(t>a&&t<a+d)return a;return t;};
const esc=lienzo(960,540),ec=esc.getContext('2d'),pila=lienzo(960,540),pc=pila.getContext('2d');let pn=0,pk=-1;
function apilar(t){const k=CIERRES.filter(f=>f<=t).length;let n=pn;while(n<SELLOS.length&&SELLOS[n].t<=t)n++;while(n>0&&SELLOS[n-1].t>t)n--;
  if(k!==pk||n<pn){pc.clearRect(0,0,960,540);pn=0;pk=k;}
  for(;pn<n;pn++){const s=SELLOS[pn];if(s.fin>t)pc.drawImage(MODELOS[s.m[0]][s.m[1]][s.act?0:1],s.x,s.y);}}
const RUTA=[[0,700,420],[2.7,700,420],[3.85,481,284],[4.6,481,284],[5.5,526,329],[6.1,526,329],[6.45,512,250]];
function cursor(c,t){let x,y;if(t<6.5){let i=0;while(i<RUTA.length-2&&t>RUTA[i+1][0])i++;const A=RUTA[i],B=RUTA[i+1],u=paso(A[0],B[0],t);flecha(g,2*(A[1]+(B[1]-A[1])*u),2*(A[2]+(B[2]-A[2])*u));return;}
  {const p=arr[Math.floor(lim((t-6.5)/1.35)*46)];x=p[0]+111;y=p[1]+10;} // desde aquí el cursor también es ajeno
  x|=0;y|=0;const P=[[0,0],[0,15],[4,12],[7,18],[10,17],[7,11],[12,11]];c.beginPath();P.forEach(q=>c.lineTo(x+q[0]+.5,y+q[1]+.5));c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#111';c.lineWidth=1;c.stroke();
  if(t>7.9){c.fillStyle='#111';c.fillRect(x+13,y+12,11,11);const f=Math.floor(t*5)%4;c.fillStyle='#e9e6db';c.fillRect(x+15+(f===1||f===2?4:0),y+14+(f>1?4:0),3,3);}}
function escritorio(tt){const t=hora(tt),q=trabado(t);const tapa=t>T.limpia+.05;if(!tapa)sistema(g,q===t?tt:tt-(t-q));if(t<T.error-1.2){if(tt>T.so+.3)flecha(g,1400,840);return;}
  const muere=paso(T.limpia-.25,T.limpia+.05,t);if(muere){g.fillStyle=`rgba(3,5,8,${muere})`;g.fillRect(0,0,1920,1080);}
  ec.clearRect(0,0,960,540);apilar(q);ec.drawImage(pila,0,0);tareas(ec,q);
  if(t>5.62&&t<5.75||t>3.95&&t<4.12){const a=t<5?0:22,x=E1[0]+a+90,y=E1[1]+a+78;bisel(ec,x,y,66,18,true);ec.fillStyle='#17151c';ec.font='11px '+FUENTE;ec.fillText('Aceptar',x+15,y+14);}
  if(q>=6.5)cursor(ec,q);g.imageSmoothingEnabled=false;g.drawImage(esc,0,0,1920,1080);g.imageSmoothingEnabled=true;if(q<6.5)cursor(ec,q);}

// ---------- reflejo: el truco de siempre: una foto borrosa del cuarto y una sombra plana que la tapa ----------
const mira={x:0,y:0,tx:0,ty:0}; // mira = ratón, solo en modo jugar
let fondoR;const preparar=(im,w,h,f)=>{const s=lienzo(w,h),c=s.getContext('2d');c.filter=f;c.drawImage(im,0,0,w,h);return s;};
const ruidoFino=lienzo(480,270);(c=>{const d=c.createImageData(480,270);for(let i=0;i<d.data.length;i+=4){const v=azar(i*.37)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}c.putImageData(d,0,0);})(ruidoFino.getContext('2d'));
// lo que está pegado al vidrio no se mueve con la cabeza: polvo, huellas y la marca de un trapo
const sucio=lienzo(1920,1080);function ensuciar(){const c=sucio.getContext('2d');c.lineCap='round';
  for(let k=0;k<9;k++){const x=240+azar(k+.1)*1500,y=140+azar(k+.2)*820,a=azar(k+.3)*3;c.save();c.translate(x,y);c.rotate(a);c.filter='blur(9px)';c.globalAlpha=.07+.06*azar(k+.4);c.strokeStyle='#fff';c.lineWidth=30+azar(k+.5)*46;c.beginPath();c.arc(0,170,200,-1.9,-1.9+.5+azar(k+.6)*.8);c.stroke();c.restore();}
  for(const[x,y,a]of[[1585,770,.5],[1650,735,.62],[1530,820,.35],[330,250,-.4]]){c.save();c.translate(x,y);c.rotate(a);c.scale(.76,1);c.filter='blur(.8px)';c.strokeStyle='#fff';for(let r=4;r<36;r+=4.2){c.globalAlpha=.34*(1-r/46);c.lineWidth=1.7;c.beginPath();c.ellipse(Math.sin(r)*1.2,r*.12,r,r*1.12,0,azar(r+x),azar(r+x)+4.6+azar(r)*1.5);c.stroke();}c.restore();}
  c.filter='none';for(let k=0;k<620;k++){c.globalAlpha=.16+.7*azar(k*1.7)**3;c.fillStyle='#fff';c.beginPath();c.arc(azar(k*3.1)*1920,azar(k*5.3)*1080,.6+azar(k*7.9)*1.2,0,7);c.fill();}
  for(let k=0;k<7;k++){c.globalAlpha=.22;c.strokeStyle='#fff';c.lineWidth=1;const x=azar(k+9)*1900,y=azar(k+19)*1060;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+20*azar(k),y-14,x+30-50*azar(k+3),y+16*azar(k+5));c.stroke();}
  // solo se nota donde le llega la luz del cuarto
  c.globalAlpha=1;c.filter='brightness(1.5) saturate(.8)';c.globalCompositeOperation='source-in';c.drawImage(vidrio,0,0,1920,1080);c.filter='none';}
// silueta neutra: solo contorno, sin rasgos ni luz propia
const sombra=lienzo(1400,1100);(c=>{const D=[[0,60],[62,58,112,98,117,176],[118,196,118,206,117,216],[128,214,130,236,125,258],[121,276,114,284,108,280],[100,322,84,356,62,378],[60,392,62,402,68,410],[108,404,140,424,160,456],[210,488,272,506,312,548],[362,606,384,740,398,1100]];
  let ant=[0,60];const rev=[];for(const q of D.slice(1)){rev.unshift([q,ant]);ant=q.slice(-2);}
  c.translate(700,0);c.filter='blur(5px)';c.fillStyle='#000';c.beginPath();c.moveTo(0,60);for(const q of D.slice(1))c.bezierCurveTo(...q);c.lineTo(-392,1100);
  for(const[q,a]of rev)c.bezierCurveTo(-q[2]*.985,q[3]+3,-q[0]*.985,q[1]+3,-a[0]*.985,a[1]+(a[0]?3:0));c.closePath();c.fill();})(sombra.getContext('2d'));
const mirada=lienzo(360,160);(c=>{const ojo=l=>{c.save();c.translate(180+l*52,80);c.scale(l,1);
    c.beginPath();c.moveTo(-36,2);c.bezierCurveTo(-22,-13,10,-28,38,-22);c.bezierCurveTo(38,4,20,24,-2,23);c.bezierCurveTo(-20,22,-32,14,-36,2);c.clip();
    const q=c.createRadialGradient(0,2,1,0,2,34);q.addColorStop(0,'#5f686b');q.addColorStop(.2,'#8f999b');q.addColorStop(.42,'#d8dfdf');q.addColorStop(.75,'#79858b');q.addColorStop(1,'#171c22');c.fillStyle=q;c.fillRect(-60,-60,120,120);
    const p=c.createLinearGradient(0,-24,0,6);p.addColorStop(0,'rgba(0,0,0,.95)');p.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=p;c.fillRect(-60,-60,120,120);c.restore();};ojo(1);ojo(-1);})(mirada.getContext('2d'));
const ojosB=lienzo(360,160);(c=>{c.filter='blur(4.2px)';c.drawImage(mirada,0,0);c.globalCompositeOperation='lighter';c.filter='blur(16px)';c.globalAlpha=.55;c.drawImage(mirada,0,0);})(ojosB.getContext('2d'));
const capa=lienzo(1920,1080),k2=capa.getContext('2d');
function reflejo(t){const ent=paso(T.reflejo,T.reflejo+3.4,t)*(1-paso(T.brilloFin+.9,T.enciende-.15,t)),susto=paso(T.brillo+1.1,T.brillo+1.5,t)*(1-paso(T.brillo+2.2,T.brilloFin+.6,t));
  g.clearRect(0,0,1920,1080);g.fillStyle=`rgba(0,0,0,${.97-.17*ent})`;g.fillRect(0,0,1920,1080);if(!ent)return;
  const mx=mira.x+Math.sin(t*.55)*.14,my=mira.y,res=Math.sin(t*1.45),c=k2;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,1920,1080);
  // el fondo se corre poco y al revés; la cabeza, más: así se nota la distancia
  const fx=-mx*16,fy=-my*8;c.globalAlpha=paso(T.reflejo+.5,T.reflejo+3.6,t);c.drawImage(fondoR,-40+fx,-22+fy,2000,1125);c.globalAlpha=1;
  const e=paso(T.brillo,T.brillo+1.3,t)*(1-paso(T.brilloFin-.1,T.brilloFin,t)),ox=1545+fx*1.8,oy=392+fy*1.8;
  { // detrás de los ojos el cuarto se oscurece apenas, sin forma
    const s=paso(T.brillo-1.2,T.brillo+.6,t)*(1-paso(T.brilloFin,T.brilloFin+.8,t));if(s>0){const q=c.createRadialGradient(ox,oy+130,30,ox,oy+130,400);q.addColorStop(0,`rgba(0,0,0,${.82*s})`);q.addColorStop(.5,`rgba(0,0,0,${.5*s})`);q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(ox-400,oy-270,800,800);}}
  if(e>0){const pa=t-(T.brillo+1.75),cierra=Math.max(1-Math.min(1,Math.abs(pa)/.09),paso(T.brilloFin-.12,T.brilloFin,t));c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.62*e;c.translate(ox,oy);c.scale(.56,.56*(1-.94*cierra));c.drawImage(ojosB,-180,-80);c.restore();}
  const z=1.1+susto*.012+res*.0012;c.save();c.translate(960+mx*46-susto*10,1090+res*2.6+my*12-susto*9);c.scale(z,z);c.drawImage(sombra,-700,-850);c.restore();
  // el vidrio devuelve poca luz, y dos veces: una por cada cara
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=ent*.5;g.drawImage(capa,0,0);g.globalAlpha=ent*.13;g.drawImage(capa,7,5);
  g.globalAlpha=.1+.34*ent;g.drawImage(sucio,0,0);g.restore();
  g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.16*ent;g.imageSmoothingEnabled=false;const n=Math.floor(t*18);g.drawImage(ruidoFino,-azar(n)*300,-azar(n+.5)*200,2240,1300);g.restore();}

// ---------- anuncio ----------
const LH=1010,LE=LH/2920,LW=2224*LE,LX=960-1112*LE,LY=30,IMG={};let logos={},cual='logo';
function prepararLogo(im){const cap=(verde)=>{const s=lienzo(1920,1080),c=s.getContext('2d');c.fillStyle='#07080b';c.fillRect(0,0,1920,1080);c.drawImage(im,LX,LY,LW,LH);
    for(const k of[0,1]){const a=k?LX+LW:LX,b=k?a-90:a+90,q=c.createLinearGradient(a,0,b,0);q.addColorStop(0,'#07080b');q.addColorStop(1,'rgba(7,8,11,0)');c.fillStyle=q;c.fillRect(Math.min(a,b)-2,LY,94,620);}
    if(verde){for(const s of[-1,1]){const X=v=>LX+(1111+s*v)*LE,Y=v=>LY+v*LE;c.save();c.beginPath();c.moveTo(X(40),Y(690));c.lineTo(X(343),Y(612));c.lineTo(X(343),Y(870));c.lineTo(X(40),Y(870));c.clip();
      c.beginPath();c.arc(X(183),Y(722),131*LE,0,7);c.arc(X(183),Y(722),60*LE,0,7,true);c.globalCompositeOperation='multiply';c.fillStyle='#12e07a';c.fill();c.globalCompositeOperation='lighter';c.fillStyle='rgba(0,105,52,.75)';c.fill();c.restore();}}
    return s;};
  const n=cap(false),v=cap(true),canal=col=>{const s=lienzo(1920,1080),c=s.getContext('2d');c.drawImage(v,0,0);c.globalCompositeOperation='multiply';c.fillStyle=col;c.fillRect(0,0,1920,1080);return s;};
  return{n,v,r:canal('#f00'),a:canal('#0ff')};}
function halo(a){g.save();g.globalCompositeOperation='lighter';for(const s of[-1,1]){const x=960+s*183*LE,y=LY+728*LE,q=g.createRadialGradient(x,y,0,x,y,120);q.addColorStop(0,`rgba(30,230,130,${.34*a})`);q.addColorStop(1,'rgba(0,120,70,0)');g.fillStyle=q;g.fillRect(x-120,y-120,240,240);}g.restore();}
function anuncio(t){const L=logos[cual],d=t-T.enciende;g.fillStyle='#07080b';g.fillRect(0,0,1920,1080);
  if(d<.5){g.fillStyle=`rgba(120,130,145,${.2*Math.exp(-d*9)})`;g.fillRect(0,0,1920,1080);}
  const a=paso(.6,2.4,d),ve=paso(T.verde,T.verde+.35,t);if(t<T.rompe){g.globalAlpha=a;g.drawImage(L.n,0,0);const par=ve*(t<T.verde+.5&&Math.floor(t*24)%3===0?.45:1);if(par){g.globalAlpha=par;g.drawImage(L.v,0,0);halo(par);}g.globalAlpha=1;
    // primer tirón de la señal
    if(t>T.verde+.55&&t<T.verde+.67)romper(L,.22,t);return;}
  romper(L,.25+.75*paso(T.rompe,T.estatica,t),t);}
function romper(L,f,t){const n=Math.floor(t*14);g.fillStyle='#07080b';g.fillRect(0,0,1920,1080);const salto=azar(n)<f*.45?(azar(n+.3)-.5)*f*420:0;let y=0,i=0;
  while(y<1080){const h=10+azar(n*3.1+i)*(120-70*f),roto=azar(n*7.7+i*1.3)<.25+f*.7,dx=roto?(azar(n*1.9+i*2.7)-.5)*f*f*900+(azar(n+i)-.5)*30:0,s=6+f*34*azar(n+i*.7),sy=((y+salto)%1080+1080)%1080,hh=Math.min(h,1080-sy,1080-y);
    g.globalCompositeOperation='lighter';g.drawImage(L.r,0,sy,1920,hh,dx-s,y,1920,hh);g.drawImage(L.a,0,sy,1920,hh,dx+s,y,1920,hh);g.globalCompositeOperation='source-over';y+=Math.max(1,hh);i++;}
  for(let k=0;k<f*26;k++){const q=n*5.3+k*9.1,w=60+azar(q)*560*f,h=3+azar(q+1)*26*f,x=azar(q+2)*2100-90,yy=azar(q+3)*1080;if(azar(q+4)<.6)nieve(t+k,x,yy,w,h,.75);else{g.fillStyle=azar(q+5)<.6?'rgba(30,215,120,.55)':'rgba(225,230,235,.35)';g.fillRect(x,yy,w,h*.35);}}
  if(f>.55)nieve(t,0,0,1920,1080,(f-.55)*.9);}

// ---------- estática ----------
const RUIDO=Array.from({length:6},(_,k)=>{const s=lienzo(640,360),c=s.getContext('2d'),d=c.createImageData(640,360);let r=k*7919+17;for(let i=0;i<d.data.length;i+=4){r=Math.imul(r^r>>>15,2246822519)+0x9E3779B9|0;const u=((r^r>>>13)>>>0)/4294967296,v=u*u*205;d.data[i]=v*.96;d.data[i+1]=v;d.data[i+2]=v*1.03;d.data[i+3]=255;}c.putImageData(d,0,0);return s;});
function nieve(t,x,y,w,h,a){const n=Math.floor(t*24),s=RUIDO[((n*5)%6+6)%6],sx=azar(n)*Math.max(0,640-w/3),sy=azar(n+.5)*Math.max(0,360-h/3);g.save();g.globalAlpha*=a;g.imageSmoothingEnabled=false;g.drawImage(s,sx,sy,Math.min(640,w/3),Math.min(360,h/3),x,y,w,h);g.restore();}
function estatica(t,a){g.save();g.globalAlpha=a;nieve(t,0,0,1920,1080,1);for(let k=0;k<3;k++){const y=((t*(170+k*90)+k*430)%1400)-200,q=g.createLinearGradient(0,y,0,y+190);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,k%2?'rgba(215,225,230,.16)':'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,y,1920,190);}g.restore();}

// ---------- lo que ve el jugador: el cuarto, la laptop y su pantalla ----------
const MARCO=DATOS.pantalla,PX=MARCO[0][0],PY=MARCO[1][1],PW=MARCO[1][0]-PX,PH=MARCO[0][1]-PY,QUIETO=20,FPS=24,CUADROS=[];let apagada;
const acab=lienzo(1920,1080);(c=>{c.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<1080;y+=4)c.fillRect(0,y,1920,2);})(acab.getContext('2d'));
const orilla=lienzo(1920,1080);(c=>{const q=c.createRadialGradient(960,540,700,960,540,1130);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.6)');c.fillStyle=q;c.fillRect(0,0,1920,1080);})(orilla.getContext('2d'));
const vidrio=lienzo(480,270);
const HALO=['#6f93c8','#c9ccd2'].map(q=>{const s=lienzo(1920,1080),c=s.getContext('2d');c.shadowColor=q;c.shadowBlur=110;c.fillStyle='#20242c';c.fillRect(PX,PY,PW,PH);return s;});
function cuarto(t){const i=t<T.sienta?Math.floor((espera?performance.now()/1000:t)*FPS)%QUIETO:Math.min(CUADROS.length-1,QUIETO+Math.floor((t-T.sienta)*FPS));for(let k=1;k<7;k++)CUADROS[i+k]?.decode().catch(()=>{});const q=modo?1:0;G.drawImage(CUADROS[i],-29*q-mira.x*26,-16*q-mira.y*14,1920+58*q,1080+32*q);}
function pintar(t){for(const c of[G,g]){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';}
  if(t<T.so){cuarto(t);G.drawImage(orilla,0,0);return;}
  let luz=.16;if(t<T.apagon){escritorio(t);luz+=.5*paso(K+T.atasco,K+T.limpia,t)*(1-.4*paso(K+T.limpia,K+T.ojos,t));}else if(t<T.enciende){reflejo(t);luz=0;}
  else{if(t<T.estatica){anuncio(t);luz=.1+.3*paso(T.rompe,T.estatica,t);}else{estatica(t,1);luz=.42+.1*azar(Math.floor(t*24));}g.drawImage(acab,0,0);}
  // cabeza del jugador: se mece apenas y se acerca al vidrio cuando se apaga
  const v=t*.9,m=paso(T.so+.3,T.so+2,t),z=1+.012*m+.05*paso(T.apagon+.6,T.brillo,t)*(1-paso(T.brilloFin,T.enciende+1.2,t));G.fillStyle='#000';G.fillRect(0,0,1920,1080);G.save();G.translate(960+(Math.sin(v)*3-mira.x*9)*m,540+(Math.sin(v*1.37+1)*2.5-mira.y*6)*m);G.scale(z,z);G.translate(-960,-540);
  G.drawImage(apagada,0,0);if(luz>0){G.save();G.globalCompositeOperation='lighter';G.globalAlpha=luz;G.drawImage(t<K+T.atasco?HALO[0]:HALO[1],0,0);G.restore();G.fillStyle='#000';G.fillRect(PX,PY,PW,PH);}
  G.imageSmoothingQuality='high';G.drawImage(pant,PX,PY,PW,PH);if(luz>0){G.save();G.globalCompositeOperation='lighter';G.globalAlpha=.1;G.drawImage(vidrio,PX,PY,PW,PH);G.restore();}
  G.restore();G.drawImage(orilla,0,0);const f=1-paso(T.so,T.so+.3,t);if(f>0){G.globalAlpha=f;cuarto(T.so);G.globalAlpha=1;}}
function pista(tecla,txt){G.save();G.font='600 26px "Segoe UI",sans-serif';const a=G.measureText(tecla).width+26,b=G.measureText(txt).width,w=a+b+46,x=960-w/2,y=985;G.fillStyle='rgba(5,7,10,.82)';G.fillRect(x,y,w,56);G.fillStyle='#e9eef4';G.fillRect(x+10,y+9,a,38);G.fillStyle='#0a0d12';G.textBaseline='middle';G.fillText(tecla,x+23,y+29);G.fillStyle='#e9eef4';G.fillText(txt,x+a+26,y+29);G.restore();}

// ---------- controles ----------
// Modo jugar: la secuencia espera al jugador. en = un punto; a..b = una orden que se teclea.
const ESPERAS=[{en:T.sienta-.05,k:'e',tecla:'E',txt:'Usar la computadora'},...ORDENES,DUDA,{en:17.2+3.92,k:'enter',tecla:'Enter',txt:'Aceptar'}].sort((x,y)=>(x.en??x.a)-(y.en??y.a));
let modo=true,espera=null,suelta=null;
function avanzar(d){const n=t+d,h=modo&&ESPERAS.find(e=>e.en!==undefined?t<=e.en&&n>e.en&&suelta!==e:n>e.a&&t<e.b);if(h){t=h.en??Math.max(t,h.a);espera=h;}else{t=n;espera=null;}}
function pulsar(k){const e=espera;if(e.en!==undefined){if(k===e.k||k==='clic')suelta=e;return;}if(t>=e.b-.002){if(k==='enter'||k==='clic')t=e.b;}else if(k.length===1||k==='clic')t=Math.min(e.b-.001,t+2*(e.b-e.a)/e.txt.length);}
// Beta de la misión: el objetivo se actualiza y se corrompe cuando el jugador pierde el control
const METAS=[[0,'Usa la laptop'],[4.8,'Averigua por qué cayó git.local'],[8.6,'Investiga a 10.0.0.99'],[14.5,'Entra a umbral'],[18.1,'Estás dentro'],[17.2+T.error,'Cierra la ventana'],[21.5,'Averigua de dónde salió la ventana'],[K+4.55,'Cierra las ventanas'],[T.apagon,'']];
function objetivo(){let i=METAS.length-1;while(METAS[i][0]>t)i--;let[s,x]=METAS[i];if(!x)return;const d=t-s,roto=paso(K+T.atasco,K+T.limpia,t);if(roto)x=[...x].map((q,k)=>q!==' '&&azar(k+Math.floor(t*9)*3.7)<roto*.85?'01#/\\?%'[Math.floor(azar(k*2+t)*7)]:q).join('');
  G.save();G.font='600 17px "Segoe UI",sans-serif';const a=paso(0,.25,d);G.globalAlpha=a*(1-.7*roto*azar(Math.floor(t*11)));G.font='24px '+MONO;const w=Math.max(230,G.measureText(x).width+44);G.fillStyle='rgba(5,7,10,.8)';G.fillRect(36,966,w,78);G.fillStyle=d<1.4?'#e8b04a':'#59606a';G.fillRect(36,966,4,78);G.fillStyle='#8d97a3';G.font='15px '+MONO;G.fillText('OBJETIVO',56,992);G.fillStyle='#eef2f6';G.font='24px '+MONO;G.fillText(x,56,1026);G.restore();}
const ayuda=()=>{if(modo)objetivo();const e=espera;if(!e||!corre)return;if(e.en!==undefined)pista(e.tecla,e.txt);else if(t>=e.b-.002)pista('Enter','Ejecutar');else pista('Teclado',`Escribe con cualquier tecla`);};
let t=0,corre=true,ult=0,suc=true;const mm=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+(s%60).toFixed(1).padStart(4,'0');
const ir=x=>{t=lim(x,0,DUR);espera=suelta=null;suc=true;},jugar=v=>{if(v&&t>=DUR)ir(0);corre=v;ult=0;suc=true;};
$('t').max=DUR;$('play').onclick=()=>jugar(!corre);$('rein').onclick=()=>{ir(0);jugar(true);};$('t').oninput=e=>ir(+e.target.value);
$('logo').onclick=()=>{cual=cual==='logo'?'guino':'logo';$('logo').textContent='Logo: '+(cual==='logo'?'normal':'con guiño');suc=true;};
$('modo').onclick=()=>{modo=!modo;espera=null;$('modo').textContent='Modo: '+(modo?'jugar':'ver');};
cv.onpointermove=e=>{const b=cv.getBoundingClientRect();mira.tx=lim((e.clientX-b.left)/b.width*2-1,-1,1);mira.ty=lim((e.clientY-b.top)/b.height*2-1,-1,1);};cv.onpointerleave=()=>{mira.tx=mira.ty=0;};
cv.onpointerdown=()=>{if(corre&&espera)pulsar('clic');};document.querySelectorAll('#barra').forEach(b=>b.addEventListener('click',e=>e.target.blur()));
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
ESCENAS.forEach(([a,n],i)=>{const b=document.createElement('button'),z=(ESCENAS[i+1]||[DUR])[0];b.textContent=n;b.title=n+' · '+mm(a);b.setAttribute('aria-label',b.title);b.style.left=a/DUR*100+'%';b.style.width=(z-a)/DUR*100+'%';b.onclick=()=>ir(a);$('marcas').append(b);});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(corre&&modo&&k!=='escape'&&!k.startsWith('arrow')&&k!=='tab'){if(e.target.tagName==='BUTTON')return;e.preventDefault();if(espera)pulsar(k);return;}if(k==='escape'){jugar(!corre);return;}if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();jugar(!corre);}else if(k==='r'){ir(0);jugar(true);}else if(k==='arrowleft'||k==='arrowright'){e.preventDefault();ir(t+(k==='arrowleft'?-1:1)*(e.shiftKey?1:.1));}});
function cuadro(ah){{const f=corre?.07:0;mira.x+=((modo?mira.tx:0)-mira.x)*f;mira.y+=((modo?mira.ty:0)-mira.y)*f;}if(corre){if(ult)avanzar(Math.min(.1,(ah-ult)/1000));ult=ah;if(t>=DUR){t=DUR;corre=false;}suc=true;}
  if(suc){pintar(t);ayuda();$('t').value=t;$('reloj').textContent=mm(t)+' / '+mm(DUR);$('play').textContent=corre?'Pausa':t>=DUR?'Repetir':'Reproducir';suc=false;}requestAnimationFrame(cuadro);}
const cargar=k=>new Promise((ok,mal)=>{const i=new Image();i.onload=()=>{logos[k]=prepararLogo(i);ok();};i.onerror=mal;i.src='data:image/png;base64,'+DATOS[k];});
const foto=b=>{const i=new Image();i.src='data:image/webp;base64,'+b;return i.decode().then(()=>i);};
Promise.all([cargar('logo'),cargar('guino'),foto(DATOS.apagada).then(i=>{apagada=i;vidrio.getContext('2d').drawImage(i,PX,PY,PW,PH,0,0,480,270);ensuciar();}),foto(DATOS.fondo).then(i=>{fondoR=preparar(i,960,540,'blur(3px) saturate(.55) brightness(1.2)');{const c=fondoR.getContext('2d');c.globalCompositeOperation='lighter';c.fillStyle='#08080d';c.fillRect(0,0,960,540);} /* el vidrio nunca es negro del todo */}),...DATOS.cuarto.map((b,i)=>foto(b).then(f=>{CUADROS[i]=f;}))]).then(()=>{const h=/t=([\d.]+)/.exec(location.hash);if(h){ir(+h[1]);corre=false;}window.LISTO=true;requestAnimationFrame(cuadro);});
