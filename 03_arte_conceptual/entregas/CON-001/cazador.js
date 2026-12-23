// Mascara angulosa refinada [PROPUESTA]: facetas con una sola luz (arriba izquierda), pico ganchudo. v2 añade un corte.
const fs=require('fs'),path=require('path');
let seed=9;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const n=v=>v.toFixed(1);
function noise(){let s='';for(let y=190;y<790;y+=5){const sh=rnd()<.08?rnd(-28,28):0;for(let x=190;x<610;x+=rnd(4,9)){
  // el rostro de estatica: mas luz en pomulos y menton, huecos oscuros donde irian los ojos
  const lit=Math.max(.55,1-Math.hypot((x-400)/260,(y-520)/380)),v=Math.floor(Math.pow(rnd(),1.3)*255*lit);
  s+=`<rect x="${n(x+sh)}" y="${y}" width="${n(rnd(3,8))}" height="3.5" fill="rgb(${v},${v},${v})"/>`;}}return s;}
// faceta: puntos de la mitad izquierda, tono izquierdo y tono derecho
const F=[
 ['400,330 196,128 236,268','#f6f4ee','#c9c6be'],   // oreja
 ['400,330 236,268 226,344 262,352','#d9d6ce','#98958d'], // sien
 ['400,330 196,128 300,196 400,282','#bdbab2','#817e77'], // frente lateral
 ['196,128 236,268 226,344 208,420 222,300','#8f8c85','#55534e'],
 ['226,344 262,352 250,366 208,420','#c3c0b8','#7d7a73'],
 ['208,420 250,366 280,462 268,556','#aeaba3','#6a6861'],
 ['268,556 280,462 350,478 372,452 372,560 352,606','#d2cfc7','#8b8881'], // pomulo
 ['268,556 352,606 400,724 372,560','#8d8a83','#57554f'],
 ['352,606 372,560 400,590 400,724','#b5b2aa','#76736c'],
 ['372,560 372,452 400,420 400,590','#c6c3bb','#85827b']];
const eye='M248 366L378 418L352 468L282 462Z',brow='M196 128L400 330L400 398L236 330L246 280Z';
const pts=(s,m)=>s.split(' ').map(p=>{const [x,y]=p.split(',');return `${m?800-x:x},${y}`;}).join(' ');
const flip=s=>`<g transform="matrix(-1 0 0 1 800 0)">${s}</g>`,both=s=>s+flip(s);
const outline='M400 282L300 196L196 128L222 300L208 420L268 556L352 606L400 724L448 606L532 556L592 420L578 300L604 128L500 196Z';
function mask(cut){
  let o=`<path d="${outline}" transform="translate(0 20)" fill="#000" opacity=".85"/><path d="${outline}" transform="translate(0 9)" fill="#3f3d39"/><path d="${outline}" fill="#aaa79f"/>`;
  for(const [p,l,r] of F)o+=`<polygon points="${pts(p)}" fill="${l}" stroke="${l}"/><polygon points="${pts(p,1)}" fill="${r}" stroke="${r}"/>`;
  o+=`<path d="${brow}" fill="#fffdf7"/>${flip(`<path d="${brow}" fill="#d4d1c9"/>`)}`;
  o+=both(`<path d="M236 330L400 398L400 424L378 418L248 366Z" fill="#000" fill-opacity=".45"/><path d="${eye}" fill="#000" stroke="#0d0d0c" stroke-width="14" stroke-linejoin="miter"/><path d="M270 478L352 484L384 428" fill="none" stroke="#f1efe8" stroke-width="5" stroke-opacity=".7"/>`);
  // pico ganchudo
  o+=`<path d="M400 392L452 450L436 548L404 640L412 560L400 548Z" fill="#000" fill-opacity=".45"/>`
   +`<path d="M400 384L366 436L374 520L400 626Z" fill="#fbf9f3"/><path d="M400 384L434 436L426 520L400 626Z" fill="#8a877f"/>`;
  if(cut)o+='<path d="M516 212L494 300L508 318L474 420L490 470L462 566L470 572L504 470L492 424L526 318L512 298L530 214Z" fill="#050505"/>';
  return o;}
const hood='<path d="M400 40C218 52 112 190 118 420C122 580 70 740 0 1000H800C730 740 678 580 682 420C688 190 582 52 400 40Z" fill="#14161b"/>'
 +['M400 40C218 52 112 190 118 420C122 560 90 690 30 850C130 720 160 590 162 420C164 220 262 96 400 84Z|#3a3e48',
   'M162 420C166 600 150 760 80 1000H170C215 830 250 760 300 730C215 640 190 540 186 420C184 250 262 130 400 112L400 84C262 96 164 220 162 420Z|#20232a',
   'M300 730C250 800 215 900 210 1000H262C275 900 310 830 356 786Z|#2a2d35',
   'M356 786C330 850 322 930 330 1000H380C372 920 376 860 400 804Z|#08090b'].map(s=>{const [d,c]=s.split('|');
   return `<path d="${d}" fill="${c}"/><path d="${d}" transform="matrix(-1 0 0 1 800 0)" fill="${c}" opacity=".6"/>`;}).join('')
 +'<path d="M400 112C262 124 186 250 190 430C196 610 290 740 400 800C510 740 604 610 610 430C614 250 538 124 400 112Z" fill="#010102"/>';
const svg=cut=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000"><defs><clipPath id="f"><ellipse cx="400" cy="490" rx="166" ry="284"/></clipPath><radialGradient id="s" cx=".5" cy="0" r=".75"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`
 +`<rect width="800" height="1000" fill="#040405"/>${hood}<g clip-path="url(#f)">${noise()}</g>${mask(cut)}<rect x="190" y="112" width="420" height="190" fill="url(#s)" opacity=".5"/></svg>\n`;
fs.writeFileSync(path.join(__dirname,'cazador_1.svg'),svg(false));seed=9;fs.writeFileSync(path.join(__dirname,'cazador_2.svg'),svg(true));
