# var.sh puerto nombre estilo veces retraso
LENTO="Object.defineProperty(GUARD.TODOS[0],'robada',{configurable:true,get(){return this._r||0},set(v){this._r=v?v+26:0}});"; CLON="GUARD.TODOS[0].usanMiTarjeta=()=>{}; Object.defineProperty(GUARD.TODOS[0],'robada',{configurable:true,get(){return this._r||0},set(v){this._r=v?v+9999:0}});"; LEJOS="nace(1.2,1.7,Math.PI/2);"
case $2 in base) V="";; lento) V="$LENTO";; clon) V="$CLON";; lejos) V="$LEJOS";; lejoslento) V="$LEJOS$LENTO";; lejosclon) V="$LEJOS$CLON";; esac
sleep $5; NOM=$2 VAR="$V" CDP=$1 timeout $((100-$5)) node p9/jugadores.js 9 $3 $4 v > p9/v_$2_$3.txt 2>&1
