// Rama, sello y versiones finales. Uso: node final.js (despues de cabeza.js, cuerpo.js y detalle.js; la simplificada sale de simple.js)
const fs=require('fs'),path=require('path');
let seed=23;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647;};
const W='#e6e6e3',BG='#07080b',n=v=>v.toFixed(1),OUT=path.join(__dirname,'..','final');
function ink(p0,c,p1,w,o=1,col=W){const L=[],R=[];for(let i=0;i<=10;i++){const t=i/10,u=1-t;
  const x=u*u*p0[0]+2*u*t*c[0]+t*t*p1[0],y=u*u*p0[1]+2*u*t*c[1]+t*t*p1[1];
  const dx=2*u*(c[0]-p0[0])+2*t*(p1[0]-c[0]),dy=2*u*(c[1]-p0[1])+2*t*(p1[1]-c[1]),l=Math.hypot(dx,dy)||1;
  const h=w/2*(.18+.82*Math.sin(Math.PI*Math.min(.95,t*.9+.05)));L.push([x-dy/l*h,y+dx/l*h]);R.push([x+dy/l*h,y-dx/l*h]);}
  return `<path d="M${L.concat(R.reverse()).map(q=>n(q[0])+' '+n(q[1])).join('L')}Z" fill="${col}" fill-opacity="${o}"/>`;}
// ---- rama ----
const X0=-430,X1=1710,top=x=>1100-(x-642)*.062+Math.sin(x/170)*9,thick=x=>112-(x-X0)/(X1-X0)*40;
const bot=x=>top(x)+thick(x);
function branch(detail){const xs=[];for(let x=X0;x<=X1;x+=40)xs.push(x);
  const d='M'+xs.map(x=>n(x)+' '+n(top(x))).join('L')+'L'+xs.slice().reverse().map(x=>n(x)+' '+n(bot(x))).join('L')+'Z';
  let g=`<path d="${d}" fill="${BG}" stroke="${W}" stroke-width="${detail?8:14}" stroke-linejoin="round"/>`;
  if(detail){
    for(let i=0;i<620;i++){const x=rnd(X0,X1-90),k=Math.pow(rnd(),1.4),y=top(x)+6+k*(thick(x)-12),len=rnd(30,110),wave=rnd(-6,6);
      g+=ink([x,y],[x+len/2,y-len*.03+wave],[x+len,y-len*.062],rnd(2.5,6),n(rnd(.45,.95)*(1-k*.5)));}
    for(let i=0;i<900;i++){const x=rnd(X0,X1),y=top(x)+rnd(.45,.95)*thick(x);g+=`<circle cx="${n(x)}" cy="${n(y)}" r="${n(rnd(1.5,3))}" fill="${W}" fill-opacity="${n(rnd(.2,.55))}"/>`;}
    for(const kx of [-170,140,1180,1450]){const ky=top(kx)+thick(kx)*.45;for(let r=3;r>=1;r--)g+=`<ellipse cx="${kx}" cy="${n(ky)}" rx="${r*17}" ry="${r*8}" fill="${r===3?BG:'none'}" stroke="${W}" stroke-width="4.5" transform="rotate(-4 ${kx} ${n(ky)})"/>`;}
  }
  const leaf=(x,y,ang,len)=>{const c=Math.cos(ang),s=Math.sin(ang),P=(u,v)=>[x+c*u-s*v,y+s*u+c*v],w=len*.3,f=p=>n(p[0])+' '+n(p[1]);
    let q=ink([x,y],P(len*.15,0),P(len*.3,0),9);const a=P(len*.2,0),z=P(len*1.2,0);
    q+=`<path d="M${f(a)}C${f(P(len*.4,-w))} ${f(P(len*.85,-w*.9))} ${f(z)}C${f(P(len*.85,w*.9))} ${f(P(len*.4,w))} ${f(a)}Z" fill="${BG}" stroke="${W}" stroke-width="${detail?5:12}"/>`
     +ink(a,P(len*.7,w*.08),z,detail?6:10);
    if(detail)for(let i=0;i<8;i++){const u=len*(.28+i*.1),h=w*.62*Math.sin(Math.PI*(i+1)/10);for(const k of [-1,1])q+=ink(P(u,0),P(u+len*.07,k*h*.55),P(u+len*.13,k*h),4,k<0?.9:.55);}
    return q;};
  for(const [bx,side,ang,len] of [[-330,'t',-2.0,180],[-250,'t',-1.15,150],[-350,'b',2.1,165],[-240,'b',1.2,130],[1570,'t',-1.2,185],[1660,'t',-.45,140],[1550,'b',1.0,165],[1650,'b',.35,125]])
    g+=leaf(bx,side==='t'?top(bx)+4:bot(bx)-4,ang,len);
  return g;}
