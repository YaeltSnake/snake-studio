# Entrega ART-001: Las transiciones, del cuarto a la red
- Departamento: Dirección de arte
- Ticket: ART-001 (relacionados: ENT-009, NIV-006, NIV-017, NAR-021, TEC-009)
- Estado: borrador; pasos 1 a 3 construidos

## Resumen
Cinco pasos del apagón al nivel 1. Los tres primeros siguen el orden de Joshua (2026-12-27) y ya están en el prototipo (ENT-009, ronda 38). Los dos últimos son [PROPUESTA], sin construir.

**El pasillo no cambia:** es lo único que se queda igual en las tres pasadas (Joshua, 2026-12-27). Solo su reloj se llena de binario.

**Regla común [PROPUESTA]:** el mundo nunca cambia solo. Cambia por algo que el jugador hizo: salir, entrar, acercarse, subir la palanca. Cada paso le quita una certeza.

## Contenido
| Paso | Qué lo provoca | Qué vive el jugador | Qué certeza pierde |
|---|---|---|---|
| 1. Apagón a código (listo) | Cruzar la salida | Es su cuarto, en espejo y escrito en código. Tiene que salir otra vez | "La salida lleva afuera" |
| 2. Código a retro (listo) | Volver a entrar | La luz regresa poco a poco; es su cuarto con un poco menos de resolución, y la salida ya no abre | "Ya se arregló" |
| 3. Retro a binario (listo) | Usar otra vez la laptop | Los 0 y 1 brotan de la pantalla y se comen el cuarto; el ojo cae al final | "Es solo una pantalla" |
| 4. Binario a la red | Subir el conmutador, con la batería en 0 | No vuelve la luz. Cada cosa se suelta en hileras de bits que corren por el piso hasta el rack. El jugador se va con ellas, por un puerto, al cable | "Estoy en mi cuarto" |
| 5. La red al nivel 1 | Llegar | Una máquina virtual arranca a su alrededor y se arma, en 2.5D, con la forma de su cuarto | "Ya salí" |

**Cómo cambia el cuarto (Joshua, 2026-12-27):** sin golpe. Un estilo se funde en el otro desde la puerta hacia la ventana, en 3 s.

### Paso 4: el viaje
- Joshua (2026-12-27): "la propuesta está bien, que se deshacen en bits y viajas". Falta el boceto.
- Usa el viaje por el cable de NIV-017, ronda 14, en su versión de cobre viejo y pixelado (red de casa). Dura unos 5 s y tapa la carga.
- En el camino se lee (pista aprobada por Joshua) `traceroute to 127.0.0.1` y un solo salto: `localhost`. Quien sabe de redes entiende que nunca salió de su propia máquina; quien no, ve un viaje. No dice quién hizo el lugar.
- Reemplaza el cierre actual, donde el nivel 1 se dibuja encima del cuarto.

### Paso 5: el nivel 1 es una máquina virtual [PROPUESTA]
Joshua (2026-12-27): en el nivel 1 "deberíamos de estar en un entorno virtual desde la compu, tal vez como una VM o dentro de la compu". El 2.5D se estrena aquí, no en el cuarto.

- **Qué es:** una máquina virtual que ya estaba lista dentro de la laptop. Un equipo completo, con su disco y su red, que cree ser de verdad. Quién la dejó no se dice (NAR-009).
- **Llegada:** el cable termina en negro y la máquina arranca alrededor del jugador, en el orden real: BIOS, GRUB, núcleo de Linux, servicios. Con cada línea `[  OK  ]` aparece algo: piso, muros, luz, sonido. Unos 6 s, ya con control.
- **Lugar:** se arma con la forma de su cuarto, porque es lo único que hay para copiar, pero con recursos contados: muros sin terminar, cosas repetidas, puertas a espacio sin asignar. Más allá de la puerta ya es la máquina: arranque, procesos y discos.
- **Pistas para quien sabe** (comandos reales; QA los verifica): `systemd-detect-virt` responde `kvm`; la red es `10.0.2.15` y su salida `10.0.2.2`, como en QEMU.
- **Regla propia del nivel:** la instantánea. Una máquina virtual se puede guardar y regresar a ese punto. Morir es regresar a la última. Una sola cosa no regresa con ella, y el jugador la nota: ahí está lo inquietante.
- **A lo loco o con sigilo:** tumbar procesos hace ruido y llama a los que vigilan; pasar como un proceso más es lento y callado.
- **Salida:** la puerta de enlace `10.0.2.2`. Del otro lado está la laptop de verdad, y de ahí la red de casa (NIV-006, punto 3).

### El tiempo une los pasos
Reloj del pasillo y batería del rack cuentan juntos: 11:57 y 3 min, 11:58 y 2, 11:59 y 1, 12:00 y 0. Los dos ya están. En el cuarto retro vuelve la luz, pero la batería sigue bajando: esa luz no es de verdad.

## Supuestos [SUPUESTO]
- De la puerta al nivel 1, de 3 a 4 minutos sin prisa.
- El jugador conserva el control en todos los pasos, menos en el viaje.

## Riesgos y huecos detectados
- El paso 3 mezcla dos estilos en pantalla; el motor hoy cambia el estilo completo. Lo confirma Tecnología (TEC-009).
- Destellos: ningún paso debe pasar el límite usado en NIV-017, y todos respetan la opción de reducirlos.
- Un viaje real a 127.0.0.1 no pasa por ningún cable. Es una licencia y a la vez la pista. Producción y QA verifica cómo se muestra `traceroute`.

## Qué necesita aprobación
- La regla común.
- Paso 5: la máquina virtual, su arranque y la instantánea como regla del nivel.
