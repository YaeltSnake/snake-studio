// Owl, diseño simple [PROPUESTA]: la mascara 0 limpia. Silueta marcada, blanco, sin adornos.
// Genera: owl.svg (busto), owl_mascara.svg (con volumen), owl_plana.svg (dos tonos) y owl_silueta.svg.
const fs=require('fs'),path=require('path');
let seed=1;
const MIR='matrix(-1 0 0 1 800 0)',flip=s=>`<g transform="${MIR}">${s}</g>`,both=s=>s+flip(s);
const P=(d,a)=>`<path d="${d}" ${a}/>`,blur=k=>`filter="url(#b${k})"`;
const line=(d,c,w,o=1,extra='')=>P(d,`fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);

const MASK='M400 234C340 232 272 196 204 122C222 200 238 262 232 318C222 352 208 388 212 424C228 482 244 524 266 548C298 578 330 592 352 610C372 642 388 674 400 702C412 674 428 642 448 610C470 592 502 578 534 548C556 524 572 482 588 424C592 388 578 352 568 318C562 262 578 200 596 122C528 196 460 232 400 234Z';
const BROW='M204 122C240 222 312 300 400 342L400 414C350 392 290 376 213 390C208 376 220 346 232 318C238 262 222 200 204 122Z';
const CREASE='M213 390C290 376 350 392 400 414';
const RIDGE='M204 122C240 222 312 300 400 342';
const EYE='M250 388C298 390 346 412 380 438C373 478 342 495 308 489C272 481 253 440 250 388Z';
const BEAK='M400 398C420 420 436 446 434 470C428 522 412 568 400 624C388 568 372 522 366 470C364 446 380 420 400 398Z';
const HEAD='M400 200C296 200 226 296 226 432C226 522 252 602 294 664C326 718 362 766 400 780C438 766 474 718 506 664C548 602 574 522 574 432C574 296 504 200 400 200Z';
const HOOD_OUT='M400 92C330 86 262 62 172 18C154 110 118 222 108 380C100 540 96 720 4 932L-10 1000H810L796 932C704 720 700 540 692 380C682 222 646 110 628 18C538 62 470 86 400 92Z';
const HOOD_IN='M400 176C330 168 262 138 190 90C178 172 164 270 166 400C170 600 280 756 400 832C520 756 630 600 634 400C636 270 622 172 610 90C538 138 470 168 400 176Z';

const DEFS=`<defs>
<filter id="b4" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="b10" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="b22" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="tv" filterUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.21 0.62" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="3.4 0 0 0 -1.25 3.4 0 0 0 -1.25 3.4 0 0 0 -1.25 0 0 0 0 1" result="r"/><feComposite in="r" in2="SourceAlpha" operator="in"/></filter>
<linearGradient id="blanco" gradientUnits="userSpaceOnUse" x1="240" y1="200" x2="560" y2="660"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eceae4"/><stop offset="1" stop-color="#b9b6ae"/></linearGradient>
<linearGradient id="ceja" gradientUnits="userSpaceOnUse" x1="260" y1="160" x2="340" y2="420"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d7d4cc"/></linearGradient>
<linearGradient id="tela" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17181d"/><stop offset="1" stop-color="#08080a"/></linearGradient>
<radialGradient id="craneo" gradientUnits="userSpaceOnUse" cx="385" cy="560" r="270"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".97"/></radialGradient>
<clipPath id="cm"><path d="${MASK}"/></clipPath><clipPath id="ch"><path d="${HEAD}"/></clipPath><clipPath id="co"><path d="${HOOD_OUT}"/></clipPath></defs>`;

// capucha: un solo pliegue grande por lado y filo de luz; sigue las puntas de las orejas
const fold=(o)=>line('M184 56C160 180 132 280 128 420C124 580 110 720 60 860','#4a4d57',26,o,blur(10))
  +line('M196 104C154 240 152 380 170 500C196 660 260 760 330 830','#000',34,1,blur(10))
  +line('M150 560C170 720 240 850 250 1010','#2c2e35',30,o,blur(10));
const hood=P(HOOD_OUT,'fill="url(#tela)"')+`<g clip-path="url(#co)">${fold(.9)}${flip(fold(.4))}</g>`+line(HOOD_OUT,'#6a6d76',2.5,.6)+P(HOOD_IN,'fill="#010102"');
const face=`<g clip-path="url(#ch)"><g filter="url(#tv)"><rect width="800" height="1000"/></g>${P(HEAD,'fill="url(#craneo)"')}</g>`;

function volumen(){
  let r=P('M400 234C460 232 528 196 596 122C578 200 562 262 568 318C578 352 592 388 588 424C572 482 556 524 534 548C502 578 470 592 448 610C428 642 412 674 400 702Z','fill="#000" fill-opacity=".13"');
  r+=line(MASK,'#4b4942',30,.34,blur(10));                                      // canto redondeado
  r+=both(line('M262 514C296 552 336 566 372 604','#57544c',26,.3,blur(10)));  // un solo hueco de pomulo
  r+=both(line(CREASE,'#000',18,.5,'transform="translate(0 12)" '+blur(4)));
  r+=both(P(BROW,'fill="url(#ceja)"'))+flip(P(BROW,'fill="#000" fill-opacity=".1"'));
  r+=both(line(RIDGE,'#fff',5,1)+line(CREASE,'#8d8a82',2,.9));
  r+=line('M400 342V414','#8d8a82',2,.8);
  r+=both(line(EYE,'#000',26,.35,blur(10))+P(EYE,'fill="#000" stroke="#3a3832" stroke-width="7" stroke-linejoin="round"')
    +line('M258 420C266 458 284 483 308 489C338 495 364 482 377 450','#fff',4,.95));
  r+=P(BEAK,`fill="#000" fill-opacity=".45" transform="translate(11 20)" ${blur(4)}`)+P(BEAK,'fill="#fdfcf8"')
    +P('M400 398C420 420 436 446 434 470C428 522 412 568 400 624Z','fill="#a9a69e"')+line(BEAK,'#6b6860',1.8,.8)+line('M400 404V614','#fff',2,.9);
  return P(MASK,`fill="#000" fill-opacity=".9" transform="translate(8 28)" ${blur(22)}`)+P(MASK,'fill="#5c5a54" transform="translate(0 10)"')
    +P(MASK,'fill="url(#blanco)"')+`<g clip-path="url(#cm)">${r}</g>`+line(MASK,'#fff',2.5,.85);
}
// dos tonos: para retro, iconos y pixeles
const plana=P(MASK,'fill="#fff"')+both(P(EYE,'fill="#000"')+line('M222 160C256 244 320 306 400 342','#000',9,1)+line(CREASE,'#000',15,1))
  +P(BEAK,'fill="#fff" stroke="#000" stroke-width="12" stroke-linejoin="round"')+line('M400 410V600','#000',6,1);
const silueta=P(MASK,'fill="#fff"')+both(P(EYE,'fill="#000" stroke="#000" stroke-width="10" stroke-linejoin="round"'));

const wrap=(body,vb,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${DEFS}<rect x="-20" y="-20" width="850" height="1050" fill="#040405"/>${body}</svg>\n`;
const out=(f,s)=>fs.writeFileSync(path.join(__dirname,f),s);
out('owl.svg',wrap(hood+face+volumen(),'0 0 800 1000',800,1000));
const BOX='170 90 460 650';
out('owl_mascara.svg',wrap(volumen(),BOX,460,650));out('owl_plana.svg',wrap(plana,BOX,460,650));out('owl_silueta.svg',wrap(silueta,BOX,460,650));
