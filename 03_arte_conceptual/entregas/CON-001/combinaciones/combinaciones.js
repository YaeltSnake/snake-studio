// Combinaciones de la mascara de Owl [PROPUESTA]. Uso: node combinaciones.js
// Elementos: v = ceño en V negro, g = grabado radial, d = disco facial, p = pico de cuchilla, a = anillo en la frente.
const fs=require('fs'),path=require('path');
let seed=1;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const n=v=>v.toFixed(1),MIR='matrix(-1 0 0 1 800 0)',flip=s=>`<g transform="${MIR}">${s}</g>`,both=s=>s+flip(s);
const P=(d,a)=>`<path d="${d}" ${a}/>`;
const line=(d,c,w,o=1,extra='')=>P(d,`fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round" ${extra}`);
const blur=k=>`filter="url(#b${k})"`;

const MASK='M400 234C340 232 272 196 206 130C222 200 236 262 232 318C222 352 210 388 214 424C228 482 244 524 266 548C298 578 330 592 352 610C372 642 388 670 400 694C412 670 428 642 448 610C470 592 502 578 534 548C556 524 572 482 586 424C590 388 578 352 568 318C564 262 578 200 594 130C528 196 460 232 400 234Z';
const EYE='M250 386C298 388 346 410 380 436C373 478 342 495 308 489C272 481 253 440 250 386Z';
const BROW='M204 124C236 222 312 296 400 340L400 414C350 395 298 384 240 376C234 300 224 200 204 124Z';
const DISK='M400 322C344 270 236 290 232 402C230 502 318 596 400 668';
const BEAK='M400 398C420 420 436 446 434 470C428 522 412 568 400 620C388 568 372 522 366 470C364 446 380 420 400 398Z';
const BLADE='M400 400C430 416 446 448 441 478C434 516 409 526 400 596C391 526 366 516 359 478C354 448 370 416 400 400Z';
const HEAD='M400 190C296 190 224 290 224 430C224 520 250 600 292 662C324 716 362 764 400 778C438 764 476 716 508 662C550 600 576 520 576 430C576 290 504 190 400 190Z';
const HOOD_OUT='M400 98C330 92 262 68 176 24C156 112 118 222 108 380C100 540 96 720 4 932L-10 1000H810L796 932C704 720 700 540 692 380C682 222 644 112 624 24C538 68 470 92 400 98Z';
const HOOD_IN='M400 180C330 172 262 142 194 94C180 172 166 270 168 400C172 600 280 752 400 826C520 752 628 600 632 400C634 270 620 172 606 94C538 142 470 172 400 180Z';

const DEFS=`<defs>
<filter id="b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter>
<filter id="b6" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b12" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter>
<filter id="b20" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="tv" filterUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.21 0.62" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="3.4 0 0 0 -1.25 3.4 0 0 0 -1.25 3.4 0 0 0 -1.25 0 0 0 0 1" result="ruido"/><feComposite in="ruido" in2="SourceAlpha" operator="in"/></filter>
<linearGradient id="hueso" gradientUnits="userSpaceOnUse" x1="250" y1="180" x2="540" y2="690"><stop offset="0" stop-color="#f7f5ef"/><stop offset=".45" stop-color="#d3d0c8"/><stop offset="1" stop-color="#77746d"/></linearGradient>
<linearGradient id="laca" gradientUnits="userSpaceOnUse" x1="260" y1="180" x2="520" y2="660"><stop offset="0" stop-color="#2d2e34"/><stop offset=".5" stop-color="#141519"/><stop offset="1" stop-color="#060608"/></linearGradient>
<linearGradient id="ceja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfcf7"/><stop offset="1" stop-color="#aba89f"/></linearGradient>
<linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a4c54"/><stop offset=".3" stop-color="#c9ccd4"/><stop offset=".46" stop-color="#3a3c43"/><stop offset=".72" stop-color="#0c0d10"/><stop offset="1" stop-color="#33353c"/></linearGradient>
<linearGradient id="tela" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1c21"/><stop offset="1" stop-color="#09090b"/></linearGradient>
<linearGradient id="canto" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".15"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
<linearGradient id="sombra" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="330"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<radialGradient id="craneo" gradientUnits="userSpaceOnUse" cx="370" cy="500" r="300"><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity=".97"/></radialGradient>
<clipPath id="cm"><path d="${MASK}"/></clipPath><clipPath id="ch"><path d="${HEAD}"/></clipPath><clipPath id="co"><path d="${HOOD_OUT}"/></clipPath>
<clipPath id="cb"><path d="${BROW}"/></clipPath></defs>`;

