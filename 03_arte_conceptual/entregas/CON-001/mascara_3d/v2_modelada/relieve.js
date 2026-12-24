// CON-001 [PROPUESTA] Mascara de Owl en volumen y a escala. El contorno frontal es el canon (mascara/mascara.js), sin cambios; solo la profundidad es nueva.
// 100 px del dibujo = 1 unidad = 45 mm.  ANTES=1 usa el relieve de las rondas 13 a 16, para comparar.
// Owl en 3D: cabeza, mascara canon en relieve y cuerpo. Unidades: 100 px de la mascara = 1.
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
// contornos canon de mascara/mascara.js, sin cambios
const MASK='M400 234C340 232 272 196 206 130C222 200 236 262 232 318C222 352 210 388 214 424C228 482 244 524 266 548C298 578 330 592 352 610C372 642 388 670 400 694C412 670 428 642 448 610C470 592 502 578 534 548C556 524 572 482 586 424C590 388 578 352 568 318C564 262 578 200 594 130C528 196 460 232 400 234Z';
const EYE='M250 386C298 388 346 410 380 436C373 478 342 495 308 489C272 481 253 440 250 386Z';
const BROW='M204 124C236 222 312 296 400 340L400 414C350 395 298 384 240 376C234 300 224 200 204 124Z';
const BEAK='M400 398C420 420 436 446 434 470C428 522 412 568 400 620C388 568 372 522 366 470C364 446 380 420 400 398Z';
function poly(d){const o=[];let c;for(const m of d.matchAll(/([MCL])([^MCLZ]*)/g)){const q=m[2].trim().split(/\s+/).map(Number);
  if(m[1]==='M'){c=q;o.push(c);}else if(m[1]==='L'){c=q;o.push(c);}else for(let i=0;i<q.length;i+=6){const a=c,p=q.slice(i,i+6);
    for(let k=1;k<=16;k++){const t=k/16,u=1-t;o.push([0,1].map(e=>u*u*u*a[e]+3*u*u*t*p[e]+3*u*t*t*p[2+e]+t*t*t*p[4+e]));}c=p.slice(4);}}return o;}
function sd(P,x,y){let b=1e9,s=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [ax,ay]=P[j],[bx,by]=P[i],dx=bx-ax,dy=by-ay,h=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
  b=Math.min(b,(x-ax-dx*h)**2+(y-ay-dy*h)**2);if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)s=!s;}return (s?-1:1)*Math.sqrt(b);}
