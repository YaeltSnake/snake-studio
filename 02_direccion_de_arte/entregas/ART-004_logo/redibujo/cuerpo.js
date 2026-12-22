// Paso 2: cuerpo. Coordenadas: recorte 160x180 del cuadro original (desde 304,110), x8. La cabeza va desplazada -800.
const fs=require('fs'),path=require('path');
const W='#e6e6e3',BG='#07080b',n=v=>v.toFixed(1),M=1282;
const P=(d,{f='none',fo=1,s=W,w=6,so=1}={})=>`<path d="${d}" fill="${f}" fill-opacity="${fo}" stroke="${s}" stroke-width="${w}" stroke-opacity="${so}" stroke-linejoin="round" stroke-linecap="round"/>`;
const mirror=s=>s+`<g transform="matrix(-1 0 0 1 ${M} 0)">${s}</g>`;
const body='M236 104C140 180 42 370 42 540C45 800 200 1010 358 1198L380 1110L902 1110L924 1198C1085 1010 1240 800 1240 540C1240 370 1145 180 1048 104Q642 260 236 104Z';
const chest='M408 214Q642 250 874 214C845 330 838 450 840 560L836 930L800 1110L482 1110L446 930L442 560C445 450 438 330 408 214Z';
let o='';
// ala izquierda (la derecha es su espejo)
let wing=P('M42 540C42 370 140 180 236 104L408 214C438 330 445 450 442 560L446 930L482 1110L358 1198C200 1010 45 800 42 540Z',{f:W,fo:.16,s:'none'});
// plumas cortas en óvalo
for(let r=0;r<7;r++){const y=170+r*46;for(let c=-1;c<9;c++){const x=94+c*46+(r%2)*0;
  wing+=`<ellipse cx="${x+32}" cy="${y}" rx="17" ry="27" fill="${BG}" fill-opacity=".55" stroke="${W}" stroke-width="5" stroke-opacity=".8"/>`+P(`M${x+32} ${y-17}V${y+17}`,{w:5,so:.75});}}
// plumas medias en espiga
for(let c=0;c<8;c++){const x=132+c*40,y0=478,y1=690+Math.min(c,3)*22;
  wing+=P(`M${x-19} ${y0}Q${x-8} ${(y0+y1)/2} ${x+10} ${y1+20}L${x+30} ${y0+((y1-y0)/2)}L${x+19} ${y0}Z`,{f:BG,fo:.7,s:'none'});
  for(let y=y0+14;y<y1;y+=24){const dx=(y-y0)/(y1-y0)*10;wing+=P(`M${x-16+dx} ${y-10}L${x+dx} ${y+8}L${x+16+dx} ${y-10}`,{w:5,so:.8});}
  wing+=P(`M${x} ${y0}Q${x+2} ${(y0+y1)/2} ${x+10} ${y1}`,{w:4,so:.6});}
// plumas largas: tres hileras
for(const [y,x0,cnt,len,step] of [[725,118,6,110,58],[850,165,5,105,57],[935,250,4,150,50]]){
  for(let c=0;c<cnt;c++){const x=x0+c*step,yy=y+[0,30,45,40,30,15][c],h=step*.46;
    wing+=P(`M${x-h} ${yy}L${x} ${yy+34}L${x+h} ${yy}L${x+h+14} ${yy+len}L${x+14} ${yy+len+30}L${x-h+14} ${yy+len}Z`,{f:BG,fo:.55,w:4,so:.55})
      +P(`M${x+4} ${yy+44}L${x+14} ${yy+len+12}`,{w:13,so:.28})+P(`M${x-h} ${yy}L${x} ${yy+34}L${x+h} ${yy}`,{w:11});}}
