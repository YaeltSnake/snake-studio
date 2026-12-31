// Saca el soldado de su visor (malla, texturas, esqueleto y marcha) a guardia_datos.js para el pasillo.
// Uso: node exportar_guardia.js <ruta de modelo3d/visor.html> <salida guardia_datos.js>   (necesita internet: el visor carga Three.js)
const {spawn}=require('child_process'), fs=require('fs'), path=require('path'), os=require('os'), {pathToFileURL}=require('url');
const [,,VISOR,SALIDA]=process.argv, PORT=9334, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';

function enPagina(){
  const T=window.__soldado, arma=window.__arma, rostro=window.__rostro;
  document.getElementById('e_dormido').click(); rostro.estado('dormido',true); rostro.firme=1; for(let i=0;i<60;i++){ rostro.animar(.1); T.lentes.animar(.1); }
  rostro.estado('dormido',true); rostro.firme=1; for(let i=0;i<60;i++) rostro.animar(.1);
  const sk=(()=>{ let s=null; T.grupo.traverse(m=>{ if(m.isSkinnedMesh&&!s&&m.visible) s=m.skeleton; }); return s; })();
  const huesos=sk.bones.map(b=>b.name), NH=huesos.length, iH=n=>huesos.indexOf(n);
  window.__andar.quieto(); T.grupo.updateMatrixWorld(true);
  const bajo=(o,r)=>{ for(;o;o=o.parent) if(o===r) return true; return false; };
  const visible=o=>{ for(;o;o=o.parent) if(!o.visible) return false; return true; };
  const rigidos=[{n:'arma',o:T.socket,i:NH},{n:'lentes',o:T.lentes.grupo,i:NH+1}].map(r=>({...r,reposo:r.o.matrixWorld.clone().invert()}));
  const mallas=[]; T.grupo.traverse(m=>{ if(m.isMesh&&visible(m)&&!(m.material&&m.material.wireframe)) mallas.push(m); });
  const b64=a=>{ const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
  const texturas=[], tIdx=new Map();
  const tex=t=>{ if(!t||!t.image) return -1; if(tIdx.has(t)) return tIdx.get(t); const im=t.image, c=document.createElement('canvas'); c.width=Math.min(1024,im.width); c.height=Math.min(1024,im.height); const g=c.getContext('2d'); g.drawImage(im,0,0,c.width,c.height); const d=g.getImageData(0,0,c.width,c.height).data; let alfa=false; for(let i=3;i<d.length;i+=4) if(d[i]<250){ alfa=true; break; } texturas.push({url:c.toDataURL(alfa?'image/png':'image/jpeg',.9),volteo:t.flipY,repite:t.wrapS===1000||t.wrapT===1000,esc:[t.repeat.x,t.repeat.y],des:[t.offset.x,t.offset.y]}); tIdx.set(t,texturas.length-1); return texturas.length-1; };
  const grupos=new Map();
  for(const m of mallas){ const g=m.geometry, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, C=g.attributes.color, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight;
    const rig=rigidos.find(r=>bajo(m,r.o)), lista=[].concat(m.material), rangos=Array.isArray(m.material)&&g.groups.length?g.groups:[{start:0,count:g.index?g.index.count:P.count,materialIndex:0}];
    const v=m.position.clone(), n=m.position.clone(), nm=m.normalMatrix.clone().getNormalMatrix(m.matrixWorld);
    for(const r of rangos){ const mt=lista[r.materialIndex]; if(!mt||mt.visible===false) continue;
      const clave=mt.uuid; let G=grupos.get(clave); if(!G){ G={mat:{nombre:m.name,tex:tex(mt.map),color:mt.color.toArray(),vc:!!mt.vertexColors,luz:!!mt.isMeshBasicMaterial,brillo:mt.shininess||0,spec:mt.specular?mt.specular.toArray():[0,0,0],alfa:mt.transparent?mt.opacity:1},mapa:new Map(),pos:[],nor:[],uv:[],col:[],bi:[],bw:[],idx:[]}; grupos.set(clave,G); }
      for(let k=r.start;k<r.start+r.count;k++){ const i=g.index?g.index.getX(k):k;
        v.fromBufferAttribute(P,i); n.fromBufferAttribute(N,i); if(!m.isSkinnedMesh){ v.applyMatrix4(m.matrixWorld); n.applyNormalMatrix(nm); } else { v.applyMatrix4(m.bindMatrix); }
        n.normalize(); const uv=U?[U.getX(i),U.getY(i)]:[0,0], col=mt.vertexColors&&C?[C.getX(i),C.getY(i),C.getZ(i)]:[1,1,1];
        let bi=[0,0,0,0], bw=[1,0,0,0]; if(rig) bi=[rig.i,0,0,0]; else if(m.isSkinnedMesh){ bi=[SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i)]; bw=[SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i)]; }
        const pos=[v.x,v.y,v.z].map(q=>Math.round(q*10000)), nor=[n.x,n.y,n.z].map(q=>Math.round(q*127)), c8=col.map(q=>Math.round(Math.sqrt(Math.max(0,Math.min(1,q)))*255)), w8=bw.map(q=>Math.round(q*255)), u4=uv.map(q=>Math.round(q*4096)/4096);
        const id=[pos,nor,u4,c8,bi,w8].join(); let j=G.mapa.get(id);
        if(j===undefined){ j=G.pos.length/3; G.mapa.set(id,j); G.pos.push(...pos); G.nor.push(...nor,0); G.uv.push(...u4); G.col.push(...c8,255); G.bi.push(...bi); G.bw.push(...w8); }
        G.idx.push(j); } } }
  // cuadros de animacion: 32 de la marcha y 8 parado respirando
  const cuadros=[], M=T.grupo.matrixWorld.clone(), I=M.clone().identity(); let prueba=0;
  const toma=()=>{ T.grupo.updateMatrixWorld(true); sk.update(); const a=[]; const pon=e=>{ for(const k of [0,4,8,12, 1,5,9,13, 2,6,10,14]) a.push(e[k]); };
    for(let b=0;b<NH;b++) pon(sk.boneMatrices.slice(b*16,b*16+16));
    for(const r of rigidos) pon(r.o.matrixWorld.clone().multiply(r.reposo).elements); cuadros.push(a); };
  for(let i=0;i<32;i++){ window.__estado('patrulla',i/32,0,false); toma();
    if(i===7){ // comprobacion: mi formula contra la de Three en 300 vertices
      for(const m of mallas){ if(!m.isSkinnedMesh) continue; const P=m.geometry.attributes.position,SI=m.geometry.attributes.skinIndex,SW=m.geometry.attributes.skinWeight; for(let i2=0;i2<P.count;i2+=Math.max(1,Math.floor(P.count/60))){ const a=m.position.clone().fromBufferAttribute(P,i2); m.applyBoneTransform(i2,a); a.applyMatrix4(m.matrixWorld);
          const p=m.position.clone().fromBufferAttribute(P,i2).applyMatrix4(m.bindMatrix), s=[0,0,0]; for(let j=0;j<4;j++){ const w=[SW.getX(i2),SW.getY(i2),SW.getZ(i2),SW.getW(i2)][j]; if(!w) continue; const b=[SI.getX(i2),SI.getY(i2),SI.getZ(i2),SI.getW(i2)][j], e=cuadros[cuadros.length-1].slice(b*12,b*12+12); for(let r=0;r<3;r++) s[r]+=w*(e[r*4]*p.x+e[r*4+1]*p.y+e[r*4+2]*p.z+e[r*4+3]); }
          prueba=Math.max(prueba,Math.hypot(a.x-s[0],a.y-s[1],a.z-s[2])); } } } }
  for(let i=0;i<8;i++){ window.__estado('patrulla',0,i*4.2/8,true); toma(); }
  const salida=[...grupos.values()].map(G=>({mat:G.mat,n:G.pos.length/3,pos:b64(new Int16Array(G.pos)),nor:b64(new Int8Array(G.nor)),uv:b64(new Float32Array(G.uv)),col:b64(new Uint8Array(G.col)),bi:b64(new Uint8Array(G.bi)),bw:b64(new Uint8Array(G.bw)),idx:b64(new Uint32Array(G.idx)),ni:G.idx.length}));
  return { info:{huesos:[...huesos,'arma','lentes'],error_mm:+(prueba*1000).toFixed(3),triangulos:salida.reduce((a,g)=>a+g.ni/3,0),vertices:salida.reduce((a,g)=>a+g.n,0),grupos:salida.length,texturas:texturas.length},
    datos:{huesos:[...huesos,'arma','lentes'],paso:820*(1.85/1500)/1.22,ciclo:1.22,marcha:32,quieto:8,grupos:salida,texturas,cuadros:b64(new Float32Array(cuadros.flat()))} };
}

