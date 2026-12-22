// Version con guiño [PROPUESTA]: murciélago cabeza abajo en las plumas del pecho. No cambia las versiones aprobadas.
const fs=require('fs'),path=require('path');
const IN=path.join(__dirname,'..','final'),OUT=path.join(__dirname,'..','guino');
// mitad derecha, cabeza hacia arriba, centrada en 0,0; luego se gira 180
const half='M0 -92L12 -100L34 -138L40 -88Q46 -70 36 -52Q52 -46 60 -34Q110 -104 214 -112Q188 -78 196 -20Q168 -40 146 -6Q120 -26 100 14Q76 -4 52 30Q44 70 18 92L26 128L8 112L0 118';
const bat=`<path d="${half}Z"/><path transform="scale(-1 1)" d="${half}Z"/>`;
for(const k of ['buho','completo'])for(const s of ['blanco','negro','negro_pupila']){
  const src=fs.readFileSync(path.join(IN,`noctodes_${k}_${s}.svg`),'utf8'),mark='<clipPath id="cola2">';
  if(!src.includes(mark))throw Error('sin marca');
  const c=s==='blanco'?'#07080b':'#ffffff';
  const layer=`<g fill="${c}" fill-opacity=".74" transform="translate(642 600) rotate(180) scale(.86)">${bat}</g>`;
  fs.writeFileSync(path.join(OUT,`noctodes_${k}_${s}_guino.svg`),src.replace(mark,layer+mark));}