o+=`<clipPath id="ala"><path d="M42 540C42 370 140 180 236 104L408 214C438 330 445 450 442 560L446 930L482 1110L358 1198C200 1010 45 800 42 540Z"/></clipPath>`;
o+=mirror(`<g clip-path="url(#ala)">${wing}</g>`+P('M70 480C62 640 100 760 160 860C105 730 95 600 112 480Z',{f:W,fo:.35,s:'none'}));
// pecho: rombos con gota
let c=`<path d="${chest}" fill="${BG}"/>`;
for(let r=-1;r<15;r++)for(let k=-1;k<8;k++){const x=434+k*75+(r%2?37.5:0),y=262+r*62;
  c+=P(`M${x} ${y-52}Q${x+14} ${y-18} ${x+37} ${y+10}Q${x+12} ${y+30} ${x} ${y+62}Q${x-12} ${y+30} ${x-37} ${y+10}Q${x-14} ${y-18} ${x} ${y-52}Z`,{w:4,so:.42})
   +`<path d="M${x} ${y-20}Q${x+13} ${y+4} ${x} ${y+22}Q${x-13} ${y+4} ${x} ${y-20}Z" fill="${W}" fill-opacity=".92"/>`;}
o+=`<clipPath id="pecho"><path d="${chest}"/></clipPath><g clip-path="url(#pecho)">${c}</g>`;
o+=P(body,{w:11,so:.9})+mirror(P('M408 214C438 330 445 450 442 560L446 930L482 1110',{w:9,so:.9}));
// cola
let t=P('M412 1205L872 1205L902 1368L852 1352L800 1400L748 1362L696 1404L642 1366L590 1404L538 1362L486 1400L434 1352L382 1368Z',{f:W,fo:.14,w:8});
for(let i=0;i<8;i++){const x=468+i*50;t+=`<ellipse cx="${x}" cy="1222" rx="14" ry="20" fill="${BG}" stroke="${W}" stroke-width="5"/>`;}
for(let i=0;i<8;i++){const x=450+i*49;t+=P(`M${x} 1262L${x+24} 1240L${x+48} 1262`,{w:6});}
t+=P('M404 1256Q642 1290 880 1256',{w:15})+P('M394 1326Q642 1362 890 1326',{w:13});
for(let i=0;i<9;i++){const x=448+i*47;t+=P(`M${x} 1314L${x+11} 1286L${x+22} 1314M${x+28} 1290V1316`,{w:6,so:.85});}
o+=t;
// garras
const foot=x=>{let g=P(`M${x-112} 975C${x-115} 860 ${x+115} 860 ${x+112} 975Q${x} 940 ${x-112} 975Z`,{f:BG,w:8});
 for(let i=-5;i<=5;i++)g+=P(`M${x+i*9} 905L${x+i*19} 952`,{w:5,so:.55});
 g+=P(`M${x-118} 1095L${x-40} 1095L${x-30} 1010L${x+30} 1010L${x+40} 1095L${x+118} 1095C${x+95} 1010 ${x+55} 965 ${x} 962C${x-55} 965 ${x-95} 1010 ${x-118} 1095Z`,{f:BG,w:7});
 // tres dedos anillados
 for(const [a,b] of [[-78,-30],[0,0],[78,30]])for(let j=0;j<6;j++){const t=j/5,px=x+b+(a-b)*t*t,py=985+t*100;g+=P(`M${px-20} ${py}Q${px} ${py+12} ${px+20} ${py}`,{w:8});}
 g+=P(`M${x-118} 1095H${x+118}`,{w:14});
 for(const [a,d] of [[-105,26],[-18,14],[62,24]])g+=P(`M${x+a} 1090L${x+a+46} 1090Q${x+a+44+d/2} 1130 ${x+a+32+d} 1166Q${x+a+8} 1132 ${x+a} 1090Z`,{f:W,s:'none'});
 return g;};
o+=foot(515)+foot(767);
const head=fs.readFileSync(path.join(__dirname,'cabeza.svg'),'utf8').replace(/^[\s\S]*?<defs>/,'<defs>').replace(/<\/svg>\s*$/,'');
const halo=head.match(/<circle cx="643" cy="620"[^>]*\/>/g).join('');
fs.writeFileSync(path.join(__dirname,'cuerpo.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -800 1280 2240" width="1280" height="2240"><rect y="-800" width="1280" height="2240" fill="${BG}"/><g transform="translate(0 -800)">${halo}</g>${o}<g transform="translate(0 -800)">${head.replace(/<circle cx="643" cy="620"[^>]*\/>/g,'')}</g></svg>\n`);
