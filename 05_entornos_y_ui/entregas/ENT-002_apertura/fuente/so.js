// ---------- sistema del jugador: Arch con un contenedor de Kali (distrobox) y ventanas en mosaico ----------
const MONO='"Cascadia Mono",Consolas,"DejaVu Sans Mono",monospace',S={fon:'#0a0d13',ven:'#0c1017',bor:'#232b38',foco:'#4aa3ff',txt:'#c5ced9',ten:'#6f7c8d',azul:'#4aa3ff',cian:'#37c6d8',rojo:'#ff5c68',verde:'#6fd39a',ambar:'#e8b04a'};
// Lo que se teclea: a..b = segundos de tecleo; sale = [segundo, texto, color]
const ORDENES=[
 {a:6.0,b:7.1,p:'kali',txt:'ping -c 2 10.0.0.20',sale:[[7.3,'PING 10.0.0.20 (10.0.0.20) 56(84) bytes of data.'],[7.7,'From 10.0.0.5 icmp_seq=1 Destination Host Unreachable',S.rojo],[8.1,'From 10.0.0.5 icmp_seq=2 Destination Host Unreachable',S.rojo],[8.3,''],[8.3,'--- 10.0.0.20 ping statistics ---'],[8.3,'2 packets transmitted, 0 received, +2 errors, 100% packet loss, time 1021ms']]},
 {a:9.1,b:10.2,p:'kali',txt:'nmap -sV 10.0.0.99',sale:[[10.4,'Starting Nmap 7.95 ( https://nmap.org )'],[11.5,'Nmap scan report for umbral (10.0.0.99)'],[11.5,'Host is up (0.0038s latency).'],[11.5,'Not shown: 998 closed tcp ports (reset)'],[11.6,'PORT     STATE SERVICE VERSION',S.ten],[11.6,'22/tcp   open  ssh     OpenSSH 9.2p1 Debian 2+deb12u3 (protocol 2.0)',S.verde],[11.6,'8080/tcp open  http    nginx 1.22.1',S.verde],[11.7,'Nmap done: 1 IP address (1 host up) scanned in 6.42 seconds']]},
 {a:12.5,b:14.0,p:'kali',txt:"curl -sSO -w '%{http_code}\\n' http://10.0.0.99:8080/llave",sale:[[14.3,'200',S.verde]]},
 {a:14.8,b:16.1,p:'kali',txt:'chmod 600 llave && ssh -i llave root@10.0.0.99',sale:[[16.7,'Linux umbral 6.1.0-28-amd64 #1 SMP PREEMPT_DYNAMIC x86_64'],[16.8,'Last login: Wed Dec 23 03:16:58 from 10.0.0.5',S.ambar]]},
 {a:17.3,b:17.8,p:'umbral',txt:'id',sale:[[18.0,'uid=0(root) gid=0(root) groups=0(root)',S.verde]]}];
const DUDA={a:22.2,b:23.2,txt:'pgrep -a wine',fin:23.45};
function pieza(c,x,y,w,h,foco,rot){c.fillStyle=S.ven;c.fillRect(x,y,w,h);c.strokeStyle=foco?S.foco:S.bor;c.lineWidth=2;c.strokeRect(x+1,y+1,w-2,h-2);if(rot){c.font='14px '+MONO;const q=c.measureText(rot).width+16;c.fillStyle=foco?S.foco:S.bor;c.fillRect(x+w-q,y,q,22);c.fillStyle=foco?'#071018':S.ten;c.fillText(rot,x+w-q+8,y+16);}}
function tramos(c,x,y,L){for(const[s,col,neg]of L){c.fillStyle=col;if(neg)c.font=c.font.replace(/^(bold )?/,'bold ');c.fillText(s,x,y);x+=c.measureText(s).width;if(neg)c.font=c.font.replace('bold ','');}return x;}
const teclado=(o,t)=>t<o.a?'':o.txt.slice(0,Math.floor(o.txt.length*lim((t-o.a)/(o.b-o.a))+.1));
const pulso=()=>Math.floor(performance.now()/530)%2===0;
function indicador(c,x,y,quien,txt,cur,h){ // prompt de dos líneas, al modo de Kali
  if(quien==='umbral'){const z=tramos(c,x,y,[['root@umbral',S.rojo,1],[':~# ',S.txt],[txt,'#fff']]);if(cur)caja(c,z,y,h);return 1;}
  tramos(c,x,y,[['┌──(',S.azul],['root㉿'+quien,S.rojo,1],[')-[',S.azul],['~','#fff',1],[']',S.azul]]);const z=tramos(c,x,y+h,[['└─',S.azul],['# ',S.rojo,1],[txt,'#fff']]);if(cur)caja(c,z,y+h,h);return 2;}
const caja=(c,x,y,h)=>{if(pulso()){c.fillStyle='#dfe7f0';c.fillRect(x+1,y-h*.66,10,h*.84);}};
// tráfico: crece solo cuando empiezan los errores
const TRAF=[];(()=>{let s=9.6,i=0;while(s<36&&TRAF.length<900){TRAF.push([s,i]);s+=1/(1.1+Math.max(0,s-19.4)**2*1.1);i++;}})();
function traza(c,t,x,y,n,h){let k=TRAF.length;while(k>0&&TRAF[k-1][0]>t)k--;for(let i=Math.max(0,k-n);i<k;i++){const[s,j]=TRAF[i],ent=azar(j)<.62||s>19.6,q=42+s*1.02,hh=`03:${17+(q/60|0)}:${(q%60).toFixed(6).padStart(9,'0')}`;c.fillStyle=s>19.6?S.ambar:S.ten;
  c.fillText(`${hh} IP ${ent?'10.0.0.99.8080 > 10.0.0.5.51834':'10.0.0.5.51834 > 10.0.0.99.8080'}: tcp ${ent?1448:0}`,x,y+(i-Math.max(0,k-n))*h);}}
