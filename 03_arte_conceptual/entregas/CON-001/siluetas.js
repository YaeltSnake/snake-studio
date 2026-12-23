// Tres siluetas de mascara [PROPUESTA]: forma, cuencas y volumen. Sin grabado ni marca todavia.
const fs=require('fs'),path=require('path');
let seed=9;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const n=v=>v.toFixed(1),mir='matrix(-1 0 0 1 800 0)',both=s=>s+`<g transform="${mir}">${s}</g>`;
function noise(){let s='';for(let y=180;y<760;y+=5){const sh=rnd()<.08?rnd(-25,25):0;for(let x=190;x<610;x+=rnd(4,9)){const v=Math.floor(Math.pow(rnd(),2)*170);s+=`<rect x="${n(x+sh)}" y="${y}" width="${n(rnd(3,8))}" height="3.5" fill="rgb(${v},${v},${v})"/>`;}}return s;}
// cada mascara: mitad izquierda (x<=400), cuenca izquierda, ceño, pico y planos de luz
const M={
 alargada:{half:'M400 250C372 236 330 214 288 128C268 220 262 300 270 392C278 520 318 640 400 742',
  eye:'M290 372C300 326 362 326 378 384C380 434 352 462 326 458C298 452 286 414 290 372Z',
  brow:'M288 128C318 232 352 292 400 330L400 362C344 340 300 284 276 210Z',beak:'M400 370C420 396 428 440 418 500L400 590L382 500C372 440 380 396 400 370Z',
  cheek:'M274 420C290 540 330 640 400 742L400 640C350 590 318 520 312 468Z'},
 redonda:{half:'M400 262C376 214 318 196 270 214C212 244 196 320 204 396C216 508 292 600 400 664',
  eye:'M232 376C232 324 272 298 310 302C352 308 376 340 376 384C374 430 344 458 304 458C262 456 232 424 232 376Z',
  brow:'M400 262C376 214 318 196 270 214C244 228 226 246 216 270C262 244 330 252 366 292C386 318 396 344 400 372Z',beak:'M400 396C416 414 420 444 414 476L400 532L386 476C380 444 384 414 400 396Z',
  cheek:'M206 410C222 520 296 600 400 664L400 616C320 572 254 500 236 434Z'},
 angulosa:{half:'M400 300L220 150L232 320L212 420L268 560L352 612L400 720',
  eye:'M248 372L372 420L348 462L280 456Z',
  brow:'M220 150L400 300L400 410L246 344L232 290Z',beak:'M400 404L428 446L400 610L372 446Z',
  cheek:'M212 420L268 560L352 612L400 720L400 640L366 570L290 532Z'}};
function mask(k,flat){const m=M[k],full=`${m.half}C0 0 0 0 0 0`;
  // contorno completo: la mitad y su espejo
  const body=`<path d="${m.half}L400 300Z"/>`;
  const paint=c=>both(`<path d="${m.half}Z" fill="${c}"/>`);
  if(flat)return paint('#fff')+both(`<path d="${m.eye}" fill="#000"/>`);
  let o=`<g transform="translate(0 16)" opacity=".9">${paint('#000')}</g><g transform="translate(0 7)">${paint('#6d6b66')}</g>`+paint('url(#hueso)');
  o+=both(`<path d="${m.cheek}" fill="#57554f" fill-opacity=".45"/><path d="${m.brow}" fill="url(#ceja)"/>`
    +`<path d="${m.eye}" fill="none" stroke="#9a978f" stroke-width="30" stroke-linejoin="round"/><path d="${m.eye}" fill="#000" stroke="#1b1a18" stroke-width="11" stroke-linejoin="round"/>`);
  o+=`<path d="${m.beak}" transform="translate(12 20)" fill="#000" fill-opacity=".4"/><path d="${m.beak}" fill="url(#hueso)" stroke="#55534e" stroke-width="2"/><path d="${m.beak.replace(/C[^L]*L400/,'L400')}" fill="none"/>`;
  return o;}
const hood='<path d="M400 52C222 66 138 210 144 420C150 560 100 720 10 1000H790C700 720 650 560 656 420C662 210 578 66 400 52Z" fill="url(#tela)"/>'
 +'<path d="M400 112C262 120 200 260 204 430C210 600 300 740 400 796C500 740 590 600 596 430C600 260 538 120 400 112Z" fill="#020203"/>';
const folds=both('<path d="M400 52C222 66 138 210 144 420C148 520 122 640 70 800C150 690 190 560 192 430C192 260 270 130 400 104Z" fill="#23252c"/>'
 +'<path d="M170 300C150 470 170 620 250 760C200 790 150 880 120 1000H175C195 880 240 800 300 770C220 640 180 470 170 300Z" fill="#050506"/>'
 +'<path d="M300 790C270 850 255 930 260 1000H292C292 925 305 860 345 806Z" fill="#1b1d22"/>');
// sombra de la capucha sobre la parte alta
const shade='<path d="M400 112C262 120 200 260 204 430C224 270 300 196 400 190C500 196 576 270 596 430C600 260 538 120 400 112Z" fill="#000" fill-opacity=".75"/>';
const defs='<defs><linearGradient id="hueso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f2ec"/><stop offset=".55" stop-color="#cfccc4"/><stop offset="1" stop-color="#77746d"/></linearGradient>'
 +'<linearGradient id="ceja" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#a5a29a"/></linearGradient>'
 +'<linearGradient id="tela" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1e24"/><stop offset="1" stop-color="#08080a"/></linearGradient><clipPath id="f"><ellipse cx="400" cy="470" rx="158" ry="272"/></clipPath></defs>';
const svg=(body,vb='0 0 800 1000',w=800,h=1000)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${defs}${body}</svg>\n`;
for(const k in M){
  fs.writeFileSync(path.join(__dirname,`mascara_${k}.svg`),svg(`<rect width="800" height="1000" fill="#040405"/>${hood}${folds}<g clip-path="url(#f)">${noise()}</g>${mask(k)}${shade}`));
  fs.writeFileSync(path.join(__dirname,`silueta_${k}.svg`),svg(`<rect x="150" y="90" width="500" height="700" fill="#000"/>${mask(k,true)}`,'150 90 500 700',500,700));}
