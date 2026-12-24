// Junta plantilla.html, guion.js, so.js, los cuadros de cuarto/ (cuarto.mjs) y el logo oficial en un solo archivo sin dependencias.
// Uso: node armar.js   -> ../apertura.html   (los logos se reducen a la mitad con Chrome la primera vez)
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),{pathToFileURL}=require('url');
const RAIZ=path.join(__dirname,'..','..','..','..'),A=path.join(RAIZ,'02_direccion_de_arte','entregas','ART-004_logo');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
function reducido(src,nom){const out=path.join(__dirname,nom);if(!fs.existsSync(out)){const d=fs.mkdtempSync(path.join(os.tmpdir(),'ent002_')),h=path.join(d,'a.html');
  fs.writeFileSync(h,`<body style="margin:0;overflow:hidden;background:#07080b"><img style="display:block;width:1112px;height:1460px" src="${pathToFileURL(src)}">`);
  execFileSync(CHROME,['--headless=new','--disable-gpu','--hide-scrollbars','--user-data-dir='+path.join(d,'p'),'--window-size=1112,1460','--screenshot='+out,pathToFileURL(h).href],{stdio:'ignore'});}
  return fs.readFileSync(out).toString('base64');}
const C=path.join(__dirname,'cuarto'),b64=f=>fs.readFileSync(path.join(C,f)).toString('base64');
const v={LOGO:reducido(path.join(A,'final','noctodes_completo_blanco.png'),'logo_normal.png'),GUINO:reducido(path.join(A,'guino','noctodes_completo_blanco_guino.png'),'logo_guino.png'),
  APAGADA:b64('apagada.webp'),PANTALLA:fs.readFileSync(path.join(C,'pantalla.json'),'utf8'),FONDO:b64('fondo.webp'),YO:JSON.stringify(fs.readdirSync(C).filter(f=>/^yo\d+\.webp$/.test(f)).sort().map(b64)),CUARTO:JSON.stringify(fs.readdirSync(C).filter(f=>/^c\d+\.webp$/.test(f)).sort().map(b64)),
  GUION:fs.readFileSync(path.join(__dirname,'guion.js'),'utf8').replace('@@SO@@',()=>fs.readFileSync(path.join(__dirname,'so.js'),'utf8'))};
fs.writeFileSync(path.join(__dirname,'..','apertura.html'),fs.readFileSync(path.join(__dirname,'plantilla.html'),'utf8').replace(/@@(\w+)@@/g,(_,k)=>v[k]));
console.log('apertura.html',(fs.statSync(path.join(__dirname,'..','apertura.html')).size/1e6).toFixed(1),'MB');
