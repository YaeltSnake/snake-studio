// La mascara 0 original, con las mismas formas y grises, y mas acabado. Sin capucha.
// Genera mascara.svg (fondo negro) y mascara_transparente.svg.
const fs=require('fs'),path=require('path');
const flip=s=>`<g transform="matrix(-1 0 0 1 800 0)">${s}</g>`,both=s=>s+flip(s),n=v=>v.toFixed(1);
const P=(d,a)=>`<path d="${d}" ${a}/>`,blur=k=>`filter="url(#b${k})"`;
const line=(d,c,w,o=1,extra='')=>P(d,`fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
// filo de luz que nace fino, engorda y muere, a lo largo de una curva cubica
function filo(p,w,c='#fff',o=1,extra=''){
  const L=[],R=[];
  for(let i=0;i<=40;i++){const t=i/40,u=1-t;
    const x=u*u*u*p[0]+3*u*u*t*p[2]+3*u*t*t*p[4]+t*t*t*p[6],y=u*u*u*p[1]+3*u*u*t*p[3]+3*u*t*t*p[5]+t*t*t*p[7];
    const dx=3*u*u*(p[2]-p[0])+6*u*t*(p[4]-p[2])+3*t*t*(p[6]-p[4]),dy=3*u*u*(p[3]-p[1])+6*u*t*(p[5]-p[3])+3*t*t*(p[7]-p[5]),l=Math.hypot(dx,dy)||1;
    const h=w/2*Math.pow(Math.sin(Math.PI*(.03+.94*t)),.7);
    L.push(n(x-dy/l*h)+' '+n(y+dx/l*h));R.push(n(x+dy/l*h)+' '+n(y-dx/l*h));}
  return P('M'+L.concat(R.reverse()).join('L')+'Z',`fill="${c}" fill-opacity="${o}" ${extra}`);
}

// formas originales, sin cambios
const MASK='M400 234C340 232 272 196 206 130C222 200 236 262 232 318C222 352 210 388 214 424C228 482 244 524 266 548C298 578 330 592 352 610C372 642 388 670 400 694C412 670 428 642 448 610C470 592 502 578 534 548C556 524 572 482 586 424C590 388 578 352 568 318C564 262 578 200 594 130C528 196 460 232 400 234Z';
const EYE='M250 386C298 388 346 410 380 436C373 478 342 495 308 489C272 481 253 440 250 386Z';
const BROW='M204 124C236 222 312 296 400 340L400 414C350 395 298 384 240 376C234 300 224 200 204 124Z';
const BEAK='M400 398C420 420 436 446 434 470C428 522 412 568 400 620C388 568 372 522 366 470C364 446 380 420 400 398Z';
const DER='M400 234C460 232 528 196 594 130C578 200 564 262 568 318C578 352 590 388 586 424C572 482 556 524 534 548C502 578 470 592 448 610C428 642 412 670 400 694Z';

const region='filterUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000"';
const ruido=(id,freq,oct,semilla,v,gan,off)=>`<filter id="${id}" ${region} color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${semilla}"/><feColorMatrix type="matrix" values="0 0 0 0 ${v} 0 0 0 0 ${v} 0 0 0 0 ${v} ${gan} 0 0 0 ${off}" result="r"/><feComposite in="r" in2="SourceAlpha" operator="in"/></filter>`;
const DEFS=`<defs>
<filter id="b2" ${region}><feGaussianBlur stdDeviation="2"/></filter>
<filter id="b6" ${region}><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b12" ${region}><feGaussianBlur stdDeviation="12"/></filter>
<filter id="b20" ${region}><feGaussianBlur stdDeviation="20"/></filter>
${ruido('poro','.9',3,3,0,1.6,-.62)}${ruido('brillo','.55',2,8,1,1.8,-.85)}${ruido('mancha','.018',4,5,0,1.4,-.5)}
<linearGradient id="hueso" gradientUnits="userSpaceOnUse" x1="250" y1="180" x2="540" y2="690"><stop offset="0" stop-color="#f7f5ef"/><stop offset=".45" stop-color="#d3d0c8"/><stop offset="1" stop-color="#77746d"/></linearGradient>
<linearGradient id="ceja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcf7"/><stop offset="1" stop-color="#aba89f"/></linearGradient>
<linearGradient id="curva" gradientUnits="userSpaceOnUse" x1="204" y1="0" x2="400" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".68" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".07"/></linearGradient>
<linearGradient id="picoI" gradientUnits="userSpaceOnUse" x1="400" y1="0" x2="364" y2="0"><stop offset="0" stop-color="#fffefa"/><stop offset=".6" stop-color="#f4f2ea"/><stop offset="1" stop-color="#cbc8c0"/></linearGradient>
<linearGradient id="picoD" gradientUnits="userSpaceOnUse" x1="400" y1="0" x2="436" y2="0"><stop offset="0" stop-color="#a7a49b"/><stop offset=".55" stop-color="#8f8c84"/><stop offset="1" stop-color="#716e67"/></linearGradient>
<linearGradient id="pared" gradientUnits="userSpaceOnUse" x1="0" y1="440" x2="0" y2="492"><stop offset="0" stop-color="#14130f"/><stop offset="1" stop-color="#6e6a62"/></linearGradient>
<linearGradient id="canto" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".15"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<linearGradient id="sombra" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="330"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<mask id="so" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000"><rect width="800" height="1000" fill="#fff"/>${both(P(EYE,'fill="#000"'))}</mask>
<clipPath id="cm"><path d="${MASK}"/></clipPath><clipPath id="ce"><path d="${EYE}"/></clipPath><clipPath id="cp"><path d="${BEAK}"/></clipPath></defs>`;

// volumen original
let r=line(MASK,'#000',58,.5,blur(12))+P(DER,'fill="#000" fill-opacity=".17"')
  +`<ellipse cx="338" cy="272" rx="74" ry="26" fill="#fff" opacity=".8" ${blur(20)}/>`
  +both(`<ellipse cx="256" cy="490" rx="24" ry="40" fill="#fff" opacity=".55" transform="rotate(-24 256 490)" ${blur(12)}/>`
    +line('M262 512C292 548 330 566 366 604','#000',26,.4,blur(12))+line(EYE,'#000',42,.55,blur(12)))
  +line('M376 440C366 500 370 540 392 590','#000',18,.35,blur(6))+line('M424 440C434 500 430 540 408 590','#000',24,.5,blur(6));
// pliegue central de la barbilla y luz rebotada bajo los pomulos
r+=line('M399 624V690','#fff',1.6,.28)+line('M402 624V690','#000',2,.35)+both(line('M272 552C304 580 334 592 354 608','#cfccc3',3,.28,blur(2)));
// ceño: la misma placa, con curvatura, grosor y bisel
const sombraCeja=line(BROW,'#000',18,.6,'transform="translate(0 14)" '+blur(6));
const placa=P(BROW,'fill="url(#ceja)"')+P(BROW,'fill="url(#curva)"')
  +line('M240 376C298 384 350 395 400 414','#55524b',5,.9)                  // canto inferior
  +line('M241 372C298 380 350 391 399 409','#fffdf5',1.7,.85)               // bisel iluminado
  +line('M204 124C224 200 234 300 240 376','#6d6a63',2,.9)
  +line('M204 124C236 222 312 296 400 340','#6d6a63',2.4,.9)
  +filo([206,136, 238,228, 310,300, 398,345],7)+filo([214,168, 248,244, 312,306, 392,349],1.6,'#fff',.7)
  +filo([206,132, 224,205, 233,290, 238,370],2,'#fff',.55);
r+=both(sombraCeja)+both(placa)+flip(P(BROW,'fill="#000" fill-opacity=".05"'));
r+=line('M400 342V412','#5e5b54',2.6,.75)+line('M398 344V408','#fff',1.2,.6);
// cuencas: mismo contorno, con profundidad (pared inferior que recibe la luz)
const cuenca=P(EYE,'fill="none" stroke="#2b2a26" stroke-width="11" stroke-linejoin="round"')+P(EYE,'fill="url(#pared)"')
  +`<g clip-path="url(#ce)">${P(EYE,'fill="#000" transform="translate(0 -11)" '+blur(2))}</g>`
  +line(EYE,'#4f4c45',1.6,.8)
  +filo([255,408, 260,458, 282,486, 312,489],4.6,'#fff',.9)+filo([296,489, 342,495, 366,478, 377,446],4,'#fff',.85)
  +filo([254,380, 298,381, 344,401, 381,429],1.4,'#8d8a82',.8);
r+=both(cuenca);
// sombra donde nace el pico
r+=line('M366 462C372 432 386 412 400 398C414 412 428 432 434 462','#000',11,.3,blur(6));
// pico: la misma forma, con caras curvas y filo afilado
r+=P(BEAK,`fill="#000" fill-opacity=".6" transform="translate(13 22)" ${blur(6)}`)
  +`<g clip-path="url(#cp)"><rect x="360" y="390" width="40" height="240" fill="url(#picoI)"/><rect x="400" y="390" width="40" height="240" fill="url(#picoD)"/>`
  +line('M368 470C374 522 388 566 400 616','#fff',2.2,.55,blur(2))+line('M432 470C426 522 412 566 401 614','#3b3933',5,.45,blur(2))+'</g>'
  +line(BEAK,'#55524b',1.8,.95)+filo([400,400, 400,470, 400,540, 400,618],4.2)
  +filo([369,466, 372,440, 385,418, 399,402],2.4,'#fff',.85)
  +`<ellipse cx="388" cy="450" rx="5" ry="17" fill="#fff" opacity=".9" transform="rotate(14 388 450)" ${blur(2)}/>`;
// material: poro, grano claro y manchas tenues de porcelana vieja
const toda=P(MASK,'fill="#000"');
r+=`<g mask="url(#so)"><g filter="url(#mancha)" opacity=".22">${toda}</g><g filter="url(#poro)" opacity=".2">${toda}</g><g filter="url(#brillo)" opacity=".11">${toda}</g></g>`;
r+=`<rect x="190" y="110" width="420" height="230" fill="url(#sombra)"/>`;

const cuerpo=P(MASK,`fill="#000" fill-opacity=".85" transform="translate(10 34)" ${blur(20)}`)
  +P(MASK,'fill="#4b4943" transform="translate(0 10)"')+line('M214 434C228 492 244 534 266 558C298 588 330 602 352 620C372 652 388 680 400 704C412 680 428 652 448 620C470 602 502 588 534 558C556 534 572 492 586 434','#8d8a82',1.4,.5)
  +P(MASK,'fill="url(#hueso)"')+`<g clip-path="url(#cm)">${r}</g>`+line(MASK,'url(#canto)',3,1)
  +line(DER,'#9c998f',1.2,.45)
  +filo([207,131, 223,198, 236,262, 232,318],3.4,'#fff',.9)+filo([207,131, 262,192, 330,230, 392,234],2.6,'#fff',.8);

const svg=(fondo)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="170 100 460 630" width="1840" height="2520">${DEFS}${fondo}${cuerpo}</svg>\n`;
fs.writeFileSync(path.join(__dirname,'mascara.svg'),svg('<rect x="170" y="100" width="460" height="630" fill="#040405"/>'));
fs.writeFileSync(path.join(__dirname,'mascara_transparente.svg'),svg(''));

// dos tonos (tinta sobre blanco) y silueta, para iconos y retro
const tinta=(p,w)=>filo(p,w,'#000');
const PLANA=P(MASK,'fill="#fff"')
  +both(P(EYE,'fill="#000" stroke="#000" stroke-width="12" stroke-linejoin="round"')
    +tinta([208,136, 238,228, 310,300, 402,345],13)+tinta([206,130, 226,205, 235,300, 240,378],7)
    +line('M240 376C298 384 350 395 400 414','#000',13)+tinta([250,500, 292,548, 334,566, 372,614],15))
  +P(BEAK,'fill="#fff" stroke="#000" stroke-width="12" stroke-linejoin="round"')
  +P('M400 398C420 420 436 446 434 470C428 522 412 568 400 620Z','fill="#000"')+line('M400 628V690','#000',5);
const SILUETA=P(MASK,'fill="#fff"')+both(P(EYE,'fill="#000" stroke="#000" stroke-width="11" stroke-linejoin="round"'));
for(const [f,b] of [['mascara_dos_tonos.svg',PLANA],['mascara_silueta.svg',SILUETA]])
  fs.writeFileSync(path.join(__dirname,f),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="170 100 460 630" width="460" height="630">${b}</svg>\n`);
