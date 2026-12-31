// tres mapas con la misma medida: v10 (sala de Joshua), pasillo actual y pasillo fusionado. H(x,z): 0 libre · alto en metros · 9 muro
const en=(q,x,z)=>x>q[0]-1e-6&&x<q[2]+1e-6&&z>q[1]-1e-6&&z<q[3]+1e-6, R=(L,x,z)=>L.some(q=>en(q,x,z));
const hecho=m=>{ m.H=(x,z)=>{ if(!R(m.piso,x,z)&&!R(m.nicho,x,z)) return 9; if(R(m.col||[],x,z)) return 9; if(R(m.alto,x,z)) return 2.2; if(R(m.bajo,x,z)) return 1.1; return 0; }; m.S=(x,z)=>R(m.sube||[],x,z)?1.2:0; return m; };
// v10: x igual; z se dibuja acostada para compararla
const c=(a,b,w=2,h=2)=>[a*.6,b*.6,(a+w)*.6,(b+h)*.6];
const v10=hecho({n:'v10',caja:[0,0,18.6,36],piso:[[1.2,8.4,13.2,21.6],[3.6,.6,8.4,8.4],[3.6,21.6,8.4,34.8],[15,3,17.4,27.6],[8.4,3,15,5.4],[8.4,25.2,15,27.6]],nicho:[[2.4,28.2,3.6,30],[8.4,22.8,9.6,24]],
 col:[c(6,19),c(14,19),c(6,28),c(14,28)],alto:[],sube:[[10.8,10.2,13.2,19.8]],bajo:[[6,51],[12,45],[6,40],[10,24],[2,14],[4,14],[2,16],[12,9],[6,5],[25,20],[27,32],[2,31]].map(q=>c(...q)),
 ini:[6,33.4],fin:[6,1.2],extra:[16.2,14],cam:[]});
const P=[[0,0,36,3.2],[4,3.2,6.4,9.4],[29.1,3.2,31.5,9.4],[6.4,7,29.1,9.4]], N=[[8,-1.2,12,0],[23,-1.2,27,0],[16,3.2,20,4.6]], B=[[9.4,2.1,11,3.2],[21.2,0,22.8,1.1],[13,8.3,14.6,9.4],[22,7,23.6,8.1]], A=[[8,7,11,7.6],[25,8.8,28,9.4],[4,7.6,4.5,9.1],[31,3.7,31.5,4.8]];
const pasillo=hecho({n:'pasillo',caja:[-1,-1.6,37,10],piso:P,nicho:N,bajo:B,alto:A,ini:[18,3.9],fin:[35.7,1.6],extra:[18,8.7],cam:[{n:'C1',p:[35.6,.3],a:168,b:12},{n:'C2',p:[31.2,9.1],a:188,b:10}]});
// fusion: la isla maciza se abre de x 20.9 a 29.1 y queda un cruce de 10.6 x 9.4 m; lo demas no se mueve
const fusion=hecho({n:'fusion',caja:[-1,-1.6,37,10],piso:[...P,[20.9,3.2,29.1,7]],nicho:[...N,[31.5,6.2,32.7,8.4]],
 bajo:[...B,[25.4,2.3,27,3.3],[25.0,5.6,26.4,6.6],[29.7,5.2,30.9,6.2]],alto:[...A,[23.0,3.9,23.7,6.1],[27.6,3.9,28.3,5.6]],ini:[18,3.9],fin:[35.7,1.6],extra:[18,8.7],
 cam:[{n:'C1',p:[35.6,.3],a:170,b:14},{n:'C2',p:[31.2,9.1],a:206,b:14},{n:'C3',p:[4.3,9.1],a:-20,b:20}]});
module.exports={v10,pasillo,fusion,en,R};
