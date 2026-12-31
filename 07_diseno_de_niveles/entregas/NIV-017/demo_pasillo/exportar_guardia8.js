// NIV-017 paso 8 [PROPUESTA]. Saca el soldado de su visor a guardia8_datos.js: malla, texturas, ESQUELETO con sus
// articulaciones, las cuatro caras (dormido, medio, abierto, enojado) y sus posturas. El movimiento se arma despues en guardia8_cuerpo.js.
// Uso: node exportar_guardia8.js <ruta de soldado_vN/visor.html> <salida guardia8_datos.js>   (necesita internet: el visor carga Three.js)
// Sirve para cualquier version del soldado mientras los huesos se llamen igual.
const {spawn}=require('child_process'), fs=require('fs'), path=require('path'), os=require('os'), {pathToFileURL}=require('url');
const [,,VISOR,SALIDA]=process.argv, PORT=9335, sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CHROME='C:/Program Files/Google/Chrome/Application/chrome.exe';

function enPagina(){
  const T=window.__soldado, rostro=window.__rostro, H=T.manos;
  rostro.firme=1; rostro.estado('neutro',true);                                     // cabeza derecha: la mueve el esqueleto, no la cara
  T.lentes.estado('blanco',true); T.lentes.animar(1);
  const sk=(()=>{ let s=null; T.grupo.traverse(m=>{ if(m.isSkinnedMesh&&!s) s=m.skeleton; }); return s; })();
  const B=sk.bones, NH=B.length, nombres=B.map(b=>b.name), padres=B.map(b=>B.indexOf(b.parent));
  window.__estado('quieto'); window.__andar.quieto(); T.grupo.updateMatrixWorld(true);
  const reposo=sk.boneInverses.map(m=>{ const e=m.clone().invert().elements; return [e[12],e[13],e[14]]; });
  const bajo=(o,r)=>{ for(;o;o=o.parent) if(o===r) return true; return false; };
  const visible=o=>{ for(;o;o=o.parent) if(!o.visible) return false; return true; };
  const iCab=nombres.indexOf('cabeza'), rig=[{o:T.socket,i:NH},{o:T.lentes.grupo,i:iCab}];
  const mallas=[]; T.grupo.traverse(m=>{ if(m.isMesh&&visible(m)&&!(m.material&&m.material.wireframe)) mallas.push(m); });
  const b64=a=>{ const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength); let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
  const texturas=[], tIdx=new Map();
  const tex=t=>{ if(!t||!t.image) return -1; if(tIdx.has(t)) return tIdx.get(t); const im=t.image, c=document.createElement('canvas'); c.width=Math.min(1024,im.width); c.height=Math.min(1024,im.height); const g=c.getContext('2d'); g.drawImage(im,0,0,c.width,c.height); const d=g.getImageData(0,0,c.width,c.height).data; let alfa=false; for(let i=3;i<d.length;i+=4) if(d[i]<250){ alfa=true; break; } texturas.push({url:c.toDataURL(alfa?'image/png':'image/jpeg',.9),volteo:t.flipY,repite:t.wrapS===1000||t.wrapT===1000,esc:[t.repeat.x,t.repeat.y],des:[t.offset.x,t.offset.y]}); tIdx.set(t,texturas.length-1); return texturas.length-1; };
  const grupos=new Map();
  for(const m of mallas){ const g=m.geometry, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, C=g.attributes.color, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight;
    const r0=rig.find(r=>bajo(m,r.o)), lista=[].concat(m.material), rangos=Array.isArray(m.material)&&g.groups.length?g.groups:[{start:0,count:g.index?g.index.count:P.count,materialIndex:0}];
    const v=m.position.clone(), n=m.position.clone(), nm=m.normalMatrix.clone().getNormalMatrix(m.matrixWorld);
    for(const r of rangos){ const mt=lista[r.materialIndex]; if(!mt||mt.visible===false) continue;
      let G=grupos.get(mt.uuid); if(!G){ G={mat:{nombre:m.name,piel:mt===T.materiales.piel,arma:!!r0&&r0.i===NH,tex:tex(mt.map),color:mt.color.toArray(),luz:!!mt.isMeshBasicMaterial,brillo:mt.shininess||0,spec:mt.specular?mt.specular.toArray():[0,0,0],alfa:mt.transparent?mt.opacity:1},mapa:new Map(),pos:[],nor:[],uv:[],col:[],bi:[],bw:[],idx:[]}; grupos.set(mt.uuid,G); }
      for(let k=r.start;k<r.start+r.count;k++){ const i=g.index?g.index.getX(k):k;
        v.fromBufferAttribute(P,i); n.fromBufferAttribute(N,i); if(!m.isSkinnedMesh){ v.applyMatrix4(m.matrixWorld); n.applyNormalMatrix(nm); } else v.applyMatrix4(m.bindMatrix);
        n.normalize(); const uv=U?[U.getX(i),U.getY(i)]:[0,0], col=mt.vertexColors&&C?[C.getX(i),C.getY(i),C.getZ(i)]:[1,1,1];
        let bi=[0,0,0,0], bw=[1,0,0,0]; if(r0) bi=[r0.i,0,0,0]; else if(m.isSkinnedMesh){ bi=[SI.getX(i),SI.getY(i),SI.getZ(i),SI.getW(i)]; bw=[SW.getX(i),SW.getY(i),SW.getZ(i),SW.getW(i)]; }
        const pos=[v.x,v.y,v.z].map(q=>Math.round(q*10000)), nor=[n.x,n.y,n.z].map(q=>Math.round(q*127)), c8=col.map(q=>Math.round(Math.sqrt(Math.max(0,Math.min(1,q)))*255)), w8=bw.map(q=>Math.round(q*255)), u4=uv.map(q=>Math.round(q*4096)/4096);
        const id=[pos,nor,u4,c8,bi,w8].join(); let j=G.mapa.get(id);
        if(j===undefined){ j=G.pos.length/3; G.mapa.set(id,j); G.pos.push(...pos); G.nor.push(...nor,0); G.uv.push(...u4); G.col.push(...c8,255); G.bi.push(...bi); G.bw.push(...w8); }
        G.idx.push(j); } } }
  const caras={}; for(const k in rostro.caras) caras[k]=tex(rostro.caras[k]);
  // ── posturas del visor: giros locales de cada hueso y lo que se corren pelvis, cuello y hombros ──
  const MUEVE=['pelvis','cuello','brazoR','brazoL'].map(n=>nombres.indexOf(n)), cuerpo=nombres.map((n,i)=>i).filter(i=>!nombres[i].startsWith('dedo'));
  const local0=B.map((b,i)=>{ const p=padres[i]; return p<0?reposo[i]:reposo[i].map((v,e)=>v-reposo[p][e]); });
  const toma=()=>{ const f=[]; for(const i of cuerpo) f.push(...B[i].quaternion.toArray()); for(const i of MUEVE) f.push(...B[i].position.toArray().map((v,e)=>v-local0[i][e])); f.push(...T.socket.position.toArray(),...T.socket.quaternion.toArray()); return f; };
  const enganche=[...T.socket.position.toArray(),...T.socket.quaternion.toArray()];
  const posturas={}, serie=(n,estado,k,vuelta,parado)=>{ const F=[]; for(let i=0;i<k;i++){ window.__estado(estado,vuelta==='paso'?i/k:0,vuelta==='paso'?0:i*vuelta/k,parado); F.push(...toma()); } posturas[n]={k,d:b64(new Float32Array(F)),ciclo:undefined}; };
  const ciclos={}; serie('militar','patrulla',32,'paso',false); serie('firme','firme',32,'paso',false); serie('vigilante','vigilante',32,'paso',false); serie('baja_anda','abrazoBaja',24,'paso',false); serie('apunta_anda','abrazo',24,'paso',false);
  serie('militar_quieto','patrulla',8,4.2,true); serie('baja','abrazoBaja',1,'paso',true); serie('apunta','abrazo',1,'paso',true); serie('nervioso','nervioso',1,'paso',true);
  window.__andar.quieto(); posturas.quieto={k:1,d:b64(new Float32Array(toma()))};
  // comprobacion: mi cadena de huesos contra la de Three en un cuadro de la marcha
  window.__estado('patrulla',.3,0,false); T.grupo.updateMatrixWorld(true); let err=0; { const q0=B[0].quaternion.clone(), G=[]; B.forEach((b,i)=>{ const p=padres[i], l=b.position.clone(); if(p<0) G[i]={p:l,q:b.quaternion.clone()}; else G[i]={p:l.applyQuaternion(G[p].q).add(G[p].p),q:G[p].q.clone().multiply(b.quaternion)}; const w=b.getWorldPosition(q0.constructor?b.position.clone():0); err=Math.max(err,w.distanceTo(G[i].p)); }); }
  const poses={}; for(const k in H.poses){ poses[k]={}; for(const n in H.poses[k]) poses[k][n]=H.poses[k][n].map(v=>+v.toFixed(5)); }
  const salida=[...grupos.values()].map(G=>({mat:G.mat,n:G.pos.length/3,pos:b64(new Int16Array(G.pos)),nor:b64(new Int8Array(G.nor)),uv:b64(new Float32Array(G.uv)),col:b64(new Uint8Array(G.col)),bi:b64(new Uint8Array(G.bi)),bw:b64(new Uint8Array(G.bw)),idx:b64(new Uint32Array(G.idx)),ni:G.idx.length}));
  return { info:{huesos:NH,error_mm:+(err*1000).toFixed(3),triangulos:salida.reduce((a,g)=>a+g.ni/3,0),vertices:salida.reduce((a,g)=>a+g.n,0),grupos:salida.map(g=>g.mat.nombre+(g.mat.piel?'*':'')+':'+g.ni/3).join(' '),texturas:texturas.length,caras,cuerpo:cuerpo.length},
    datos:{nombres,padres,reposo:reposo.map(p=>p.map(v=>+v.toFixed(5))),cuerpo,mueve:MUEVE,enganche,paso:820*(1.85/1500)/1.22,ciclos:{militar:1.06,firme:1.12,vigilante:1.1,baja_anda:1.36},posturas,dedos:poses,caras,grupos:salida,texturas} };
}

