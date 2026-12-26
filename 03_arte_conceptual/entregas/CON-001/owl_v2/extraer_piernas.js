// Saca del cuarto 5 los voxeles de pantalon y botas (materiales 1, 2 y 3), que Owl v2 conserva.
// Uso: node extraer_piernas.js <cuarto5-buho-tres-formas.html>
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const t=fs.readFileSync(process.argv[2],'utf8'),m=t.match(/const CUERPO=\{fino:"([^"]+)",\s*medio:"([^"]+)"/);
['fino','medio'].forEach((n,k)=>{const d=zlib.gunzipSync(Buffer.from(m[k+1],'base64'));let o=24,total=0;for(let g=0;g<3;g++)total+=d.readUInt32LE(g*8+4);
  const out=[];for(let i=0;i<total;i++,o+=18)if([1,2,3].includes(d[o+13]))out.push(d.subarray(o,o+18));
  fs.writeFileSync(path.join(__dirname,'piernas_'+n+'.bin'),Buffer.concat(out));console.log(n,out.length,'voxeles');});
