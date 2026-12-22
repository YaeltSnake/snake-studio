const fs=require('fs'),zlib=require('zlib');
const D=process.argv[2];
function alpha(file){
  const b=fs.readFileSync(file);let o=8,idat=[],w,h,type;
  while(o<b.length){const n=b.readUInt32BE(o),t=b.toString('ascii',o+4,o+8),d=b.subarray(o+8,o+8+n);
    if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);type=d[9];if(d[8]!==8||(type!==6&&type!==2))throw Error('formato');}
    if(t==='IDAT')idat.push(d);o+=12+n;}
  const raw=zlib.inflateSync(Buffer.concat(idat)),bp=type===6?4:3,s=w*bp,px=Buffer.alloc(s*h);
  for(let y=0;y<h;y++){const f=raw[y*(s+1)];for(let x=0;x<s;x++){
    const v=raw[y*(s+1)+1+x],a=x>=bp?px[y*s+x-bp]:0,u=y?px[(y-1)*s+x]:0,c=x>=bp&&y?px[(y-1)*s+x-bp]:0;
    let p=0;if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=(a+u)>>1;else if(f===4){const q=a+u-c,pa=Math.abs(q-a),pb=Math.abs(q-u),pc=Math.abs(q-c);p=pa<=pb&&pa<=pc?a:pb<=pc?u:c;}
    px[y*s+x]=(v+p)&255;}}
  const g=new Float32Array(w*h);for(let i=0;i<w*h;i++)g[i]=Math.max(0,px[i*bp]-8);return{w,h,g};
}
function blur({w,h,g},r){let c=g;for(const [dx,dy] of [[1,0],[0,1],[1,0],[0,1]]){const o=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let s=0;for(let k=-r;k<=r;k++){const X=Math.min(w-1,Math.max(0,x+k*dx)),Y=Math.min(h-1,Math.max(0,y+k*dy));s+=c[Y*w+X];}o[y*w+x]=s/(2*r+1);}c=o;}return{w,h,g:c};}
function simplify(p,e){if(p.length<3)return p;const a=p[0],z=p[p.length-1];let m=0,i=0;const dx=z[0]-a[0],dy=z[1]-a[1],L=Math.hypot(dx,dy);
  for(let k=1;k<p.length-1;k++){const d=L?Math.abs(dy*(p[k][0]-a[0])-dx*(p[k][1]-a[1]))/L:Math.hypot(p[k][0]-a[0],p[k][1]-a[1]);if(d>m){m=d;i=k;}}
  return m>e?simplify(p.slice(0,i+1),e).slice(0,-1).concat(simplify(p.slice(i),e)):[a,z];}
function trace({w,h,g},t,eps,minArea){
  const v=(x,y)=>x<0||y<0||x>=w||y>=h?0:g[y*w+x];
  const pts=new Map(),next=new Map();
  const pt=(x,y,hor)=>{const k=x+','+y+','+hor;if(!pts.has(k)){const a=v(x,y),b=hor?v(x+1,y):v(x,y+1),f=(t-a)/(b-a);pts.set(k,hor?[x+f,y]:[x,y+f]);}return k;};
  for(let y=-1;y<h;y++)for(let x=-1;x<w;x++){
    const c=(v(x,y)>t?1:0)|(v(x+1,y)>t?2:0)|(v(x+1,y+1)>t?4:0)|(v(x,y+1)>t?8:0);if(!c||c===15)continue;
    const T=()=>pt(x,y,1),R=()=>pt(x+1,y,0),B=()=>pt(x,y+1,1),Lf=()=>pt(x,y,0);
    const seg={1:[[Lf,T]],2:[[T,R]],3:[[Lf,R]],4:[[R,B]],5:[[Lf,T],[R,B]],6:[[T,B]],7:[[Lf,B]],8:[[B,Lf]],9:[[B,T]],10:[[T,R],[B,Lf]],11:[[B,R]],12:[[R,Lf]],13:[[R,T]],14:[[T,Lf]]}[c];
    for(const [a,b] of seg)next.set(a(),b());}
  let d='';
  while(next.size){let k=next.keys().next().value;const loop=[];while(next.has(k)){loop.push(pts.get(k));const n=next.get(k);next.delete(k);k=n;}
    let A=0;for(let i=0;i<loop.length;i++){const p=loop[i],q=loop[(i+1)%loop.length];A+=p[0]*q[1]-q[0]*p[1];}
    if(Math.abs(A/2)<minArea)continue;const m=loop.length>>1;
    const s=simplify(loop.slice(0,m+1),eps).slice(0,-1).concat(simplify(loop.slice(m).concat([loop[0]]),eps).slice(0,-1));
    d+='M'+s.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';}
  return d;
}

const full=alpha(D+'/noctodes_buho_blanco.png');
// reduce a la mitad para quitar trama antes de calcar
const w=full.w>>1,h=full.h>>1,g=new Float32Array(w*h);
for(let y=0;y<h;y++)for(let x=0;x<w;x++)g[y*w+x]=(full.g[2*y*full.w+2*x]+full.g[2*y*full.w+2*x+1]+full.g[(2*y+1)*full.w+2*x]+full.g[(2*y+1)*full.w+2*x+1])/4;
const img=blur({w,h,g},2);
const body=[[38,.3],[78,.55],[128,1]].map(([t,o])=>`<path fill-opacity="${o}" d="${trace(img,t,1,14)}"/>`).join('\n');
const eyes=(()=>{const k=1;return[458,824].map(cx=>[(cx+470),(-138+860)]).map(([X,Y])=>`<circle cx="${X/2}" cy="${Y/2}" r="30" fill="#07080b"/><circle cx="${X/2-13}" cy="${Y/2}" r="9" fill="#fff"/>`).join('')})();
for(const [suf,fg,bg,extra] of [['blanco','#e6e6e3','#07080b',''],['negro','#0a0a0a','#fff',''],['negro_pupila','#0a0a0a','#fff',eyes]])
  fs.writeFileSync(`${D}/noctodes_simple_${suf}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*2}" height="${h*2}"><rect width="${w}" height="${h}" fill="${bg}"/><g fill="${fg}" fill-rule="evenodd">\n${body}\n</g>${extra}</svg>\n`);
