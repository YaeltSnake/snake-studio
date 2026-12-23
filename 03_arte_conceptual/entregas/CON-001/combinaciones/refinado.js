// Pasada de detalle [PROPUESTA] a las elegidas 0, 2 y 5: planos con aristas, puntas, pico facetado y plumas grabadas.
// Uso: node refinado.js   (toma fondo, capucha y estatica de combinaciones.js)
const fs=require('fs'),path=require('path');
const base=fs.readFileSync(path.join(__dirname,'combinaciones.js'),'utf8');
const {P,line,blur,both,flip,rnd,n,DEFS,hood,HEAD,HOOD_IN,reseed}=new Function('require','__dirname',base.slice(0,base.indexOf('function engraving')).replace('let seed=1;','let seed=1;const reseed=v=>{seed=v;};')+';return {P,line,blur,both,flip,rnd,n,DEFS,hood,HEAD,HOOD_IN,reseed};')(require,__dirname);

const MASK='M400 234C340 232 272 196 206 122C222 200 236 262 232 318C226 352 214 384 198 418L232 444L216 502L254 516L248 576C290 586 326 596 352 616C372 646 388 678 400 720C412 678 428 646 448 616C474 596 510 586 552 576L546 516L584 502L568 444L602 418C586 384 574 352 568 318C564 262 578 200 594 122C528 196 460 232 400 234Z';
const EYE='M242 384C296 392 348 414 384 440C376 480 346 498 310 494C272 486 248 448 242 384Z';
const BROW='M206 122C262 218 330 282 400 318L400 422L372 402C326 388 286 384 248 386L196 406L228 340C236 300 230 210 206 122Z';
const BROW_UP='M206 122C262 218 330 282 400 318L400 368C320 330 250 240 206 122Z';
const RIDGE='M206 122C250 240 320 330 400 368';
const BEAK='M400 380C412 408 424 424 438 446C430 500 408 532 400 624C392 532 370 500 362 446C376 424 388 408 400 380Z';
// planos de la mitad izquierda: puntos, tono izquierdo, tono derecho (una sola luz: arriba a la izquierda)
const F=[
 ['232,318 198,418 232,444 266,456 244,384','#bdbab2','#77746d'],
 ['232,444 216,502 254,516 292,486 266,456','#cdcac2','#85827b'],
 ['254,516 248,576 302,560 292,486','#b0ada5','#69665f'],
 ['266,456 310,494 364,480 378,540 302,560 292,486','#eae7df','#9e9b93'],
 ['248,576 302,560 378,540 352,616','#9a978f','#5a5852'],
 ['352,616 378,540 400,600 400,720','#b7b4ac','#68655e'],
 ['364,480 384,440 400,430 400,600 378,540','#cfccc4','#8a877f']];

const EXTRA=`<defs>
<linearGradient id="luz" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
<linearGradient id="h1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffefa"/><stop offset="1" stop-color="#cfccc4"/></linearGradient>
<linearGradient id="h2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cac7bf"/><stop offset="1" stop-color="#7e7b74"/></linearGradient>
<linearGradient id="n1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#474a54"/><stop offset="1" stop-color="#17181d"/></linearGradient>
<linearGradient id="n2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17181c"/><stop offset="1" stop-color="#030304"/></linearGradient>
<linearGradient id="lid" gradientUnits="userSpaceOnUse" x1="0" y1="384" x2="0" y2="498"><stop offset="0" stop-color="#25231f"/><stop offset=".55" stop-color="#8d8a82"/><stop offset="1" stop-color="#fffdf6"/></linearGradient>
<filter id="grano" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .9 0 0 0 -.3" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in"/></filter>
<clipPath id="rm"><path d="${MASK}"/></clipPath><clipPath id="rf"><path d="${HOOD_IN}"/></clipPath></defs>`;

const face=()=>`<g clip-path="url(#ch)"><g filter="url(#tv)"><rect width="800" height="1000"/></g>${P(HEAD,'fill="url(#craneo)"')}${line('M262 520C300 600 340 660 400 690C460 660 500 600 538 520','#000',34,.55,blur(12))}</g>`;

