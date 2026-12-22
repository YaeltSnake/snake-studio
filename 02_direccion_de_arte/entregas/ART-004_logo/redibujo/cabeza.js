// Redibujo vectorial de la cabeza. Coordenadas: recorte 160x160 del cuadro original (desde 304,10), x8.
const fs=require('fs'),path=require('path');
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const W='#e6e6e3',BG='#07080b',n=v=>v.toFixed(1),M=1282;
const line=(x1,y1,x2,y2,w,o,c=W)=>`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${n(w)}" stroke-opacity="${o}" stroke-linecap="round" fill="none"/>`;
// hoja afilada: trazo de pluma
const barb=(x,y,ang,len,w,o,c=W)=>{const dx=Math.cos(ang),dy=Math.sin(ang),mx=x+dx*len/2,my=y+dy*len/2;
  return `<path d="M${n(x)} ${n(y)}Q${n(mx-dy*w)} ${n(my+dx*w)} ${n(x+dx*len)} ${n(y+dy*len)}Q${n(mx+dy*w)} ${n(my-dx*w)} ${n(x)} ${n(y)}Z" fill="${c}" fill-opacity="${o}"/>`;};
const mirror=s=>s+`<g transform="matrix(-1 0 0 1 ${M} 0)">${s}</g>`;
const head='M145 140C290 215 370 270 440 335Q645 262 842 335C912 270 992 215 1138 138C1138 300 1125 430 1090 515C1122 600 1125 720 1092 810C1025 960 850 1038 642 1038C432 1038 258 960 190 810C158 720 160 600 195 515C160 430 148 300 145 140Z';
let o=`<circle cx="643" cy="620" r="620" fill="none" stroke="${W}" stroke-opacity=".16" stroke-width="7"/><circle cx="643" cy="620" r="592" fill="none" stroke="${W}" stroke-opacity=".12" stroke-width="5"/>`;
o+=`<path d="${head}" fill="${BG}"/><path d="${head}" fill="${W}" fill-opacity=".17"/><g clip-path="url(#h)">`;
// textura de frente y orejas
for(let i=0;i<520;i++){const x=rnd(400,885),y=rnd(285,580),a=Math.atan2(y-640,x-643)+rnd(-.12,.12);o+=barb(x,y,a,rnd(25,70),rnd(4,9),n(rnd(.4,.95)));}
let ear='';for(let i=0;i<230;i++){const t=rnd(),x=150+t*230+rnd(-30,70),y=160+t*200+rnd(-20,150);ear+=barb(x,y,rnd(.7,1.25),rnd(20,60),rnd(4,9),n(rnd(.3,.85)));}
o+=mirror(ear);
// rayos del disco facial
for(const cx of [458,824]){for(let i=0;i<190;i++){const a=i/150*Math.PI*2+rnd(-.02,.02),r=rnd(132,150),len=rnd(70,135);
  o+=barb(cx+Math.cos(a)*r,662+Math.sin(a)*r,a,len,rnd(3,6),n(rnd(.45,.95)));}}
// aro del disco facial
o+=mirror(`<path d="M335 452C240 530 205 640 228 742C255 850 340 925 455 945" fill="none" stroke="${W}" stroke-opacity=".55" stroke-width="32"/>`);
// barbilla
for(let i=0;i<190;i++){const x=rnd(470,815),y=rnd(850,985);o+=barb(x,y,Math.PI/2+(x-643)/520+rnd(-.2,.2),rnd(25,60),rnd(5,11),n(rnd(.55,.95)),rnd()<.65?BG:W);}
o+=mirror(`<path d="M540 800Q500 890 478 990L505 985Q522 890 556 822Z" fill="${W}" fill-opacity=".55"/>`);
for(let x=300;x<990;x+=13)o+=line(x,985+rnd(-8,8),x+(x-643)*.04,1035,4,n(rnd(.2,.5)));
o+='</g>';
o+=`<path d="${head}" fill="none" stroke="${W}" stroke-width="11" stroke-opacity=".88" stroke-linejoin="round"/>`;
// ranuras oscuras y cejas
o+=mirror(`<path d="M238 258C340 335 455 420 540 515C490 520 440 512 402 505C330 455 268 370 238 258Z" fill="${BG}"/>`
 +`<path d="M148 142C260 205 420 325 520 420L645 562L645 618C590 558 505 478 434 428C340 350 215 265 170 222Z" fill="${W}" fill-opacity=".92"/>`
 +line(215,215,520,455,6,.55,BG));
// ojos
for(const cx of [458,824]){o+=`<circle cx="${cx}" cy="662" r="130" fill="${BG}"/><circle cx="${cx}" cy="662" r="130" fill="${W}" fill-opacity=".22" stroke="${W}" stroke-width="9"/>`
 +`<circle cx="${cx}" cy="662" r="112" fill="none" stroke="${W}" stroke-width="6" stroke-opacity=".7"/>`;
 for(let i=0;i<60;i++){const a=i/60*Math.PI*2;o+=line(cx+Math.cos(a)*88,662+Math.sin(a)*88,cx+Math.cos(a)*105,662+Math.sin(a)*105,5,.85);}
 o+=`<circle cx="${cx}" cy="662" r="80" fill="${BG}" fill-opacity=".45" stroke="${W}" stroke-width="7" stroke-opacity=".8"/><circle cx="${cx}" cy="662" r="60" fill="${BG}"/><circle cx="${cx-26}" cy="662" r="17" fill="#fff"/>`;}
// párpados
o+=mirror(`<path d="M360 556C420 505 535 510 585 610C515 585 440 570 360 556Z" fill="#62636a"/><path d="M360 556C420 505 535 510 585 610" fill="none" stroke="${W}" stroke-width="9"/>`
 +`<path d="M298 543L594 614L592 630L300 553Z" fill="#f2f2ef"/>`);
// pico
o+=`<path d="M578 692Q640 648 704 692C706 775 672 860 640 925C612 860 574 775 578 692Z" fill="#dededa" stroke="${BG}" stroke-width="5"/>`
 +`<path d="M610 698C610 770 622 830 636 868" fill="none" stroke="${BG}" stroke-width="10" stroke-linecap="round"/><path d="M631 700C632 760 638 815 645 848" fill="none" stroke="${BG}" stroke-width="5" stroke-linecap="round"/>`;
fs.writeFileSync(path.join(__dirname,'cabeza.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 1040" width="1280" height="1040"><rect width="1280" height="1040" fill="${BG}"/><defs><clipPath id="h"><path d="${head}"/></clipPath></defs>${o}</svg>\n`);
