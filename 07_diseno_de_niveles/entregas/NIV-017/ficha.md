# Entrega NIV-017: La central, nivel de prueba
- Departamento: Diseño de niveles
- Ticket: NIV-017
- Estado: borrador

Plano a escala: `plano.svg` (se abre en Chrome). Todo es [PROPUESTA] hasta que Joshua lo apruebe.

## Resumen
Primer encuentro con las serpientes, en la central donde se concentra el internet. El jugador llega armado. El mismo nivel se disfruta disparando a lo loco o pensando cada movimiento, sin elegir un modo en un menú.

**Objetivo:** llegar a la consola del Núcleo y levantar el enlace que te saca a internet.
**Duración buscada [SUPUESTO]:** 4 a 6 minutos a tiros, 10 a 15 con plan.

## Regla del nivel: todo tiene una solución ruidosa y otra silenciosa
| Situación | A tiros | Con plan |
| --- | --- | --- |
| Cerrar una salida | Patada: al instante y muy ruidosa. Una Troncal la revienta a los 15 s | Mantener E: 2 s y silenciosa. Queda cerrada |
| Una Troncal | La enfrentas; suelta vida y munición | La evitas o la encierras; da la misma recompensa |
| Baterías | Les disparas: explotan y dañan a todos | Las usas como trampa y la atraes con ruido |
| Entrar al Núcleo | Dos tarjetas y puerta principal | Piso falso o pasarela, con visitar un solo lado |
| Batalla final | Cada salida abierta suelta enemigos | Cada salida cerrada antes es una oleada menos |

El jugador puede cambiar de estilo a media pelea.

## Enemigos
- **Latiguillo (nuevo):** cría de cable, corta y veloz. Muere de 1 o 2 tiros y ataca en grupo. Es lo que da ritmo de boomer shooter. Oye poco y no se esconde.
- **Troncal (la actual):** la cazadora. Oye, ve, siente calor, se calma, huye herida y usa las salidas. Una o dos por zona; nunca en montón.
- Máximo a la vez [SUPUESTO]: 12 latiguillos y 2 Troncales. Si hay dos Troncales, una ataca y la otra rodea.

## Recorrido
| Zona | Qué hay | Qué aprende sin texto |
| --- | --- | --- |
| 1. Bóveda de cables | Entra la fibra de la calle. 3 latiguillos salen de la pared | Disparar, moverse y que salen de los cables |
| 2. Distribuidor | Desde el mirador ves a una Troncal rondar. Un equipo pita, ella lo ataca y vuelve a su ronda | El ruido la atrae. Decide: saltar disparando o bajar en silencio |
| 3. Baterías | Oscuro, 8 latiguillos, bancos que explotan. Tarjeta A y arma fuerte | Usar el cuarto como arma |
| 4. Clima | Una Troncal. Los ventiladores tapan tus pasos y el pasillo caliente oculta tu calor. Tarjeta B | Burlar sus sentidos |
| 5. Núcleo | 8 salidas, 2 Troncales y la consola | Usar todo |

El Distribuidor conecta con las zonas 3 y 4 por dos pasillos cada una, así que siempre se puede correr en círculo. No hay callejones sin salida.

## Batalla final
Al usar la consola (`no shutdown`), el enlace tarda 90 s en levantar. Hay 3 oleadas y cada salida abierta suelta 2 latiguillos por oleada.
- 8 salidas abiertas: hasta 48 latiguillos y las Troncales. Caos total.
- 4 cerradas: hasta 24.
- Todas cerradas y las Troncales contenidas: 90 s de silencio, golpes en las paredes y nada más.

Las Troncales que dejaste vivas en el camino llegan a esta batalla, hasta el máximo de 2.

**Remate:** el enlace sube y, detrás de la puerta sellada, algo enorme golpea una vez. Es el jefe, que se deja para el final.

## Ritmo
Tensión baja (1), sorpresa (2), pelea y silencio en el orden que elijas (3 y 4), preparación y clímax (5).

## Secretos
1. Bóveda: hueco detrás de un rollo de fibra, con munición.
2. Baterías: se abre al explotar un banco; premia al que dispara.
3. Clima: detrás de un equipo de aire; premia al que explora agachado.

## Cierre
Pantalla clásica con tiempo, enemigos y secretos, más una línea sobre cómo jugaste (se conecta con JUE-009). Ningún estilo da menos puntos.

## Orden de construcción
1. **Distribuidor en gris** con una Troncal, latiguillos, patada y movimiento rápido. Si ahí no divierten los dos estilos, no se construye lo demás.
2. Núcleo con oleadas y dos Troncales.
3. Bóveda, Baterías y Clima, con calor y explosiones.
4. Rutas alternas, secretos y pantalla final.

## Supuestos [SUPUESTO]
- Es la misma central donde irá el jefe. En la ruta de NIV-006 corresponde al punto 5, al final del nivel 3 o después.
- Dos armas grises de prueba: una rápida y una fuerte. No hay armas definidas en ningún ticket.
- Correr sube de 5.2 a cerca de 8 m/s, y la Troncal se ajusta a eso.
- Todas las cantidades y tiempos.

## Riesgos y huecos detectados
- **La Troncal actual está afinada para sigilo.** Aguanta 10 tiros con límite de 4 por segundo. Con armas rápidas hay que volver a equilibrarla.
- **Huir herida puede cortar el ritmo del que dispara.** Los latiguillos cubren ese hueco; hay que probarlo.
- La demo solo maneja una serpiente. Varias a la vez es lo más difícil en lo técnico.
- Si es del capítulo 1, su estética es muy retro: convendría la forma plana.
- Baterías que explotan, pasillo caliente y `no shutdown` parten de cosas reales; Producción y QA los verifica.
- Falta sonido, y el sigilo depende mucho de él.

## Qué necesita aprobación
- La regla de la solución ruidosa y la silenciosa.
- El latiguillo como enemigo nuevo.
- El plano y el orden de construcción.