function hood(){
  const fold=(d,c,w,o,k)=>line(d,c,w,o,blur(k));
  const side=(lit)=>fold('M180 52C162 160 132 262 128 396C126 522 134 650 74 806','#565963',20,lit,6)
    +fold('M190 100C148 228 148 364 154 450C164 624 224 726 280 798','#000',30,.95,6)
    +fold('M178 70C150 200 108 300 112 440C112 600 88 760 20 920','#2e3037',12,lit,2)
    +fold('M186 560C222 690 296 782 386 846','#464952',16,lit*.9,6)
    +fold('M148 540C158 720 236 850 244 1010','#000',40,.9,12)
    +fold('M108 690C152 826 156 920 146 1010','#3b3e46',22,lit,6)
    +fold('M250 800C316 880 340 950 344 1010','#30323a',20,lit,6)
    +fold('M330 830C366 900 376 950 372 1010','#000',26,.9,6);
  return P(HOOD_OUT,'fill="url(#tela)"')+`<g clip-path="url(#co)">${side(.95)}${flip(side(.45))}</g>`
    +line(HOOD_OUT,'#6d7078',2.5,.55)
    +P(HOOD_IN,'fill="#020203"')+line(HOOD_IN,'#000',26,1,blur(6))+line(HOOD_IN,'#34363d',5,1)
    +line('M194 94C180 172 166 270 168 400C172 600 280 752 400 826','#70737b',2,.6);
}
function face(){ // rostro de estatica: volumen de craneo, sin boca
  return `<g clip-path="url(#ch)"><g filter="url(#tv)"><rect width="800" height="1000"/></g>${P(HEAD,'fill="url(#craneo)"')}`
    +line('M262 520C300 600 340 660 400 690C460 660 500 600 538 520','#000',34,.55,blur(12))+'</g>'
    // interferencia: solo se mueve la estatica, nunca la mascara
    +`<g opacity=".5"><g filter="url(#tv)"><path d="M236 640h82v7h-82zM470 706h96v5h-96zM206 566h52v4h-52zM520 612h84v9h-84z"/></g></g>`;
}
function engraving(dark){
  let s='';const ink=dark?'#d9d7d0':'#1d1c19',lip=dark?'#000':'#fff';
  const ray=(x0,y0,x1,y1,w,o)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),px=-dy/l*w/2,py=dx/l*w/2;
    const d=`M${n(x0+px)} ${n(y0+py)}L${n(x1)} ${n(y1)}L${n(x0-px)} ${n(y0-py)}Z`;
    return `<path d="${d}" transform="translate(1.1 1.5)" fill="${lip}" fill-opacity="${n(o*.55)}"/><path d="${d}" fill="${ink}" fill-opacity="${n(o)}"/>`;};
  let half='';
  for(let i=0;i<132;i++){const a=i/132*6.283+rnd(-.015,.015),long=i%3===0;
    const r0=1.04+rnd(0,.08),r1=long?rnd(1.75,2.15):rnd(1.35,1.6);
    half+=ray(314+Math.cos(a)*68*r0,442+Math.sin(a)*54*r0,314+Math.cos(a)*68*r1,442+Math.sin(a)*54*r1,long?3.4:2.2,rnd(.55,.95));}
  for(let i=0;i<13;i++){const x=262+i*8;half+=ray(x,196+i*7.5,x+38,268+i*6,3,.6);}         // plumas de la frente
  for(let i=0;i<9;i++){half+=ray(398-i*7,664-i*9,388-i*12,600-i*8,3,.65);}                  // plumas del menton
  seed=seed; return both(half);
}
function disk(dark){
  const c=dark?'#c9c7c0':'#ece9e2';let h=line(DISK,'#000',14,.55,'transform="translate(3 7)" '+blur(2))+line(DISK,dark?'#5b5c63':'#8b887f',11)+line(DISK,c,5);
  for(let i=1;i<30;i++){const t=i/30;const x=232+Math.pow(Math.max(0,t-.45),1.6)*390+(t<.45?Math.pow(.45-t,2)*430:0),y=300+t*340;
    h+=line(`M${n(x+4)} ${n(y)}l13 ${n(5-t*9)}`,dark?'#a5a39c':'#3b3933',2,.8);}
  return both(h);
}
function ring(dark){const a=dark?'#e8e6df':'#15141a';
  return `<circle cx="400" cy="284" r="27" fill="none" stroke="#000" stroke-width="10" stroke-opacity=".45" transform="translate(2 6)" ${blur(2)}/>`
   +`<circle cx="400" cy="284" r="26" fill="${dark?'#08080a':'#cfccc4'}" stroke="${a}" stroke-width="7"/><circle cx="400" cy="284" r="13" fill="none" stroke="${a}" stroke-width="3"/><circle cx="400" cy="284" r="4.5" fill="${a}"/>`
   +line('M378 272A26 26 0 0 1 404 258','#fff',2,.85);}