// pluma grabada: cuerpo que tapa a la de abajo, nervio y barbas
function lance(x,y,a,len,w){
  const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>n(x+c*u-s*v)+' '+n(y+s*u+c*v);
  const d=`M${p(0,0)}C${p(len*.2,-w*1.1)} ${p(len*.7,-w)} ${p(len,0)}C${p(len*.7,w)} ${p(len*.2,w*1.1)} ${p(0,0)}Z`;
  let barbs='';for(let i=1;i<=7;i++){const u=len*i/9,h=w*.66*Math.sin(Math.PI*(i+1)/10);barbs+=`M${p(u,0)}L${p(u+len*.11,-h)}M${p(u,0)}L${p(u+len*.11,h)}`;}
  return `<path d="${d}" fill="url(#hueso)"/><path d="${d}" fill="none" stroke="#1c1b17" stroke-opacity=".85" stroke-width="1.8"/><path d="M${p(0,0)}L${p(len*.9,0)}" stroke="#1c1b17" stroke-width="2.2" fill="none"/><path d="${barbs}" stroke="#1c1b17" stroke-opacity=".62" stroke-width="1.15" fill="none"/>`;
}
function engraving(){
  let h='';
  // hileras de fuera hacia dentro, para que cada una monte sobre la anterior
  for(const [k,count,len,w,off] of [[1.75,13,70,15,0],[1.4,13,66,14,.5],[1.08,12,56,12,0]])
    for(let i=0;i<count;i++){const a=.05+(i+off)*(3.5/count),x=312+Math.cos(a)*66*k,y=440+Math.sin(a)*52*k;
      h+=lance(x,y,Math.atan2(Math.sin(a)*66,Math.cos(a)*52),len,w);}
  for(let i=5;i>=0;i--)h+=lance(384-i*26,296-i*27,-2.05-i*.04,62-i*3,10);      // cresta sobre el ceño
  for(let i=0;i<4;i++)h+=lance(398-i*9,628-i*20,1.7+i*.09,66,9);               // menton
  return both(h);
}
function mask(o){
  reseed(11);
  let s=P(MASK,`fill="#000" fill-opacity=".85" transform="translate(10 34)" ${blur(20)}`)+P(MASK,'fill="#44423d" transform="translate(0 11)"')+P(MASK,'fill="url(#hueso)"');
  let r='';
  const plane=(pts,c)=>`<polygon points="${pts}" fill="${c}"/><polygon points="${pts}" fill="url(#luz)"/>`;
  for(const [pts,l,d] of F){const m=pts.split(' ').map(q=>{const [x,y]=q.split(',');return `${800-x},${y}`;}).join(' ');r+=plane(pts,l)+plane(m,d);}
  // aristas: filo de luz a la izquierda, pliegue oscuro a la derecha
  const edges='M198 418L266 456L292 486L378 540L400 600M216 502L292 486M248 576L302 560L378 540M352 616L378 540';
  r+=line(edges,'#fffdf5',1.6,.45)+flip(line(edges,'#1e1d1a',1.4,.35))+line('M400 600V720','#fffdf5',2,.6);
  // frente
  const fl='M400 234C340 232 272 196 206 122C262 218 330 282 400 318Z';
  r+=P(fl,'fill="url(#h1)"')+flip(P(fl,'fill="url(#h2)"'))+line('M400 234V318','#5e5b54',1.6,.6);
  if(o.g)r+=engraving();
  r+=line(BROW,'#000',22,.6,'transform="translate(0 15)" '+blur(6))+flip(line(BROW,'#000',22,.6,'transform="translate(0 15)" '+blur(6)));
  // cuencas con bisel
  r+=both(P(EYE,'fill="none" stroke="#000" stroke-opacity=".45" stroke-width="40" '+blur(12))+P(EYE,'fill="none" stroke="url(#lid)" stroke-width="20"')+P(EYE,'fill="#000" stroke="#0c0b0a" stroke-width="5"'));
  r+=`<g filter="url(#grano)" opacity="${o.p?.16:.2}" style="mix-blend-mode:multiply"><path d="${MASK}"/></g>`;
  r+=`<rect x="190" y="110" width="420" height="230" fill="url(#sombra)" opacity=".75"/>`;
  let t=both(line(BROW,'#000',14,.55,'transform="translate(0 12)" '+blur(6)));
  // ceño: dos planos separados por una arista, rematado en punta
  const [up,low,hi]=o.v?['url(#n1)','url(#n2)','#dfe3ee']:['url(#h1)','url(#h2)','#ffffff'];
  t+=P(BROW,`fill="${low}"`)+P(BROW_UP,`fill="${up}"`)+flip(P(BROW,`fill="${low}"`)+P(BROW_UP,`fill="${up}"`)+P(BROW,'fill="#000" fill-opacity=".28"'));
  t+=line(RIDGE,hi,3.2,o.v?.95:1)+flip(line(RIDGE,hi,2.2,o.v?.4:.55));
  t+=both(line('M248 386C286 384 326 388 372 402L400 422',o.v?'#8b8f9b':'#fffdf5',2,.8)+line('M196 406L248 386',hi,2,.7));
  t+=line('M400 318V422','#000',2,o.v?.8:.35);
  // pico facetado, de una pieza con el ceño
  const c=o.p?['#d5d9e2','#63666f','#9397a2','#23252c','#1b1d23','#030304']:['#ffffff','#d5d2ca','#f1eee6','#b9b6ae','#96938b','#57544e'];
  t+=P(BEAK,`fill="#000" fill-opacity=".55" transform="translate(13 22)" ${blur(6)}`)
    +`<linearGradient id="pt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient><linearGradient id="pr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[4]}"/><stop offset="1" stop-color="${c[5]}"/></linearGradient>`
    +P('M362 446L400 466L400 624C392 532 370 500 362 446Z','fill="url(#pl)"')+P('M438 446L400 466L400 624C408 532 430 500 438 446Z','fill="url(#pr)"')
    +P('M400 380C412 408 424 424 438 446L400 466L362 446C376 424 388 408 400 380Z','fill="url(#pt)"')
    +line('M400 384V618','#fff',2.2,o.p?.9:.8)+line('M362 446L400 466L438 446','#fff',1.6,.55)+line(BEAK,o.p?'#000':'#4d4a44',2.4,.9);
  return s+`<g clip-path="url(#rm)">${r}</g>`+line(MASK,'url(#canto)',3,1)+t;
}
const wrap=(body,vb,w,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${DEFS}${EXTRA}${body}</svg>\n`;
for(const [name,o] of [['0',{}],['2',{v:1,p:1}],['5',{g:1,p:1}]]){
  fs.writeFileSync(path.join(__dirname,`refinado_${name}.svg`),wrap(`<rect width="800" height="1000" fill="#040405"/>${hood()}${face()}${mask(o)}`,'0 0 800 1000',800,1000));
  fs.writeFileSync(path.join(__dirname,`refinado_mascara_${name}.svg`),wrap(`<rect x="170" y="100" width="460" height="640" fill="#040405"/>${mask(o)}`,'170 100 460 640',460,640));}
