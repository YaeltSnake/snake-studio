// mini cliente CDP: const {abre}=require('./cdp'); const p=await abre('http/file url');
const fs=require('fs'); const PORT=+process.env.CDP||9444; const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function abre(url,{w=1280,h=720}={}){
  const t=await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`,{method:'PUT'})).json();
  const ws=new WebSocket(t.webSocketDebuggerUrl); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0; const P={}, errs=[], logs=[]; ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.id&&P[d.id]){ P[d.id](d); delete P[d.id]; } if(d.method==='Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text); if(d.method==='Runtime.consoleAPICalled') logs.push(d.params.type+': '+d.params.args.map(a=>a.value??a.description).join(' ')); };
  const send=(method,params={})=>new Promise(r=>{ const i=++id; P[i]=r; ws.send(JSON.stringify({id:i,method,params})); });
  const ev=async x=>{ const r=await send('Runtime.evaluate',{expression:typeof x==='function'?`(${x})()`:x,returnByValue:true,awaitPromise:true}); if(r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text); return r.result?.result?.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
  if(url) await send('Page.navigate',{url});
  const shot=async(f,clip)=>{ const r=await send('Page.captureScreenshot',{format:f.endsWith('.jpg')?'jpeg':'png',...(f.endsWith('.jpg')?{quality:88}:{}),...(clip?{clip:{...clip,scale:clip.scale||1}}:{})}); fs.writeFileSync(f,Buffer.from(r.result.data,'base64')); };
  const cierra=async()=>{ await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(()=>{}); ws.close(); };
  const espera=async(x,ms=45000)=>{ const t0=Date.now(); while(Date.now()-t0<ms){ if(errs.length) break; if(await ev(x).catch(()=>false)) return true; await sleep(200); } console.log('NO CARGO',errs.slice(0,2)); await cierra(); process.exit(1); };
  const key=async(code,tipo='keyDown')=>{ const k=code.replace(/^Key|^Digit/,''); await send('Input.dispatchKeyEvent',{type:tipo,code,key:k.length===1?k.toLowerCase():k,windowsVirtualKeyCode:k.length===1?k.charCodeAt(0):code==='Space'?32:code==='ShiftLeft'?16:0}); };
  return {send,ev,shot,espera,key,cierra,errs,logs,sleep};
}
module.exports={abre,sleep};