const MM=45,X0=180,Y0=100,NW=441,NH=621,ANTES=!!process.env.ANTES,GROSOR=4/MM;
const M=poly(MASK),E=poly(EYE),B=poly(BROW),K=poly(BEAK);
const tabla=(T,v)=>{if(v<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(v<=T[i][0]){const a=T[i-1],b=T[i],p=T[Math.max(0,i-2)],q=T[Math.min(T.length-1,i+1)],t=(v-a[0])/(b[0]-a[0]),d=b[0]-a[0],m0=(b[1]-p[1])/(b[0]-p[0])*d,m1=(q[1]-a[1])/(q[0]-a[0])*d;
  return a[1]*(1+2*t)*(1-t)**2+m0*t*(1-t)**2+b[1]*t*t*(3-2*t)+m1*t*t*(t-1);}return T.at(-1)[1];};
// medio ancho del pico por altura, medido sobre el contorno canon
const anchoPico=y=>{let w=0;for(let i=0,j=K.length-1;i<K.length;j=i++){const a=K[j],b=K[i];if((a[1]>y)!==(b[1]>y))w=Math.max(w,Math.abs(a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])-400));}return w;};
// lomo del pico sobre su borde, en mm: [altura en px, saliente]. Con el escalon del borde (3,6 mm) llega a 22 mm
const LOMO=[[398,1],[430,6],[470,13.5],[508,17.5],[535,18.4],[570,16.5],[598,10.5],[612,5],[622,0]];
const gs=(px,py,cx,cy,sx,sy,t=0)=>{const c=Math.cos(t),n=Math.sin(t),u=(px-cx)*c+(py-cy)*n,v=-(px-cx)*n+(py-cy)*c;return Math.exp(-((u/sx)**2)-((v/sy)**2));};
// solo se evalua la mitad izquierda; la derecha es su reflejo
// las dos mitades del ceño como una sola placa
const CENO=poly('M204 124C236 222 312 296 400 340C488 296 564 222 596 124C576 224 566 300 560 376C502 384 450 395 400 414C350 395 298 384 240 376C234 300 224 200 204 124Z');
function hNueva(px,py){const x=(px-400)/100,y=(430-py)/100,m=sd(M,px,py),e=sd(E,px,py),b=-sd(CENO,px,py),k=-sd(K,px,py),d=Math.max(0,-m),oreja=smooth((y-1.3)/1.1);
  const q=Math.min(.985,Math.abs(x)/1.98);const sp=1-smooth((k+4.5)/3.5);let z=2.08*(Math.sqrt(1-Math.pow(q,2.3))-1);  // envuelve el craneo
  z-=(.54-.36*oreja)*(1-.45*smooth((py-610)/70))*Math.max(0,1-d/42)**2;               // el canto se dobla hacia atras
  z+=.2*Math.exp(-Math.abs(x)/.55)-.05*Math.max(0,-y-.8)**2-.05*Math.max(0,y-.4)**2-.06*Math.max(0,y-1.4)**2;
  z+=.13*gs(px,py,250,486,26,42)+.11*gs(px,py,338,520,24,28);                         // pomulo y plano junto al pico
  z-=.15*gs(px,py,312,574,48,19,.5)+.09*gs(px,py,362,575,15,48,-.22);                 // mejilla hundida
  z-=.16*sp*Math.exp(-((Math.max(0,e)/15)**2));                                          // cuenca
  if(e>0)z+=.075*smooth((-k-6)/22)*Math.exp(-(((e-6)/3.5)**2))*smooth((py-425)/35);                     // filo bajo la cuenca
  if(b<0&&py<340)z-=.13*smooth((px-210-(py-124)*.143)/10)*smooth(-b/30)*smooth(Math.abs(x)/1.1)*smooth(d/14);           // frente hundida hacia las orejas
  z+=(.13+.2*smooth((py-250)/140))*smooth((b+1)/11)-.07*Math.exp(-((x/.028)**2))*smooth((py-342)/12)*smooth((420-py)/5);                                  // ceño: banda ancha y alero
  if(k<=0)z-=.1*sp*Math.exp(-(((k+6.5)/3.5)**2))*smooth((py-440)/30);                           // surco que separa el pico
  if(py>394&&py<624&&k>-6){const w=Math.max(3,anchoPico(py)),f=Math.max(0,1-Math.abs(px-400)/w);z+=(1-smooth((b+3)/11))*tabla(LOMO,py)/MM*Math.pow(f,.9)+(1-smooth((b+3)/11))*.08*smooth((k+4.5)/3.5)*smooth((622-py)/22);}
  z+=smooth((py-612)/40)*(.09*Math.exp(-Math.abs(x)/.22)-.045*Math.exp(-((x/.028)**2))*smooth((py-630)/20)*smooth((688-py)/40));  // menton con linea central hundida
  z-=.03*Math.exp(-(((d-12)/2.4)**2))*smooth((e-8)/8);                                // canto doble del contorno
  return z;}
