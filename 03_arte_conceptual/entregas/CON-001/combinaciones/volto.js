// Serie volto-buho [PROPUESTA]: ovalo liso de volto, ceño de bauta, orejas y pico de buho. Sin boca.
// Uso: node volto.js   (toma fondo, capucha y estatica de combinaciones.js)
const fs=require('fs'),path=require('path');
const base=fs.readFileSync(path.join(__dirname,'combinaciones.js'),'utf8');
const lib=base.slice(0,base.indexOf('function engraving'));
const {P,line,blur,both,flip,rnd,n,DEFS,hood,HOOD_IN,reseed}=new Function('require','__dirname',lib.replace('let seed=1;','let seed=1;const reseed=v=>{seed=v;};')+';return {P,line,blur,both,flip,rnd,n,DEFS,hood,HOOD_IN,reseed};')(require,__dirname);

const MASK='M400 198C368 194 326 166 262 112C252 170 234 232 232 308C228 410 242 508 280 588C314 660 362 716 400 722C438 716 486 660 520 588C558 508 572 410 568 308C566 232 548 170 538 112C474 166 432 194 400 198Z';
const HEAD='M400 180C280 180 196 290 198 440C202 610 296 770 400 812C504 770 598 610 602 440C604 290 520 180 400 180Z';
const EYES={rasgada:'M258 368C292 350 350 372 380 426C362 456 318 460 290 440C270 422 260 398 258 368Z',
            redonda:'M320 362C350 362 372 386 372 414C372 446 348 466 318 466C288 466 266 442 266 412C266 384 290 362 320 362Z'};
const BROW='M262 112C290 230 346 300 400 334L400 388C362 354 320 326 280 310C266 252 260 184 262 112Z';
const NOSE='M390 372C386 430 368 486 362 520C366 552 386 566 400 604C414 566 434 552 438 520C432 486 414 430 410 372Z';
const BLADE='M400 404C428 420 444 452 439 482C432 520 408 530 400 598C392 530 368 520 361 482C356 452 372 420 400 404Z';
const DISK='M400 392C352 326 252 338 250 434C250 534 326 624 400 672';

const EXTRA=`<defs>
<radialGradient id="porc" gradientUnits="userSpaceOnUse" cx="338" cy="292" r="470"><stop offset="0" stop-color="#fffefa"/><stop offset=".42" stop-color="#e2dfd7"/><stop offset=".75" stop-color="#aaa69d"/><stop offset="1" stop-color="#66635c"/></radialGradient>
<radialGradient id="negra" gradientUnits="userSpaceOnUse" cx="338" cy="292" r="470"><stop offset="0" stop-color="#3b3d45"/><stop offset=".45" stop-color="#17181d"/><stop offset="1" stop-color="#030304"/></radialGradient>
<linearGradient id="parpado" gradientUnits="userSpaceOnUse" x1="0" y1="358" x2="0" y2="466"><stop offset="0" stop-color="#77736b"/><stop offset=".55" stop-color="#cdc9c0"/><stop offset="1" stop-color="#fffdf6"/></linearGradient><linearGradient id="nariz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9d6ce"/><stop offset=".45" stop-color="#fffef9"/><stop offset=".62" stop-color="#bdb9b0"/><stop offset="1" stop-color="#76736b"/></linearGradient>
<linearGradient id="funde" gradientUnits="userSpaceOnUse" x1="0" y1="372" x2="0" y2="470"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>
<mask id="mn" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="1000"><rect width="800" height="1000" fill="url(#funde)"/></mask>
<clipPath id="vm"><path d="${MASK}"/></clipPath><clipPath id="vh"><path d="${HEAD}"/></clipPath><clipPath id="vb"><path d="${BROW}"/></clipPath></defs>`;