(async()=>{
  const perfil=fs.mkdtempSync(path.join(os.tmpdir(),'guardia-'));
  const ch=spawn(CHROME,['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+perfil,'--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--window-size=900,900','about:blank'],{stdio:'ignore'});
  let tabs; for(let i=0;i<60;i++){ try{ tabs=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if(tabs.find(t=>t.type==='page')) break; }catch(e){} await sleep(250); }
  const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r);
  let id=0; const P={}, errs=[]; ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&P[d.id]){ P[d.id](d); delete P[d.id]; } if(d.method==='Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description); };
  const send=(method,params={})=>new Promise(r=>{ const i=++id; P[i]=r; ws.send(JSON.stringify({id:i,method,params})); });
  const ev=async x=>{ const r=await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true}); if(r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result?.result?.value; };
  let bien=false; try{
    await send('Runtime.enable'); await send('Page.navigate',{url:pathToFileURL(path.resolve(VISOR)).href});
    let ok=false; for(let i=0;i<180;i++){ if(await ev('!!window.__pintado').catch(()=>false)){ ok=true; break; } await sleep(1000); }
    if(!ok) throw new Error('el visor no termino de pintar '+errs.slice(0,3));
    const r=await ev(`(${enPagina})()`); console.log(JSON.stringify(r.info));
    fs.writeFileSync(SALIDA,'// Generado por exportar_guardia8.js (soldado con exoesqueleto y esqueleto completo). [PROPUESTA] No editar a mano.\nwindow.GUARDIA8='+JSON.stringify(r.datos)+';\n');
    console.log('escrito',SALIDA,(fs.statSync(SALIDA).size/1e6).toFixed(1),'MB'); bien=true;
  }catch(e){ console.log('ERROR',e.message,errs.slice(0,3)); }
  ws.close(); ch.kill(); process.exit(bien?0:1);
})();
