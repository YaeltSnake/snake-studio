// Mete Owl v2 en el cuarto 5 (motor de las tres formas). Uso: node montar.js <cuarto5-buho-tres-formas.html> [salida.html]
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const [,,entrada,salida=path.join(__dirname,'owl_v2.html')]=process.argv;
let t=fs.readFileSync(entrada,'utf8');
const cambia=(a,b)=>{const n=t.split(a).length-1;if(n!==1)throw new Error(n+' veces: '+a.slice(0,60));t=t.replace(a,()=>b);};
const pega=n=>zlib.gzipSync(fs.readFileSync(path.join(__dirname,n+'.bin')),{level:9}).toString('base64');
t=t.replace(/const CUERPO=\{fino:"[^"]+",\s*medio:"[^"]+"\}/,()=>'const CUERPO={fino:"'+pega('fino')+'",medio:"'+pega('medio')+'"}');
t=t.replace(/const ATLAS=\[[^\]]*\];/,'const ATLAS=[];');               // el atlas se vuelve a fotografiar del modelo nuevo al abrir
cambia('ATLAS.length?cargarAtlas():0]); sincronizar();','ATLAS.length?cargarAtlas():0]); if(!ATLAS.length) hornearAtlas(); sincronizar();');
cambia('const ESCALA=.84,','const ESCALA=.90,');                          // 1.75 m
cambia('TAM=[1.057,1.85]','TAM=[1.131,1.98]');                            // la tarjeta del sprite crece con el
cambia('smoothstep(1.68,1.60,position.y);','smoothstep(1.68,1.60,position.y)*float(m==0);');   // la mascara no engorda
// estatica de las interrupciones: solo en el negro de detras de la mascara, mientras se tiene G
cambia('const PIEL_GL=LUZ_GL+SONDAS_GL+`vec3 piel(','const PIEL_GL=LUZ_GL+SONDAS_GL+`uniform float uEst; vec3 estatica(vec3 P){ return vec3(.0006)+uEst*.22*vec3(step(.66,azar(floor(P.xy*230.+P.z*97.)+floor(uT*16.)*7.3))); } vec3 piel(');
cambia('if(mat==8) return vec3(.0006);','if(mat==8) return estatica(P);');
cambia('mat==8?vec3(.0006):','mat==8?estatica(vPos):');
cambia('uPrende:{value:new THREE.Vector2(1,1)},','uPrende:{value:new THREE.Vector2(1,1)}, uEst:{value:0},');
cambia("addEventListener('keyup',e=>teclas[e.code]=false);","addEventListener('keydown',e=>{ if(e.code==='KeyG') U.uEst.value=1; }); addEventListener('keyup',e=>{ teclas[e.code]=false; if(e.code==='KeyG') U.uEst.value=0; });");
cambia('<title>Cuarto 5: el búho en tres formas</title>','<title>Owl v2 [PROPUESTA] en tres formas</title>');
cambia('<h1>Cuarto 5: el búho en tres formas</h1>','<h1>Owl v2 [PROPUESTA] · G: estática</h1>');
cambia('window.CUARTO5={ ','window.CUARTO5={ U, ponerModo, ponerPose, sincronizar, ');
fs.writeFileSync(salida,t);console.log('listo',salida,(t.length/1e6).toFixed(1),'MB');
