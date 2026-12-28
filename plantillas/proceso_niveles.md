# Proceso para diseñar un nivel [PROPUESTA]

Es el camino aprendido con la central (NIV-017). Se trabaja zona por zona. Cada paso se entrega para probar, Joshua responde y la ronda queda escrita en el ticket. No se pasa al siguiente sin su visto bueno. Los enemigos siguen su propio proceso: `proceso_enemigos.md`.

## Pasos
1. **Lugar real.** Qué lugar es, qué máquinas tiene y cómo funciona. Tiene que ser creíble; la fantasía se agrega encima.
2. **Una regla propia.** Qué se hace en esta zona que no se hace en ninguna otra. Las acciones se repiten (correr, patear, cerrar, esconderse); lo que se pide, no.
3. **Dos estilos.** Cómo se pasa a lo loco y cómo se pasa con sigilo o con plan.
4. **Enemigo que combina.** Qué cualidad suya hace interesante la regla de la zona.
5. **Versión sencilla de 2 a 3 minutos.** Cuarto en gris, con la regla completa y sin detalle. Joshua la juega y dice si dan ganas de repetirla. **Si no, se cambia la regla antes de detallar el cuarto.**
6. **Mezcla.** Se suman los demás enemigos y las rutas, y se ajusta la dificultad.
7. **Detalle.** Luz, muebles, materiales y sonido. Solo cuando la versión sencilla ya divierte.
8. **Unión.** Se conecta con la zona anterior y la siguiente, y se prueba el recorrido completo.
9. **Cierre.** Revisión de realismo (Producción y QA) y `/aprobar`.

## Preguntas de la versión sencilla
- ¿Dan ganas de repetirla en cuanto termina?
- ¿Se entiende qué hacer sin leer instrucciones?
- ¿Hay al menos dos formas de resolverla?
- ¿Hay un lugar donde quedarse quieto y ganar? Si lo hay, se corrige.
- ¿Se parece demasiado a otra zona?

## En cada ronda
- Primero papel y bocetos baratos; la implementación cara empieza cuando la idea ya convence.
- Proponer antes de cambiar la regla o el diseño. Una falla reportada se corrige directo.
- Entregar una versión nueva y conservar la anterior.
- Medir antes y después, y mirar fotos.
- Entregar: ruta completa, qué cambió, qué probar, límites y una pregunta.

## Revisión técnica

| Qué se revisa | Meta |
|---|---|
| Todas las rutas llegan al final | sí |
| Lugares donde el jugador se atora | 0 |
| Cuadros por segundo con el máximo de enemigos | 60 |
| Cuerpos de enemigos dentro de sólidos | 0 % |
| Partidas simuladas a lo loco, con plan y quieto | quieto no gana |

## Errores ya vividos
- **Demasiado grande y vacío:** se construyeron cinco zonas antes de comprobar que una divertía. Primero una, del tamaño que pide la pelea.
- **Lo importante se perdía entre el detalle:** las salidas eran pequeñas y se confundían con cables y luces. Lo que se usa lleva espacio limpio alrededor y un color que nada más use.
- **Todas las zonas iguales:** repetir el mismo ciclo en cada cuarto cansa. Cada una tiene su propia regla.
- **Se sintió infantil:** había sorpresas y nombres de juguete. Lo divertido debe salir del lugar real.
- **Esquina segura:** plantarse en un punto alto ganaba la partida. Algo tiene que obligar a moverse.