(async()=>{
  const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'guardia-'));
  const ch=spawn(CHROME,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+perfil,'--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--window-size=900,900','about:blank'],{stdio:'ignore'});
  let tabs; for(let i=0;i<60;i++){ try{ tabs=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if(tabs.find(t=>t.type==='page')) break; }catch(e){} await sleep(250); }
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const P={}, errs=[]; ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&P[d.id]){ P[d.id](d); delete P[d.id]; } if(d.method==='Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); };
  const send=(method,params={})=>new Promise(r=>{ const i=++id; P[i]=r; ws.send(JSON.stringify({id:i,method,params})); });
  const ev=async x=>{ const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true}); if(r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
  try{
    await send('Runtime.enable'); await send('Page.navigate',{url:pathToFileURL(path.resolve(VISOR)).href});
    let ok=false; for(let i=0;i<180;i++){ if(await ev('!!window.__pintado').catch(()=>false)){ ok=true; break; } await sleep(1000); }
    if(!ok) throw new Error('el visor no termino de pintar '+errs.slice(0,3));
    const r=await ev(`(${enPagina})()`);
    console.log(JSON.stringify(r.info));
    fs.writeFileSync(SALIDA,'// Generado por exportar_guardia.js desde soldado2-inicio/referencia/modelo3d (soldado con exoesqueleto). [PROPUESTA] No editar a mano.\nwindow.GUARDIA='+JSON.stringify(r.datos)+';\n');
    console.log('escrito',SALIDA,(fs.statSync(SALIDA).size/1e6).toFixed(1),'MB');
  }catch(e){ console.log('ERROR',e.message,errs.slice(0,3)); }
  ws.close(); ch.kill(); process.exit(0);
})();
