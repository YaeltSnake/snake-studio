// node lamina5.mjs carpeta_temporal → fotografía el boceto del rack dentro del cuarto real, con su luz. No modifica el prototipo:
// el modelo se pone en la página abierta solo mientras se toma la foto. Sale en rack.jpg
import { execFileSync } from 'node:child_process'; import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = fileURLToPath(new URL('.', import.meta.url)), app = join(aqui, '../ENT-009_apagon'), tmp = join(process.argv[2], 'rack5_pagina.js');
const modelo = readFileSync(join(aqui, 'rack5.mjs'), 'utf8').replace('export const rack5', 'const rack5');
writeFileSync(tmp, `(async()=>{ ${modelo}
const { pintar } = await import('/escena/pincel.js'), THREE = await import('/libs/three.module.js'), p = prueba, raiz = p.cuartos.bueno.raiz, nom = (o) => o.userData.nombre ?? o.children[0]?.userData.nombre;
const viejo = raiz.children.find((o) => nom(o) === 'rack'), nas = raiz.children.find((o) => nom(o) === 'nas'), lienzo = document.getElementById('escena');
const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = 2400; c.height = 2345; const x = c.getContext('2d'); x.fillStyle = '#090b0c'; x.fillRect(0, 0, 2400, 2345);
const T = (a, b, u, v) => { x.fillStyle = '#e8ecf6'; x.font = '700 25px Segoe UI'; x.fillText(a, u, v); x.fillStyle = '#9aa5bf'; x.font = '18px Segoe UI'; x.fillText(b, u, v + 27); };
x.fillStyle = '#f2f4fa'; x.font = '700 40px Segoe UI'; x.fillText('El rack', 30, 56); x.fillStyle = '#9aa5bf'; x.font = '19px Segoe UI'; x.fillText('ENT-009 · boceto, ronda 36 [PROPUESTA] · fotografiado con la luz real del cuarto; no está en el prototipo', 30, 88);
const poner = (e) => { const g = pintar((k) => rack5(k, e)); g.traverse((m) => { if (m.isMesh && !m.userData.adorno && !m.userData.luce) m.castShadow = m.receiveShadow = true; }); g.position.copy(viejo.position); g.rotation.copy(viejo.rotation); g.visible = false; raiz.add(g); return g; };
const dia = poner({ luz: 1, pantalla: ['ONLINE', '100%'], barra: 1 }), noche = poner({ luz: 0, pantalla: ['ON BATTERY', '3 min'], barra: 0.3 });
const brilla = new THREE.PointLight('#ffb040', 0, 1.5, 2); brilla.position.set(1.5, 0.3, -1.08); raiz.parent.add(brilla);
const foto = (t, ojo, mira, fov, u, v, w, nuevo = 1) => { p.saltar(t); p.avanzar(1.5); viejo.visible = nas.visible = !nuevo; dia.visible = !!nuevo && t === 1; noche.visible = !!nuevo && t === 2; brilla.intensity = nuevo ? (t === 2 ? LUZN : LUZD) : 0; p.render.shadowMap.needsUpdate = true;
  const d = [mira[0] - ojo[0], mira[1] - ojo[1]]; Object.assign(p.E, { x: ojo[0], y: ojo[1], rumbo: Math.atan2(d[0], d[1]) * 180 / Math.PI, incl: Math.atan2(mira[2] - 1.6, Math.hypot(...d)) * 180 / Math.PI, clave: { fov }, enfoque: fov === 68 ? 0 : 1 }); p.dibujar(); x.drawImage(lienzo, 0, 0, W, H, u, v, w, w * 9 / 16); };
const LUZN = 0.22, LUZD = 0.05, Y = [115, 850, 1520], A = 1160;
foto(1, [0.55, -0.35], [1.5, 1.5, 0.9], 68, 30, Y[0], A, 0); T('Hoy', 'Un hueco negro con luces sueltas; en el apagón se apaga por completo', 30, Y[0] + 685);
foto(1, [0.55, -0.35], [1.5, 1.5, 0.9], 68, 1210, Y[0], A); T('A · Con luz', 'Mismo lugar y tamaño, en lámina gris: ya se distingue cada cosa', 1210, Y[0] + 685);
foto(2, [0.55, -0.35], [1.5, 1.5, 0.9], 68, 30, Y[1] + 15, A); T('B · En el apagón', 'La batería lo mantiene vivo y su luz ámbar marca la esquina; un servidor ya se apagó', 30, Y[1] + 700);
foto(1, [1.2, 0.25], [1.56, 1.35, 0.72], 34, 1210, Y[1] + 15, A); T('C · Primer enfoque: las tarjetas y los discos', 'Torres de Raspberry Pi, un cable por tarjeta, y una bahía vacía en el NAS', 1210, Y[1] + 700);
const y3 = Y[1] + 755; foto(2, [1.05, -0.1], [1.52, 1.34, 0.17], 22, 30, y3, A); foto(1, [1.2, 0.35], [1.56, 1.35, 0.88], 22, 1210, y3, A);
T('D · Segundo enfoque: la batería', 'Cuenta los minutos que quedan: 3, 2, 1 y 0', 30, y3 + 685); T('E · Los servidores', 'Uno trabaja (verde); el otro es el que tumbaron (rojo)', 1210, y3 + 685);
return c.toDataURL('image/jpeg', .92); })()`);
console.log(execFileSync('node', [join(app, 'herramientas/recorrer.mjs'), 'js', tmp], { cwd: app, encoding: 'utf8', timeout: 110000 })); copyFileSync(join(app, 'capturas/js.jpg'), join(aqui, 'rack.jpg'));