function hAntes(px,py){const x=(px-400)/100,y=(430-py)/100,m=sd(M,px,py),e=sd(E,px,py),b=-sd(B,px,py),k=-sd(K,px,py);let z=Math.sqrt(2.45*2.45-x*x)-2.45;
  z+=.2*Math.exp(-Math.abs(x)/.55)-.1*Math.max(0,-y-.6)**2-.10*Math.max(0,y-1.4)**2+.2*Math.exp(-(((px-282)/46)**2)-(((py-530)/34)**2))-.13*Math.exp(-((Math.max(0,e)/15)**2))+.2*smooth((b+1)/7);
  if(k>-1)z+=(.12+.26*smooth((py-500)/100))*smooth((k+1)/4)+.021*Math.max(0,k);else z-=.07*Math.exp(-((k/9)**2))*smooth((py-470)/60);return z-.05*(1-smooth(-m/9));}
// hueco real del ojo: en el canon el pico va por encima de la cuenca
const HUECO=(()=>{const fuera=p=>sd(K,p[0],p[1])>0,n=E.findIndex(p=>!fuera(p)),d=K.filter(p=>p[0]<400&&sd(E,p[0],p[1])<0).sort((a,b)=>a[1]-b[1]);return [...E.slice(0,n),...d,...E.slice(n).filter(fuera)];})();
const sil=new Float32Array(NW*NH),h=new Float32Array(NW*NH),hb=new Float32Array(NW*NH);
// el relieve se calcula una vez y se guarda en la carpeta temporal del sistema
const fs=require('fs'),CACHE=require('path').join(require('os').tmpdir(),'owl_relieve_'+require('crypto').createHash('md5').update(fs.readFileSync(__filename)).digest('hex').slice(0,10)+(ANTES?'a':'n')+'.bin');
if(fs.existsSync(CACHE)){const b=fs.readFileSync(CACHE),f=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),n=NW*NH;sil.set(f.subarray(0,n));h.set(f.subarray(n,2*n));hb.set(f.subarray(2*n));}
else{
for(let j=0;j<NH;j++)for(let i=0;i<=220;i++){const px=X0+i,py=Y0+j,s=Math.max(sd(M,px,py),-sd(HUECO,px,py))/100,z=(ANTES?hAntes:hNueva)(px,py);for(const q of [i,440-i]){sil[j*NW+q]=s;h[j*NW+q]=z;}}
{const o=h.slice();for(let j=1;j<NH-1;j++)for(let i=1;i<NW-1;i++){let v=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)v+=o[(j+b)*NW+i+a]*(2-Math.abs(a))*(2-Math.abs(b));h[j*NW+i]=v/16;}} // quita el dentado
// cara interior: grosor constante de 4 mm medido en la normal
for(let j=0;j<NH;j++)for(let i=0;i<NW;i++){const g=(a,b)=>h[clamp(b,0,NH-1)*NW+clamp(a,0,NW-1)],dx=(g(i+3,j)-g(i-3,j))/.06,dy=(g(i,j+3)-g(i,j-3))/.06;hb[j*NW+i]=g(i,j)-Math.min(.32,GROSOR*Math.hypot(1,dx,dy));}
for(let v=0;v<3;v++){const o=hb.slice();for(let j=1;j<NH-1;j++)for(let i=1;i<NW-1;i++){const k=j*NW+i;hb[k]=Math.min(h[k]-GROSOR,(o[k]*2+o[k-1]+o[k+1]+o[k-NW]+o[k+NW])/6);}} // interior sin dentado
const T=CACHE+process.pid;fs.writeFileSync(T,Buffer.concat([sil,h,hb].map(x=>Buffer.from(x.buffer))));fs.renameSync(T,CACHE);}
function bil(t,x,y){x=clamp(x*100+400-X0,0,NW-1.001);y=clamp(430-y*100-Y0,0,NH-1.001);const i=x|0,j=y|0,u=x-i,v=y-j,k=j*NW+i;return (t[k]*(1-u)+t[k+1]*u)*(1-v)+(t[k+NW]*(1-u)+t[k+NW+1]*u)*v;}
const id=v=>v;module.exports={clamp,smooth,sil,h,hb,M,E:HUECO,B,K,bil,head2w:id,w2head:id,ap:(R,v)=>v,HR:0,X0,Y0,NW,NH,MM,GROSOR,LOMO};
