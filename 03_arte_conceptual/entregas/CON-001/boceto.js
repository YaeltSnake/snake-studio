// Boceto 1 de Owl [PROPUESTA]: mascara solida grabada sobre rostro de estatica. A: cuencas negras, B: con estatica.
const fs=require('fs'),path=require('path');
let seed=5;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const n=v=>v.toFixed(1);
const noise=(x0,y0,x1,y1,c)=>{let s=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="#101114"/>`;
  for(let y=y0;y<y1;y+=6){const shift=rnd()<.07?rnd(-30,30):0;for(let x=x0;x<x1;x+=rnd(5,13)){const v=Math.floor(Math.pow(rnd(),1.6)*c);
    s+=`<rect x="${n(x+shift)}" y="${y}" width="${n(rnd(3,11))}" height="4" fill="rgb(${v},${v},${v})"/>`;}}return s;};
const face='M250 250C330 180 470 180 550 250C600 340 590 520 520 640Q460 725 400 740Q340 725 280 640C210 520 200 340 250 250Z';
const mask='M240 150L330 232Q400 208 470 232L560 150C556 250 578 300 566 390C552 500 490 560 438 590L400 652L362 590C310 560 248 500 234 390C222 300 244 250 240 150Z';
const eyeL='M272 372C296 330 352 334 374 388C356 428 296 432 272 372Z',eyeR='M528 372C504 330 448 334 426 388C444 428 504 432 528 372Z';
function owl(staticEyes){
  let o=`<rect width="800" height="1000" fill="#040405"/>`
   +`<path d="M400 60C190 80 130 280 140 480C145 640 70 760 20 1000H780C730 760 655 640 660 480C670 280 610 80 400 60Z" fill="#0c0d10"/>`
   +`<path d="M400 100C230 120 190 300 200 470C208 640 300 770 400 800C500 770 592 640 600 470C610 300 570 120 400 100Z" fill="#030304"/>`;
  for(const [d,w] of [['M400 60C190 80 130 280 140 480C145 640 70 760 20 1000',2.5],['M400 100C230 120 190 300 200 470C208 640 300 770 400 800',1.5],['M300 790C260 850 240 920 235 1000',1.5]])
    for(const t of ['','matrix(-1 0 0 1 800 0)'])o+=`<path d="${d}" transform="${t}" fill="none" stroke="#3a3d44" stroke-width="${w}"/>`;
  o+=`<g clip-path="url(#f)">${noise(200,190,600,750,150)}</g>`;
  let m=`<path d="${mask}" fill="#d9d8d3"/><g clip-path="url(#m)">`;
  // grabado: plumas radiales desde cada cuenca
  for(const cx of [323,477])for(let i=0;i<170;i++){const a=i/170*6.283+rnd(-.02,.02),r=rnd(62,76),e=r+rnd(30,95);
    m+=`<path d="M${n(cx+Math.cos(a)*r)} ${n(382+Math.sin(a)*r*.85)}L${n(cx+Math.cos(a)*e)} ${n(382+Math.sin(a)*e*.85)}" stroke="#14151a" stroke-width="${n(rnd(.8,2.4))}" stroke-opacity="${n(rnd(.45,.95))}" stroke-linecap="round"/>`;}
  // sombra lateral derecha y bajo la frente
  for(let i=0;i<150;i++){const x=rnd(470,600),y=rnd(230,600);m+=`<path d="M${n(x)} ${n(y)}l${n(rnd(14,34))} ${n(-rnd(14,34))}" stroke="#14151a" stroke-width="1.6" stroke-opacity="${n((x-460)/150)}"/>`;}
  for(let k=0;k<9;k++)m+=`<path d="M${250+k*7} ${170+k*14}Q400 ${250+k*16} 400 ${332+k*5}Q400 ${250+k*16} ${550-k*7} ${170+k*14}" fill="none" stroke="#14151a" stroke-width="${n(1+ (k%3)*.5)}"/>`;
  m+='</g>';
  m+=`<path d="M236 146L400 330L564 146L548 232L400 372L252 232Z" fill="#eceae4" stroke="#101115" stroke-width="3"/>`;
  for(const d of [eyeL,eyeR]){m+=`<path d="${d}" fill="#000" stroke="#101115" stroke-width="9"/>`;}
  if(staticEyes)m+=`<g clip-path="url(#e)">${noise(268,325,532,432,190)}</g>`+[eyeL,eyeR].map(d=>`<path d="${d}" fill="none" stroke="#101115" stroke-width="9"/>`).join('');
  m+=`<path d="M380 388Q400 372 420 388C420 455 410 500 400 528C390 500 380 455 380 388Z" fill="#c4c2bc" stroke="#101115" stroke-width="3"/><path d="M394 392Q392 455 399 505" fill="none" stroke="#101115" stroke-width="3"/>`;
  m+=`<path d="${mask}" fill="none" stroke="#8d8c88" stroke-width="3"/>`;
  return o+m;}
for(const [name,flag] of [['A',false],['B',true]])fs.writeFileSync(path.join(__dirname,`owl_${name}.svg`),
 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000"><defs><clipPath id="f"><path d="${face}"/></clipPath><clipPath id="m"><path d="${mask}"/></clipPath><clipPath id="e"><path d="${eyeL}"/><path d="${eyeR}"/></clipPath></defs>${owl(flag)}</svg>\n`);
