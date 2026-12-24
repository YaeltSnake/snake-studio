# Entrega ENT-002: Secuencia de la apertura, prueba 4 y beta interactiva
- Departamento: Entornos, personajes y UI
- Ticket: ENT-002
- Estado: borrador

## Resumen
Página local sin internet ni sonido: `ENT-002_apertura/apertura.html` (doble clic). Se vive desde los ojos del jugador: se acerca a la laptop de su cuarto, investiga, cree que entró a la máquina y pierde el control. Dura 56 s en modo ver; en modo jugar espera al jugador. Termina en la estática, donde entrará Owl.

## Contenido
| Segundos | Momento |
|---|---|
| 0 - 4,1 | Cuarto de la demo de TEC-006; «E, usar la computadora» y acercamiento a la laptop |
| 4,1 - 19,6 | Sistema del jugador. Aviso de servidor caído; ping, nmap, curl, ssh; termina como root en `umbral` |
| 19,6 - 24,4 | Primer error, ajeno a este sistema. El jugador busca Wine con `pgrep -a wine`: no hay |
| 24,4 - 34,85 | Vuelven los errores, el cursor deja de responder, aparece una barra de tareas que no existía; búho de 0,9 s |
| 34,85 - 45,45 | Pantalla apagada: la silueta del jugador, la puerta de su cuarto detrás y el contorno de las cuencas de Owl (40,65 - 43,55) |
| 45,45 - 53,45 | Noctodes; ojos verdes en 50,15; la señal se rompe desde 51,35 |
| 53,45 - 56,45 | Estática |

- Sistema: Arch Linux con i3 y un contenedor de Kali (distrobox, así se combinan de verdad). Se ven fastfetch, tcpdump, nmap, curl, ssh, ZAP, Wireshark y KeePassXC.
- Contraste: el sistema es nítido y oscuro; las ventanas de error son claras y pixeladas.
- Modo jugar: cualquier tecla escribe la orden y Enter la ejecuta (el modo automático de JUE-004). Modo ver: corre sola. Escape pausa; las flechas mueven el tiempo.
- Reflejo (prueba 11): espejo negro. El personaje encapuchado en volumen (`fuente/personaje.js`), sin rostro, iluminado por las luces del cuarto y con giros leves de cabeza, sumado al negro. Detrás, solo el contorno de las cuencas de Owl (trazo de la máscara canon) en blanco, quieto, con resplandor y un destello leve. Para el motor: cámara a textura con tinte (sin probar). `capturas.png` muestra un reflejo anterior.
- Beta de la misión: objetivo en pantalla que se actualiza con cada paso y se corrompe cuando el jugador pierde el control.
- `ENT-002_apertura/capturas.png`: hoja de momentos.
- `ENT-002_apertura/fuente/`: `guion.js` (tiempos al inicio), `so.js` (sistema y órdenes), `cuarto.mjs` (filma la demo sin modificarla) y `armar.js` (genera la página).

## Supuestos [SUPUESTO]
- La máquina es `umbral`, 10.0.0.99, tomada de las pantallas de la demo del cuarto. `git.local` (10.0.0.20) es nuevo.
- Hora 03:17, la de la demo. El video de referencia decía 23:47.
- Silueta neutra del jugador: no define su diseño.
- Los textos del objetivo.

## Propuestas [PROPUESTA]
- Entrar es demasiado fácil: la llave que negaba el CRT del cuarto (403) ahora se descarga (200), y el último acceso a `umbral` figura desde la propia máquina del jugador. Son pistas de que lo esperaban.
- El tráfico de `umbral` hacia el jugador se dispara con el primer error.

## Riesgos y huecos detectados
- El guion del ataque (NAR-005) y la cadena de hackeo (JUE-002) siguen sin trabajar: esta versión adelanta decisiones de ambos.
- Producción y QA debe verificar órdenes, salidas y versiones. La línea «Last login» omite el año porque no está decidido.
- La señal rota y la estática pueden molestar a personas fotosensibles: hará falta una opción para reducirlas.
- Sin sonido. Es un boceto web, no código del motor.
- A la demo del cuarto en el repo le falta la carpeta `referencias/` (imagen del mural); `cuarto.mjs` la toma de `C:\snake-bocetos` si existe.

## Qué necesita aprobación
Nada todavía: es una prueba para comentar.
