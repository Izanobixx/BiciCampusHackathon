analista: A, ID: CR2, reloj base: 2026-12-01 09:00 Europe/Madrid

| id | regla | actor | dado | cuando | status | code | efectos | parametros | decision | afecta |
|---|---|---|---|---|---|---|---|---|---|---|
| A-01 | CR2-W1 | u4 | reloj 2026-12-01 09:00, 8 estaciones activas | POST /api/rebalanceo/ejecutar | 200 | - | se evalúan las estaciones activas y se generan tareas | hora_apertura=07:00; hora_cierre=22:00 | - | NUEVA |
| A-02 | CR2-W1 | u4 | reloj 2026-12-01 22:30 | POST /api/rebalanceo/ejecutar | - | - | - | hora_apertura=07:00; hora_cierre=22:00 | - | NUEVA |
| A-03 | CR2-W1 | u4 | reloj 2026-12-01 06:59 | POST /api/rebalanceo/ejecutar | - | - | - | hora_apertura=07:00; hora_cierre=22:00 | - | NUEVA |
| A-04 | CR2-W2 | u4 | ST-07 capacidad 12 con 2 reservables | POST /api/rebalanceo/ejecutar | 200 | - | tarea REPONER en ST-07 cantidad=4 | - | - | NUEVA |
| A-05 | CR2-W2 | u4 | ST-07 capacidad 12 con 3 reservables (25 % exacto) | POST /api/rebalanceo/ejecutar | 200 | - | no se crea tarea REPONER en ST-07 | - | - | NUEVA |
| A-06 | CR2-W2 | u4 | ST-07 capacidad 12 con 0 reservables | POST /api/rebalanceo/ejecutar | 200 | - | tarea REPONER en ST-07 cantidad=6 | - | - | NUEVA |
| A-07 | CR2-W3 | u4 | ST-02 capacidad 14 con 13 vehículos presentes y 1 dock libre | POST /api/rebalanceo/ejecutar | 200 | - | tarea RETIRAR en ST-02 cantidad=3 | - | - | NUEVA |
| A-08 | CR2-W3 | u4 | ST-02 capacidad 14 con 2 docks libres (14,3 % no es menos del 10 %) | POST /api/rebalanceo/ejecutar | 200 | - | no se crea tarea RETIRAR en ST-02 | - | - | NUEVA |
| A-09 | CR2-W4 | u4 | P-018 DISPONIBLE en estación, batería 19 | POST /api/rebalanceo/ejecutar | 200 | - | tarea RECARGAR con vehiculoId=P-018 | bateria_min=20 | - | NUEVA |
| A-10 | CR2-W4 | u4 | P-017 DISPONIBLE en estación, batería 20 | POST /api/rebalanceo/ejecutar | 200 | - | no se crea tarea RECARGAR para P-017 | bateria_min=20 | - | NUEVA |
| A-11 | CR2-W4 | u4 | patinete FUERA_DE_ESTACION en zona libre tras devolución libre de u1 | POST /api/rebalanceo/ejecutar | 200 | - | tarea RECOGER con vehiculoId del patinete y estacionId=null | - | - | NUEVA |
| A-12 | CR2-W5 | u4 | tarea REPONER PENDIENTE abierta en ST-07 | POST /api/rebalanceo/ejecutar (segunda vez seguida) | 200 | - | sigue habiendo 1 tarea REPONER abierta en ST-07 | - | - | NUEVA |
| A-13 | CR2-W5 | u4 | tarea RECARGAR de P-018 ASIGNADA a u4 | POST /api/rebalanceo/ejecutar | 200 | - | no se crea otra tarea RECARGAR para P-018 | - | - | NUEVA |
| A-14 | CR2-W6 | u4 | ST-07 con 0 reservables | POST /api/rebalanceo/ejecutar | 200 | - | tarea REPONER prioridad=ALTA | - | - | NUEVA |
| A-15 | CR2-W6 | u4 | ST-07 con 2 reservables | POST /api/rebalanceo/ejecutar | 200 | - | tarea REPONER prioridad=MEDIA | - | - | NUEVA |
| A-16 | CR2-W6 | u4 | ST-02 con 0 docks libres | POST /api/rebalanceo/ejecutar | 200 | - | tarea RETIRAR prioridad=ALTA | - | - | NUEVA |
| A-17 | CR2-W6 | u4 | tarea RECARGAR de P-018 PENDIENTE | GET /api/tareas | 200 | - | prioridad=BAJA; la cola va por prioridad y después por antigüedad | - | - | NUEVA |
| A-18 | CR2-W7 | u4 | tarea REPONER de ST-07 PENDIENTE, u4 con 0 tareas ASIGNADA | POST /api/tareas/{id}/tomar | 200 | - | tarea pasa a ASIGNADA; asignadaA=u4 | - | - | NUEVA |
| A-19 | CR2-W7 | u4 | u4 con 3 tareas ASIGNADA y otra PENDIENTE | POST /api/tareas/{id}/tomar | 409 | CUPO_OPERARIO | la tarea sigue PENDIENTE | - | - | NUEVA |
| A-20 | CR2-W7 | u1 | tarea REPONER de ST-07 PENDIENTE | POST /api/tareas/{id}/tomar | 409 | ROL_NO_AUTORIZADO | la tarea sigue PENDIENTE | - | - | NUEVA |
| A-21 | CR2-W8 | u4 | tarea REPONER de ST-07 ASIGNADA a u4, ST-01 con 4 bicis DISPONIBLE | POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [4 bicis de ST-01]} | 200 | - | tarea pasa a HECHA; ST-07 pasa a 6 vehículos; ST-01 pasa a 6 bicis | - | - | NUEVA |
| A-22 | CR2-W8 | u4 | tarea REPONER de ST-07 ASIGNADA, una bici de ST-01 RESERVADO | POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [bici RESERVADO]} | 409 | VEHICULO_NO_DISPONIBLE | la tarea sigue ASIGNADA | - | - | NUEVA |
| A-23 | CR2-W8 | u4 | tarea REPONER de ST-07 ASIGNADA, ST-07 con 11 vehículos presentes | POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [2 bicis]} | 409 | ESTACION_LLENA | la tarea sigue ASIGNADA | - | - | NUEVA |
| A-24 | CR2-W8 | u4 | tarea RETIRAR de ST-02 ASIGNADA a u4, otra estación con docks libres | POST /api/tareas/{id}/completar {destinoId: ST-01, vehiculoIds: [3 vehículos de ST-02]} | 200 | - | tarea pasa a HECHA; los vehículos salen de ST-02 | - | - | NUEVA |
| A-25 | CR2-W8 | u4 | tarea RECOGER ASIGNADA a u4, patinete FUERA_DE_ESTACION | POST /api/tareas/{id}/completar {estacionId: ST-01} | 200 | - | tarea pasa a HECHA; patinete pasa a DISPONIBLE en ST-01 | - | - | NUEVA |
| A-26 | CR2-W8 | u4 | tarea RECARGAR de P-018 ASIGNADA a u4, batería 19 | POST /api/tareas/{id}/completar | 200 | - | tarea pasa a HECHA; bateria=100 | - | - | NUEVA |
| A-27 | CR2-W8 | u4 | tarea REPONER ASIGNADA, ST-01 solo tiene 2 bicis DISPONIBLE | POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [4 ids]} | 409 | VEHICULOS_INSUFICIENTES | la tarea sigue ASIGNADA | - | - | NUEVA |
| A-28 | CR2-W9 | u4 | tarea REPONER de ST-07 ASIGNADA | POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: []} | 409 | VEHICULOS_INSUFICIENTES | la tarea sigue ASIGNADA | - | - | NUEVA |
| A-29 | CR2-W9 | u4 | tarea REPONER de ST-07 ASIGNADA, B-050 no está en ST-01 | POST /api/tareas/{id}/completar {origenId: ST-01, vehiculoIds: [B-050]} | 409 | VEHICULO_NO_DISPONIBLE | la tarea sigue ASIGNADA | - | - | NUEVA |
| A-30 | CR2-W9 | u4 | tarea RETIRAR de ST-02 ASIGNADA, ST-01 con 1 dock libre | POST /api/tareas/{id}/completar {destinoId: ST-01, vehiculoIds: [2 vehículos de ST-02]} | 409 | ESTACION_LLENA | la tarea sigue ASIGNADA | - | - | NUEVA |
| A-31 | CR2-W10 | u4 | tarea REPONER PENDIENTE en ST-07; varios usuarios devuelven bicis en ST-07 y los reservables superan el 25 % | POST /api/rebalanceo/ejecutar | 200 | - | tarea REPONER pasa a CANCELADA | - | - | NUEVA |
| A-32 | CR2-W10 | u4 | tarea REPONER ASIGNADA a u4 en ST-07 cuya condición ya no se cumple | POST /api/rebalanceo/ejecutar | 200 | - | tarea REPONER sigue ASIGNADA | - | - | NUEVA |
| A-33 | CR2-W11 | u5 | 2 tareas PENDIENTE y 1 ASIGNADA; tareas HECHA de los últimos 7 días | GET /api/panel | 200 | - | tareasAbiertas=3; tiempoMedioResolucionMin=media en minutos de las HECHA de 7 días | - | - | NUEVA |
| A-34 | CR2-W11 | u5 | sin tareas HECHA en los últimos 7 días | GET /api/panel | 200 | - | tareasAbiertas=0 | - | - | NUEVA |
| A-35 | E1-R6 | u4 | P-018 DISPONIBLE, batería 19 | GET /api/vehiculos?estacionId={estación de P-018} | 200 | - | P-018 reservable=false; bateriaBaja=true | bateria_min=20 | D-005 | SIN_CAMBIO |
| A-36 | E1-R6 | u4 | P-018 DISPONIBLE, batería 19; tarea RECARGAR de P-018 HECHA con bateria=100 | GET /api/vehiculos?estacionId={estación de P-018} | 200 | - | P-018 reservable=true; bateriaBaja=false | bateria_min=20 | D-005 | SIN_CAMBIO |