const PICO=['       /\\','      /  \\','     / /\\ \\','    / /  \\ \\','   / /    \\ \\','  / /  /\\  \\ \\',' /_/  /__\\  \\_\\'];
const FICHA=[['OS','Arch Linux x86_64'],['Kernel','6.12.4-hardened1-1'],['Packages','1312 (pacman)'],['Shell','zsh 5.9'],['WM','i3 4.24'],['Terminal','alacritty'],['Container','kali-rolling (distrobox)'],['Local IP','10.0.0.5/24']];
function sistema(c,t){c.textAlign='left';c.fillStyle=S.fon;c.fillRect(0,0,1920,1080);
  // barra
  c.fillStyle='#0d1219';c.fillRect(0,0,1920,40);c.font='17px '+MONO;['1 kali','2 web','3 zap','4 wireshark','5 keepassxc'].reduce((x,n,i)=>{const w=c.measureText(n).width+24;if(!i){c.fillStyle=S.foco;c.fillRect(x,0,w,40);}c.fillStyle=i?S.ten:'#071018';c.fillText(n,x+12,26);return x+w;},0);
  tramos(c,1330,26,[['wlan0 ',S.ten],['10.0.0.5',S.txt],['   tun0 ',S.ten],['10.8.0.2',S.verde],['   cpu ',S.ten],[String(Math.round(t<19.6?6+azar(Math.floor(t))*5:lim(8+(t-19.6)**2*2.2,0,100))).padStart(3)+'%',t>24?S.rojo:S.txt],['   03:'+(t<17.6?'17':'18'),'#fff']]);
  const foB=t>21.7;
  // terminal principal
  pieza(c,14,54,1120,1012,!foB,'distrobox: kali-rolling');c.font='20px '+MONO;let y=92;const X=34,H=27;
  ORDENES.forEach((o,i)=>{const ini=i?ORDENES[i-1].sale.at(-1)[0]+.12:0;if(t<ini)return;y+=indicador(c,X,y,o.p,teclado(o,t),t<o.b+.02&&!foB,H)*H;for(const[s,l,col]of o.sale)if(t>=s){c.fillStyle=col||S.txt;c.fillText(l,X,y);y+=H;}if(o.p==='kali'&&i<3&&t>=o.sale.at(-1)[0])y+=8;});
  if(t>18.15)indicador(c,X,y,'umbral','',!foB,H);
  // ficha del equipo y terminal local
  pieza(c,1148,54,758,470,foB,'arch');c.font='18px '+MONO;y=90;indicador(c,1166,y,'cuarto','fastfetch',false,24);y+=62;PICO.forEach((l,i)=>{c.fillStyle=i<4?S.cian:S.azul;c.fillText(l,1166,y+12+i*24);});
  FICHA.forEach(([k,v],i)=>tramos(c,1370,y+i*24,[[k,S.cian,1],[': '+v,S.txt]]));y+=8*24+30;indicador(c,1166,y,'cuarto',teclado(DUDA,t),foB&&t<DUDA.b+.02,24);
  if(t>DUDA.fin){y+=66;indicador(c,1166,y,'cuarto','',foB,24);c.fillStyle=S.rojo;c.fillText('1 ⨯',1856,y);} // Kali muestra así que la orden no encontró nada
  // tráfico
  pieza(c,1148,538,758,528,false,'arch');c.font='15px '+MONO;c.fillStyle=S.txt;c.fillText('# tcpdump -qni wlan0 host 10.0.0.99',1166,582);c.fillStyle=S.ten;c.fillText('listening on wlan0, link-type EN10MB (Ethernet), snapshot length 262144',1166,606);traza(c,t,1166,632,20,21);
  // aviso
  const n=paso(4.8,5.05,t)*(1-paso(9.0,9.3,t));if(n>0){c.save();c.globalAlpha=n;c.translate((1-n)*60,0);c.fillStyle='#160d12';c.fillRect(1390,60,510,128);c.fillStyle=S.rojo;c.fillRect(1390,60,6,128);c.strokeStyle='#5a2730';c.lineWidth=2;c.strokeRect(1391,61,508,126);c.fillStyle='#fff';c.font='bold 22px '+MONO;c.fillText('Servidor caído',1416,96);c.font='18px '+MONO;c.fillStyle=S.txt;c.fillText('git.local (10.0.0.20) no responde',1416,130);c.fillStyle=S.ambar;c.fillText('último acceso: 10.0.0.99',1416,160);c.restore();}}
function flecha(c,x,y){c.save();c.translate(x,y);c.beginPath();for(const q of[[0,0],[0,25],[6,19.5],[10.5,29],[15,27],[10.7,18],[18.5,18]])c.lineTo(...q);c.closePath();c.fillStyle='#0b0e13';c.strokeStyle='#fff';c.lineWidth=2.4;c.lineJoin='round';c.stroke();c.fill();c.restore();}