const face=()=>`<g clip-path="url(#vh)"><g filter="url(#tv)"><rect width="800" height="1000"/></g>${P(HEAD,'fill="url(#craneo)" opacity=".82"')}</g>`;
function engraving(dark,eye){
  const ink=dark?'#e4e2da':'#1f1e1a';let half='';
  const [cx,cy]=eye==='redonda'?[319,414]:[314,407];
  const ray=(x0,y0,x1,y1,w,o)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),px=-dy/l*w/2,py=dx/l*w/2;
    return `<path d="M${n(x0+px)} ${n(y0+py)}L${n(x1)} ${n(y1)}L${n(x0-px)} ${n(y0-py)}Z" fill="${ink}" fill-opacity="${n(o)}"/>`;};
  for(let i=0;i<150;i++){const a=i/150*6.283,long=i%5===0,r0=rnd(66,72),r1=long?rnd(112,134):rnd(90,104),s=eye==='redonda'?1:.92;
    half+=ray(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*s,cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*s,long?2.4:1.5,rnd(.4,.8));}
  for(let i=0;i<10;i++)half+=ray(272+i*11,170+i*11,300+i*11,236+i*9,2.2,.45);   // plumas de la frente
  return both(half);
}
function mask(o){
  const dark=!!o.neg,eye=o.redonda?'redonda':'rasgada',E=EYES[eye];reseed(11);
  let s=P(MASK,`fill="#000" fill-opacity=".9" transform="translate(9 30)" ${blur(20)}`)
   +P(MASK,`fill="${dark?'#000':'#55524b'}" transform="translate(0 9)"`)+P(MASK,`fill="url(#${dark?'negra':'porc'})"`);
  let r=line(MASK,'#000',62,dark?.55:.42,blur(12));
  // volumen suave de rostro: pomulos, huecos, menton
  r+=both(line('M250 476C292 520 328 560 358 640','#000',34,dark?.5:.2,blur(20))
    +`<ellipse cx="282" cy="492" rx="34" ry="22" fill="#fff" opacity="${dark?.1:.45}" transform="rotate(34 282 492)" ${blur(12)}/>`
    +line(E,'#000',40,dark?.75:.42,blur(12)));
  r+=`<ellipse cx="342" cy="232" rx="60" ry="34" fill="#fff" opacity="${dark?.2:.9}" transform="rotate(-18 342 232)" ${blur(20)}/>`
    +`<ellipse cx="392" cy="678" rx="26" ry="14" fill="#fff" opacity="${dark?.12:.35}" ${blur(12)}/>`;
  if(o.g)r+=engraving(dark,eye);
  if(o.d)r+=both(line(DISK,'#000',10,.42,'transform="translate(3 6)" '+blur(2))+line(DISK,dark?'#8b8c93':'#f4f2ea',3));
  // ceño: relieve de la misma porcelana, o una pieza de laca negra
  if(o.v){r+=both(line(BROW,'#000',16,.5,'transform="translate(0 13)" '+blur(6))+P(BROW,'fill="url(#laca)"')
      +`<g clip-path="url(#vb)">${line('M270 140C298 236 346 294 398 330','#fff',6,.75,blur(2))}${line('M284 316C322 332 362 356 396 386','#9a9da8',2.5,.7)}</g>`);}
  else r+=both(line('M268 130C288 244 344 312 402 368','#000',30,dark?.8:.5,'transform="translate(0 12)" '+blur(6))
      +line('M268 130C288 244 344 312 402 358','#fff',11,dark?.35:.9,blur(2)));
  if(o.a)r+=`<circle cx="400" cy="262" r="23" fill="none" stroke="#000" stroke-width="9" stroke-opacity=".35" transform="translate(2 5)" ${blur(2)}/><circle cx="400" cy="262" r="22" fill="${dark?'#08080a':'#d8d5cd'}" stroke="${dark?'#e8e6df':'#15141a'}" stroke-width="6"/><circle cx="400" cy="262" r="9" fill="${dark?'#e8e6df':'#15141a'}"/>`;
  // cuencas: negro absoluto con parpado tallado
  r+=both(P(E,`fill="none" stroke="${dark?'#44454d':'url(#parpado)'}" stroke-width="17" stroke-linejoin="round"`)
    +P(E,`fill="#000" stroke="${dark?'#000':'#3a3832'}" stroke-width="7" stroke-linejoin="round"`));
  // la nariz del volto termina en pico
  if(o.p){r+=P(BLADE,`fill="#000" fill-opacity=".55" transform="translate(12 22)" ${blur(6)}`)+P(BLADE,'fill="url(#metal)" stroke="#000" stroke-width="3"')+line('M400 412C396 454 397 504 400 582','#fff',2.5,.8);}
  else{r+=P(NOSE,`fill="#000" fill-opacity=".5" transform="translate(12 24)" ${blur(6)}`)
    +`<g mask="url(#mn)">${P(NOSE,`fill="url(#${dark?'laca':'nariz'})"`)}${line('M397 396C394 470 392 530 400 596','#fff',5,dark?.45:.95,blur(2))}${line(NOSE,dark?'#000':'#6b6860',1.6,.7)}</g>`
    +both(line('M374 533Q382 527 389 537','#3a3832',3,.3));}
  r+=`<rect x="190" y="100" width="420" height="220" fill="url(#sombra)" opacity=".7"/>`;
  return s+`<g clip-path="url(#vm)">${r}</g>`+line(MASK,'url(#canto)',3,1);
}
const wrap=(body,vb,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${DEFS}${EXTRA}${body}</svg>\n`;
const V=[['0_liso',{}],['1_v_negra',{v:1}],['2_grabado',{g:1}],['3_v_grabado',{v:1,g:1}],['4_redonda_grabado_disco',{redonda:1,g:1,d:1}],
  ['5_redonda_v',{redonda:1,v:1}],['6_v_cuchilla',{v:1,p:1}],['7_negra_grabado',{neg:1,g:1}]];
for(const [name,o] of V){
  fs.writeFileSync(path.join(__dirname,`volto_${name}.svg`),wrap(`<rect width="800" height="1000" fill="#040405"/>${hood()}${face()}${mask(o)}`,'0 0 800 1000',800,1000));
  fs.writeFileSync(path.join(__dirname,`volto_mascara_${name}.svg`),wrap(`<rect x="200" y="90" width="400" height="660" fill="#040405"/>${mask(o)}`,'200 90 400 660',400,660));}