function brow(lacquer,dark){
  const black=dark?false:lacquer, bone=dark?true:!lacquer;
  let s=line(BROW,'#000',18,.6,'transform="translate(0 14)" '+blur(6));
  if(black)s=both(s)+both(P(BROW,'fill="url(#laca)" stroke="#000" stroke-width="3"')
      +`<g clip-path="url(#cb)">${line('M214 160C252 244 320 310 398 354','#fff',7,.7,blur(2))}${line('M250 368C300 376 350 386 394 402','#8d909a',3,.7)}<ellipse cx="292" cy="326" rx="46" ry="13" fill="#fff" opacity=".22" transform="rotate(34 292 326)" ${blur(6)}/></g>`);
  else if(bone)s=both(s)+both(P(BROW,'fill="url(#ceja)" stroke="#6d6a63" stroke-width="2"')+line('M212 150C246 238 316 302 398 346','#fff',4,.9));
  return s;
}
function beak(blade,dark){
  const d=blade?BLADE:BEAK,tip=blade?596:620;
  let s=P(d,`fill="#000" fill-opacity=".6" transform="translate(13 22)" ${blur(6)}`);
  if(blade)s+=P(d,'fill="url(#metal)" stroke="#000" stroke-width="3.5"')+line(`M400 408C396 450 397 500 400 ${tip-14}`,'#fff',2.5,.8)+line('M367 474C372 446 383 424 398 408','#e8ebf2',2,.7);
  else{const f=dark?['#43454d','#111216','#9b9ea8']:['#f8f6f0','#8f8c84','#ffffff'];
    s+=P(d,`fill="${f[0]}"`)+`<clipPath id="bk"><path d="${d}"/></clipPath><g clip-path="url(#bk)"><rect x="400" y="380" width="60" height="260" fill="${f[1]}"/></g>`+P(d,'fill="none" stroke="#55524b" stroke-width="2"')+line(`M400 404V${tip-12}`,f[2],2,.9);}
  return s;
}
function mask(o){
  const dark=!!o.neg;seed=11;
  let s=P(MASK,`fill="#000" fill-opacity=".85" transform="translate(10 34)" ${blur(20)}`)
   +P(MASK,`fill="${dark?'#000':'#4b4943'}" transform="translate(0 10)"`)+P(MASK,`fill="url(#${dark?'laca':'hueso'})"`);
  let r='';
  // volumen: borde redondeado, lado en sombra, frente, pomulos y huecos bajo las cuencas
  r+=line(MASK,'#000',58,dark?.5:.5,blur(12));
  r+=P('M400 234C460 232 528 196 594 130C578 200 564 262 568 318C578 352 590 388 586 424C572 482 556 524 534 548C502 578 470 592 448 610C428 642 412 670 400 694Z',`fill="#000" fill-opacity="${dark?.3:.17}"`);
  r+=`<ellipse cx="338" cy="272" rx="74" ry="26" fill="#fff" opacity="${dark?.2:.8}" ${blur(20)}/>`;
  r+=both(`<ellipse cx="256" cy="490" rx="24" ry="40" fill="#fff" opacity="${dark?.14:.55}" transform="rotate(-24 256 490)" ${blur(12)}/>`
     +line('M262 512C292 548 330 566 366 604','#000',26,dark?.6:.4,blur(12))+line(EYE,'#000',42,dark?.8:.55,blur(12)));
  r+=line('M376 440C366 500 370 540 392 590','#000',18,.35,blur(6))+line('M424 440C434 500 430 540 408 590','#000',24,.5,blur(6));
  if(o.g)r+=engraving(dark);
  if(o.d)r+=disk(dark);
  r+=brow(o.v,dark);
  if(o.a)r+=ring(dark);
  // cuencas: negro absoluto; la luz de arriba solo toca el labio inferior
  r+=both(P(EYE,`fill="#000" stroke="${dark?'#4a4c54':'#2b2a26'}" stroke-width="10" stroke-linejoin="round"`)+line('M256 414C262 456 282 484 308 489C338 495 364 482 376 452',dark?'#e8e6df':'#fff',3.5,.8));
  r+=beak(o.p,dark);
  r+=`<rect x="190" y="110" width="420" height="230" fill="url(#sombra)"/>`;
  return s+`<g clip-path="url(#cm)">${r}</g>`+line(MASK,'url(#canto)',3,1);
}
const wrap=(body,vb,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${DEFS}${body}</svg>\n`;
const V=[['0_base',{}],['1_v_grabado_disco',{v:1,g:1,d:1}],['2_v_cuchilla',{v:1,p:1}],['3_grabado_disco',{g:1,d:1}],
  ['4_v_disco_anillo',{v:1,d:1,a:1}],['5_grabado_cuchilla',{g:1,p:1}],['6_todo',{v:1,g:1,d:1,p:1,a:1}],['7_negativa',{neg:1,g:1,d:1}]];
for(const [name,o] of V){
  fs.writeFileSync(path.join(__dirname,`owl_${name}.svg`),wrap(`<rect width="800" height="1000" fill="#040405"/>${hood()}${face()}${mask(o)}`,'0 0 800 1000',800,1000));
  fs.writeFileSync(path.join(__dirname,`mascara_${name}.svg`),wrap(`<rect x="170" y="100" width="460" height="630" fill="#040405"/>${mask(o)}`,'170 100 460 630',460,630));}