// ---- sello ----
const CX=642,CY=-180;
const ring=(r,w,o)=>`<circle cx="${CX}" cy="${CY}" r="${r}" fill="none" stroke="${W}" stroke-width="${w}" stroke-opacity="${o}"/>`;
function seal(){let g=ring(646,6,.7)+ring(628,2.5,.5)+ring(588,4,.55);
  for(let i=0;i<360;i++){const a=i/360*6.283,b=a+6.283/120;g+=`<path d="M${n(CX+Math.cos(a)*590)} ${n(CY+Math.sin(a)*590)}L${n(CX+Math.cos(b)*626)} ${n(CY+Math.sin(b)*626)}" stroke="${W}" stroke-width="2" stroke-opacity=".3"/>`;}
  for(let i=0;i<220;i++){const a=i/220*6.283,r0=i%2?455:505;g+=ink([CX+Math.cos(a)*r0,CY+Math.sin(a)*r0],[CX+Math.cos(a)*540,CY+Math.sin(a)*540],[CX+Math.cos(a)*578,CY+Math.sin(a)*578],5,.32);}
  return g;}
const text=`<g fill="${W}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif"><text x="642" y="1700" font-size="232" font-weight="bold" letter-spacing="-4">Noctodes Inc.</text><text x="642" y="1820" font-size="52" font-weight="bold" letter-spacing="14" fill-opacity=".65">INFRAESTRUCTURA · DATOS · TECNOLOGÍA</text><text x="642" y="1990" font-size="88">Vemos por ti.</text></g>`;
// ---- detallada ----
const src=fs.readFileSync(path.join(__dirname,'cuerpo_detalle.svg'),'utf8');
let art=src.replace(/^[\s\S]*?<rect y="-800"[^>]*\/>/,'').replace(/<\/svg>\s*$/,'')
  .replace(/<circle cx="643" cy="620"[^>]*\/>/g,'').replace(/<ellipse cx="\d+" cy="1085" rx="150"[^>]*\/>/g,'');
const owl=seal()+branch(true)+art;
// ---- variantes ----
const invert=s=>s.replace(/#[0-9a-f]{6}\b|#fff\b/g,m=>{if(m===BG)return'#ffffff';if(m===W)return'#0a0a0a';let x=m.slice(1);if(x.length===3)x=x.replace(/./g,'$&$&');
  return'#'+x.match(/../g).map(v=>(255-parseInt(v,16)).toString(16).padStart(2,'0')).join('');});
const eyes=[458,824].map(cx=>`<circle cx="${cx}" cy="-138" r="60" fill="#07080b"/><circle cx="${cx-26}" cy="-138" r="17" fill="#fff"/>`).join('');
const wrap=(body,bg,vb)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${vb.split(' ')[2]}" height="${vb.split(' ')[3]}"><rect x="-600" y="-900" width="2500" height="3100" fill="${bg}"/>${body}</svg>\n`;
const OWL='-470 -860 2224 2300',FULL='-470 -860 2224 2920';
for(const [name,body,vb] of [['buho',owl,OWL],['completo',owl+text,FULL]])
  for(const [suf,svg] of [['blanco',wrap(body,BG,vb)],['negro',wrap(invert(body),'#ffffff',vb)],['negro_pupila',wrap(invert(body)+eyes,'#ffffff',vb)]])
    fs.writeFileSync(path.join(OUT,`noctodes_${name}_${suf}.svg`),svg);