## Huecos
HUECOS: SÍ (11)
- CR2-W1: ¿qué status y code devuelve el proceso de rebalanceo fuera de 07:00 a 22:00? La regla no da código (E2-R1 usa FUERA_DE_SERVICIO) y no dice si el proceso se rechaza o no hace nada. Filas A-02 y A-03 con "-".
- CR2-W1: la ruta del proceso (POST /api/rebalanceo/ejecutar) y su status 200 no están en la épica; se han supuesto por analogía con D-073.
- CR2-W1: ¿los límites 07:00:00 y 22:00:00 están permitidos como en D-070? La decisión nombra E2-R1, no CR2-W1.
- CR2-W2/W3: ¿qué se hace con una estación cuyo `cantidad` salga 0 o negativo, por ejemplo si hay más reservables que ⌈50 % × capacidad⌉?
- CR2-W3: ¿RETIRAR cuenta docksLibres con la fórmula de E1-R2 y D-007 (con FUERA_DE_ESTACION sin ocupar dock)?
- CR2-W5: ¿una tarea HECHA o CANCELADA permite crear otra del mismo tipo y estación en la siguiente ejecución? Por la regla sí.
- CR2-W7: no se indica qué ocurre al tomar una tarea ya ASIGNADA, HECHA o CANCELADA (¿TRANSICION_INVALIDA?). Status 200 en el éxito y las rutas de tomar y completar no están en la épica.
- CR2-W8: ¿qué pasa si completa una tarea que no está ASIGNADA a él, o una ASIGNADA a otro operario? Tampoco se dice si se aplican las comprobaciones de ESTACION_NO_OPERATIVA de CR1-C7 y D-058.
- CR2-W8/W9: ¿qué code corresponde a `vehiculoIds` vacío? Se ha usado VEHICULOS_INSUFICIENTES por ser el code de falta de vehículos, pero la épica no lo asigna a ese caso. ¿Y a un vehículo que no está en origen: VEHICULO_NO_DISPONIBLE?
- CR2-W8: RETIRAR no dice si `destinoId` debe ser una estación activa ni cómo cambian los vehículos movidos (estacionId del destino); y en RECARGAR no dice si el patinete debe seguir en estación.
- CR2-W11: nombres de los campos del panel y valor del tiempo medio sin tareas HECHA (¿0 o null?), y si los 7 días son móviles (168 h) como en D-054.
- Flujo sin regla: wireframe "Mis tareas · Pau" con botones Tomar y Completar. No se dice qué ve el operario con la cola vacía, ni si ve las tareas ASIGNADAS de otros, ni qué ve un USUARIO (u1) al abrir la pantalla. Tampoco existe regla de listado (GET /api/tareas) más allá del orden de W6, ni qué ve u5 en la cola.
- Flujo sin regla: tarea RECOGER con vehículo AVERIADO sin estación (D-061) y RECARGAR de un patinete que pasa a RESERVADO antes de completarse.
- Cruce de reglas: W4 RECARGAR depende de D-005 (bateria_min=20 en lugar de "<20 %" propio). W8 RECOGER reutiliza CR1-C7 y D-054/D-058, que nombran CR1 y no CR2, por lo que no se citan en la tabla.
- Ninguna decisión vigente contradice el CR. El CR no modifica el texto de E1-R6: se usa como disparador de RECARGAR (SIN_CAMBIO).
